import React, { useEffect, useRef, useState } from 'react';
import { Copy, Download, Pencil, RotateCw, Trash2 } from 'lucide-react';
import { getCanonicalPageSize } from '../../constants/notebookPresets';
import {
  DrawingStroke,
  EditorToolMode,
  Notebook,
  NotebookPage,
  PageElement,
} from '../../types/notebook';
import { exportVisualAsPng, exportVisualAsSvg } from '../../utils/visualExport';
import { StickerGraphic } from '../common/StickerGraphic';
import { VisualElementView } from '../visual/VisualElementView';
import { DrawingCanvas } from './DrawingCanvas';
import { PaperBackground } from './PaperBackground';

interface PageCanvasProps {
  notebook: Notebook;
  page: NotebookPage;
  pageNumber: number;
  totalPages: number;
  zoom: number;
  toolMode: EditorToolMode;
  penColor: string;
  penWidth: number;
  selectedElementId: string | null;
  onSelectElement: (id: string | null) => void;
  onFocusEditable: (el: HTMLDivElement | null, field: 'main' | 'cue' | 'summary') => void;
  onUpdatePage: (updater: (prev: NotebookPage) => NotebookPage, recordHistory?: boolean) => void;
  onEditVisual?: (element: PageElement) => void;
  searchQuery?: string;
}

interface EditableRegionProps {
  html: string;
  pageId: string;
  field: 'main' | 'cue' | 'summary';
  placeholder: string;
  className?: string;
  style?: React.CSSProperties;
  readOnly: boolean;
  onFocusRegion: (el: HTMLDivElement | null, field: 'main' | 'cue' | 'summary') => void;
  onHtmlChange: (nextHtml: string) => void;
}

const EditableRegion: React.FC<EditableRegionProps> = ({
  html,
  pageId,
  field,
  placeholder,
  className = '',
  style,
  readOnly,
  onFocusRegion,
  onHtmlChange,
}) => {
  const ref = useRef<HTMLDivElement | null>(null);
  const lastHtmlRef = useRef<string>(html);
  const lastPageIdRef = useRef<string>(pageId);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const isDifferentPage = lastPageIdRef.current !== pageId;
    const isExternalChange = html !== lastHtmlRef.current && el.innerHTML !== html;
    if (isDifferentPage || isExternalChange) {
      el.innerHTML = html || '';
      lastHtmlRef.current = html;
      lastPageIdRef.current = pageId;
    }
  }, [html, pageId]);

  return (
    <div
      ref={ref}
      contentEditable={!readOnly}
      suppressContentEditableWarning
      data-placeholder={placeholder}
      data-editor-field={field}
      className={`notebook-prose ${className}`}
      style={style}
      onFocus={() => onFocusRegion(ref.current, field)}
      onInput={(e) => {
        const next = e.currentTarget.innerHTML;
        lastHtmlRef.current = next;
        onHtmlChange(next);
      }}
    />
  );
};

export const PageCanvas: React.FC<PageCanvasProps> = ({
  notebook,
  page,
  pageNumber,
  totalPages,
  zoom,
  toolMode,
  penColor,
  penWidth,
  selectedElementId,
  onSelectElement,
  onFocusEditable,
  onUpdatePage,
  onEditVisual,
  searchQuery,
}) => {
  const { pxWidth, pxHeight } = getCanonicalPageSize(notebook.pageSize, notebook.orientation);
  const cueWidth = Math.round(pxWidth * 0.28);
  const headerY = 82;
  const summaryY = pxHeight - 138;
  const isCornell = page.paperStyle === 'cornell';
  const isRuled = page.paperStyle === 'ruled';
  const isDrawingMode = toolMode === 'pen' || toolMode === 'highlighter' || toolMode === 'eraser';

  const [dragState, setDragState] = useState<{
    mode: 'move' | 'resize';
    elementId: string;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    origW: number;
    origH: number;
  } | null>(null);

  useEffect(() => {
    if (!dragState) return;

    const handleMove = (e: PointerEvent) => {
      const dx = (e.clientX - dragState.startX) / zoom;
      const dy = (e.clientY - dragState.startY) / zoom;

      onUpdatePage(
        (prev) => ({
          ...prev,
          elements: prev.elements.map((el) => {
            if (el.id !== dragState.elementId) return el;
            if (dragState.mode === 'move') {
              return {
                ...el,
                x: Math.max(0, Math.min(pxWidth - el.width, Math.round(dragState.origX + dx))),
                y: Math.max(0, Math.min(pxHeight - el.height, Math.round(dragState.origY + dy))),
              };
            } else if (el.kind === 'visual') {
              const nextW = Math.max(160, Math.min(pxWidth - el.x, Math.round(dragState.origW + dx)));
              const nextH = Math.max(120, Math.min(pxHeight - el.y, Math.round(dragState.origH + dy)));
              return { ...el, width: nextW, height: nextH };
            } else {
              const aspect = dragState.origW / Math.max(1, dragState.origH);
              const nextW = Math.max(36, Math.min(pxWidth - el.x, Math.round(dragState.origW + dx)));
              const nextH = Math.max(24, Math.round(nextW / aspect));
              return { ...el, width: nextW, height: nextH };
            }
          }),
        }),
        false
      );
    };

    const handleUp = () => {
      // Commit final drag position into undo history
      onUpdatePage((prev) => ({ ...prev, updatedAt: Date.now() }), true);
      setDragState(null);
    };

    window.addEventListener('pointermove', handleMove);
    window.addEventListener('pointerup', handleUp);
    return () => {
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerup', handleUp);
    };
  }, [dragState, zoom, pxWidth, pxHeight, onUpdatePage]);

  const handleStrokesChange = (nextStrokes: DrawingStroke[]) => {
    onUpdatePage((prev) => ({ ...prev, strokes: nextStrokes, updatedAt: Date.now() }), true);
  };

  const handleDeleteElement = (id: string) => {
    onUpdatePage(
      (prev) => ({
        ...prev,
        elements: prev.elements.filter((el) => el.id !== id),
        updatedAt: Date.now(),
      }),
      true
    );
    if (selectedElementId === id) onSelectElement(null);
  };

  const handleDuplicateElement = (el: PageElement) => {
    const copy: PageElement = {
      ...el,
      id: `elem-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
      x: Math.min(pxWidth - el.width, el.x + 24),
      y: Math.min(pxHeight - el.height, el.y + 24),
    };
    onUpdatePage(
      (prev) => ({
        ...prev,
        elements: [...prev.elements, copy],
        updatedAt: Date.now(),
      }),
      true
    );
    onSelectElement(copy.id);
  };

  const handleRotateElement = (id: string) => {
    onUpdatePage(
      (prev) => ({
        ...prev,
        elements: prev.elements.map((el) =>
          el.id === id ? { ...el, rotation: ((el.rotation || 0) + 15) % 360 } : el
        ),
        updatedAt: Date.now(),
      }),
      true
    );
  };

  // Search match indicator
  const hasSearchMatch = React.useMemo(() => {
    if (!searchQuery || !searchQuery.trim()) return false;
    const q = searchQuery.trim().toLowerCase();
    const combined = `${page.contentHtml} ${page.cornellCueHtml || ''} ${page.cornellSummaryHtml || ''}`
      .replace(/<[^>]+>/g, ' ')
      .toLowerCase();
    return combined.includes(q);
  }, [searchQuery, page.contentHtml, page.cornellCueHtml, page.cornellSummaryHtml]);

  return (
    <div
      className="relative mx-auto transition-transform duration-150 ease-out"
      style={{
        width: `${pxWidth * zoom}px`,
        height: `${pxHeight * zoom}px`,
      }}
    >
      <div
        id="active-notebook-page-canvas"
        onClick={(e) => {
          if (e.target === e.currentTarget) {
            onSelectElement(null);
          }
        }}
        className={`relative origin-top-left overflow-hidden rounded-sm shadow-[0_12px_40px_rgba(15,23,42,0.12)] dark:shadow-[0_16px_44px_rgba(0,0,0,0.45)] border border-slate-200/90 dark:border-slate-700/60 text-slate-900 ${
          hasSearchMatch ? 'ring-2 ring-violet-400' : ''
        }`}
        style={{
          width: `${pxWidth}px`,
          height: `${pxHeight}px`,
          transform: `scale(${zoom})`,
          backgroundColor: page.paperColor || '#FFFFFF',
        }}
      >
        <PaperBackground
          paperStyle={page.paperStyle}
          paperColor={page.paperColor}
          width={pxWidth}
          height={pxHeight}
          idSuffix={`editor-${page.id}`}
        />

        {/* Rich Text Layer */}
        {isCornell ? (
          <div className="relative z-10 h-full w-full text-[15px] leading-[28px] text-slate-800">
            <div
              className="absolute left-[28px] right-[28px] flex items-end justify-between pb-2"
              style={{ top: 20, height: headerY - 24 }}
            >
              <span className="font-display text-lg font-semibold text-slate-800 truncate pr-4">
                {notebook.title}
              </span>
              <span className="text-xs text-slate-500 shrink-0">{notebook.subject}</span>
            </div>

            <EditableRegion
              html={page.cornellCueHtml || ''}
              pageId={page.id}
              field="cue"
              placeholder="Cues, keywords, questions..."
              className="absolute overflow-y-auto text-[13.5px] leading-[22px] text-slate-700"
              style={{
                left: 28,
                top: headerY + 28,
                width: cueWidth - 40,
                height: summaryY - headerY - 36,
              }}
              readOnly={isDrawingMode}
              onFocusRegion={onFocusEditable}
              onHtmlChange={(next) =>
                onUpdatePage((prev) => ({ ...prev, cornellCueHtml: next, updatedAt: Date.now() }), true)
              }
            />

            <EditableRegion
              html={page.contentHtml || ''}
              pageId={page.id}
              field="main"
              placeholder="Start typing your lecture notes, bullet points, or tables here..."
              className="absolute overflow-y-auto text-[15px] leading-[28px] text-slate-800"
              style={{
                left: cueWidth + 16,
                top: headerY + 28,
                width: pxWidth - cueWidth - 44,
                height: summaryY - headerY - 36,
              }}
              readOnly={isDrawingMode}
              onFocusRegion={onFocusEditable}
              onHtmlChange={(next) =>
                onUpdatePage((prev) => ({ ...prev, contentHtml: next, updatedAt: Date.now() }), true)
              }
            />

            <EditableRegion
              html={page.cornellSummaryHtml || ''}
              pageId={page.id}
              field="summary"
              placeholder="Write a 2–3 sentence summary of key takeaways..."
              className="absolute overflow-y-auto text-[14px] leading-[22px] text-slate-700"
              style={{
                left: 32,
                top: summaryY + 28,
                width: pxWidth - 64,
                height: 92,
              }}
              readOnly={isDrawingMode}
              onFocusRegion={onFocusEditable}
              onHtmlChange={(next) =>
                onUpdatePage((prev) => ({ ...prev, cornellSummaryHtml: next, updatedAt: Date.now() }), true)
              }
            />
          </div>
        ) : (
          <EditableRegion
            html={page.contentHtml || ''}
            pageId={page.id}
            field="main"
            placeholder="Start writing your notes here... Use the toolbar above for headings, lists, highlights, tables, stickers, or drawing."
            className="relative z-10 h-full overflow-y-auto text-[15px] leading-[28px] text-slate-800"
            style={{
              paddingTop: isRuled ? 76 : 44,
              paddingLeft: isRuled ? 84 : 48,
              paddingRight: 44,
              paddingBottom: 48,
            }}
            readOnly={isDrawingMode}
            onFocusRegion={onFocusEditable}
            onHtmlChange={(next) =>
              onUpdatePage((prev) => ({ ...prev, contentHtml: next, updatedAt: Date.now() }), true)
            }
          />
        )}

        {/* Draggable Stickers & Uploaded Images */}
        <div
          className={`absolute inset-0 z-15 ${
            isDrawingMode ? 'pointer-events-none' : 'pointer-events-none'
          }`}
        >
          {page.elements.map((el) => {
            const isSelected = !isDrawingMode && selectedElementId === el.id;
            return (
              <div
                key={el.id}
                onPointerDown={(e) => {
                  if (isDrawingMode) return;
                  e.stopPropagation();
                  onSelectElement(el.id);
                  setDragState({
                    mode: 'move',
                    elementId: el.id,
                    startX: e.clientX,
                    startY: e.clientY,
                    origX: el.x,
                    origY: el.y,
                    origW: el.width,
                    origH: el.height,
                  });
                }}
                onDoubleClick={(e) => {
                  if (!isDrawingMode && el.kind === 'visual' && el.visualSpec) {
                    e.stopPropagation();
                    onEditVisual?.(el);
                  }
                }}
                style={{
                  position: 'absolute',
                  left: el.x,
                  top: el.y,
                  width: el.width,
                  height: el.height,
                  transform: el.rotation ? `rotate(${el.rotation}deg)` : undefined,
                }}
                className={`${
                  isDrawingMode ? 'pointer-events-none' : 'pointer-events-auto cursor-move'
                } group ${
                  isSelected
                    ? 'ring-2 ring-violet-500 ring-offset-2 rounded-md'
                    : 'hover:ring-1 hover:ring-violet-300 rounded-md'
                }`}
              >
                {el.kind === 'sticker' && el.stickerId ? (
                  <StickerGraphic stickerId={el.stickerId} className="h-full w-full pointer-events-none" />
                ) : el.kind === 'image' && el.imageDataUrl ? (
                  <img
                    src={el.imageDataUrl}
                    alt="Inserted"
                    draggable={false}
                    className="h-full w-full rounded-md object-contain pointer-events-none"
                  />
                ) : el.kind === 'visual' && el.visualSpec ? (
                  <div
                    className={`h-full w-full select-none ${
                      isDrawingMode ? 'pointer-events-none' : 'pointer-events-auto'
                    }`}
                  >
                    <VisualElementView
                      spec={el.visualSpec}
                      caption={el.caption}
                      width={el.width}
                      height={el.height}
                      interactive={!isDrawingMode}
                      idSuffix={`canvas-${el.id}`}
                    />
                  </div>
                ) : null}

                {isSelected && (
                  <>
                    {/* Mini Action Bar */}
                    <div
                      className="absolute -top-9 right-0 flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#221E2E] px-1.5 py-1 shadow-md whitespace-nowrap"
                      onPointerDown={(e) => e.stopPropagation()}
                    >
                      {el.kind === 'visual' && el.visualSpec && (
                        <>
                          <button
                            type="button"
                            onClick={() => onEditVisual?.(el)}
                            title="Edit in Visual Studio"
                            className="flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-medium text-violet-700 hover:bg-violet-50 dark:text-violet-300 dark:hover:bg-violet-950/60"
                          >
                            <Pencil className="h-3 w-3" />
                            <span>Edit</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const spec = el.visualSpec!;
                              const name = ('title' in spec && spec.title) || el.caption || spec.tool;
                              exportVisualAsPng(spec, el.caption, name);
                            }}
                            title="Download as PNG"
                            className="flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[11px] font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                          >
                            <Download className="h-3 w-3" />
                            <span>PNG</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              const spec = el.visualSpec!;
                              const name = ('title' in spec && spec.title) || el.caption || spec.tool;
                              exportVisualAsSvg(spec, el.caption, name);
                            }}
                            title="Download as SVG"
                            className="flex items-center gap-0.5 rounded px-1.5 py-0.5 text-[11px] font-medium text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                          >
                            <Download className="h-3 w-3" />
                            <span>SVG</span>
                          </button>
                          <span className="h-3.5 w-px bg-slate-200 dark:bg-slate-700 mx-0.5" />
                        </>
                      )}
                      <button
                        type="button"
                        onClick={() => handleRotateElement(el.id)}
                        title="Rotate 15°"
                        className="rounded p-1 text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                      >
                        <RotateCw className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDuplicateElement(el)}
                        title="Duplicate"
                        className="rounded p-1 text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
                      >
                        <Copy className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDeleteElement(el.id)}
                        title="Remove"
                        className="rounded p-1 text-rose-500 hover:bg-rose-50 hover:text-rose-700 dark:hover:bg-rose-950/40"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    {/* Resize Handle */}
                    <div
                      onPointerDown={(e) => {
                        e.stopPropagation();
                        setDragState({
                          mode: 'resize',
                          elementId: el.id,
                          startX: e.clientX,
                          startY: e.clientY,
                          origX: el.x,
                          origY: el.y,
                          origW: el.width,
                          origH: el.height,
                        });
                      }}
                      title="Drag to resize"
                      className="absolute -bottom-1.5 -right-1.5 h-3.5 w-3.5 cursor-nwse-resize rounded-full border-2 border-white bg-violet-600 shadow"
                    />
                  </>
                )}
              </div>
            );
          })}
        </div>

        {/* Drawing & Eraser Canvas */}
        <DrawingCanvas
          width={pxWidth}
          height={pxHeight}
          zoom={zoom}
          strokes={page.strokes}
          toolMode={toolMode}
          penColor={penColor}
          penWidth={penWidth}
          onStrokesChange={handleStrokesChange}
        />

        {/* Page Number Footer */}
        {page.showPageNumber && (
          <div className="pointer-events-none absolute bottom-3 left-0 right-0 z-30 flex justify-center">
            <span className="font-mono-tabular text-[11px] text-slate-400">
              {pageNumber} / {totalPages}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};
