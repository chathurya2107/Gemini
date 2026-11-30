import React, { useRef, useState } from 'react';
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  Bold,
  Eraser,
  Heading,
  Highlighter,
  ImagePlus,
  Italic,
  LineChart,
  List,
  ListOrdered,
  MousePointer,
  Palette,
  PenTool,
  Redo2,
  Sticker,
  Strikethrough,
  Table,
  Trash2,
  Underline,
  Undo2,
} from 'lucide-react';
import {
  EDITOR_FONT_FAMILIES,
  EDITOR_FONT_SIZES,
  HIGHLIGHT_COLORS,
  INK_COLORS,
  PAPER_COLOR_PRESETS,
  PAPER_STYLE_OPTIONS,
  PEN_COLORS,
} from '../../constants/notebookPresets';
import { EditorToolMode, NotebookPage, PaperStyle } from '../../types/notebook';

interface EditorToolbarProps {
  toolMode: EditorToolMode;
  onToolModeChange: (mode: EditorToolMode) => void;
  penColor: string;
  onPenColorChange: (color: string) => void;
  penWidth: number;
  onPenWidthChange: (width: number) => void;
  onClearDrawings: () => void;
  canUndo: boolean;
  canRedo: boolean;
  onUndo: () => void;
  onRedo: () => void;
  onFormatCommand: (command: string, value?: string) => void;
  onApplyFontSize: (px: string) => void;
  onApplyFontFamily: (family: string) => void;
  onInsertTable: (rows: number, cols: number) => void;
  onTableAction: (action: 'addRow' | 'addCol' | 'delRow' | 'delCol' | 'delTable') => void;
  isInsideTable: boolean;
  onInsertImage: (file: File) => void;
  stickersOpen: boolean;
  onToggleStickers: () => void;
  onOpenVisualStudio: () => void;
  currentPage: NotebookPage;
  onChangePageStyle: (style: PaperStyle) => void;
  onChangePageColor: (color: string) => void;
  onTogglePageNumber: () => void;
}

export const EditorToolbar: React.FC<EditorToolbarProps> = ({
  toolMode,
  onToolModeChange,
  penColor,
  onPenColorChange,
  penWidth,
  onPenWidthChange,
  onClearDrawings,
  canUndo,
  canRedo,
  onUndo,
  onRedo,
  onFormatCommand,
  onApplyFontSize,
  onApplyFontFamily,
  onInsertTable,
  onTableAction,
  isInsideTable,
  onInsertImage,
  stickersOpen,
  onToggleStickers,
  onOpenVisualStudio,
  currentPage,
  onChangePageStyle,
  onChangePageColor,
  onTogglePageNumber,
}) => {
  const [openMenu, setOpenMenu] = useState<'heading' | 'ink' | 'highlight' | 'table' | 'paper' | null>(null);
  const [hoverGrid, setHoverGrid] = useState<{ r: number; c: number }>({ r: 3, c: 3 });
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const isDrawMode = toolMode === 'pen' || toolMode === 'highlighter' || toolMode === 'eraser';

  const preventBlur = (e: React.MouseEvent) => {
    e.preventDefault();
  };

  return (
    <div className="relative z-30 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#191622] px-3 py-2">
      <div className="flex flex-wrap items-center gap-1.5">
        {/* Undo / Redo */}
        <div className="flex items-center gap-0.5 pr-2 border-r border-slate-200 dark:border-slate-800">
          <button
            type="button"
            onMouseDown={preventBlur}
            onClick={onUndo}
            disabled={!canUndo}
            title="Undo (Ctrl+Z)"
            className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-35 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <Undo2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onMouseDown={preventBlur}
            onClick={onRedo}
            disabled={!canRedo}
            title="Redo (Ctrl+Y)"
            className="rounded-lg p-1.5 text-slate-600 hover:bg-slate-100 disabled:opacity-35 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            <Redo2 className="h-4 w-4" />
          </button>
        </div>

        {/* Mode Switcher: Write vs Pen vs Highlighter vs Eraser */}
        <div className="flex items-center gap-0.5 rounded-lg bg-slate-100 dark:bg-slate-800/80 p-0.5 mr-1">
          <button
            type="button"
            onClick={() => onToolModeChange('write')}
            className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
              toolMode === 'write'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-[#2A2538] dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
            }`}
          >
            <MousePointer className="h-3.5 w-3.5" />
            Write
          </button>
          <button
            type="button"
            onClick={() => onToolModeChange('pen')}
            className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
              toolMode === 'pen'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-[#2A2538] dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
            }`}
          >
            <PenTool className="h-3.5 w-3.5" />
            Draw
          </button>
          <button
            type="button"
            onClick={() => onToolModeChange('highlighter')}
            className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
              toolMode === 'highlighter'
                ? 'bg-white text-slate-900 shadow-xs dark:bg-[#2A2538] dark:text-white'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
            }`}
          >
            <Highlighter className="h-3.5 w-3.5" />
            Marker
          </button>
          <button
            type="button"
            onClick={() => onToolModeChange('eraser')}
            className={`flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap ${
              toolMode === 'eraser'
                ? 'bg-white text-rose-600 shadow-xs dark:bg-[#2A2538] dark:text-rose-400'
                : 'text-slate-600 hover:text-slate-900 dark:text-slate-300'
            }`}
          >
            <Eraser className="h-3.5 w-3.5" />
            Erase
          </button>
        </div>

        {/* Drawing Controls when Draw / Marker / Eraser is active */}
        {isDrawMode ? (
          <div className="flex flex-wrap items-center gap-2 pl-1">
            {toolMode !== 'eraser' && (
              <>
                <div className="flex items-center gap-1">
                  {PEN_COLORS.map((c) => (
                    <button
                      key={c.hex}
                      type="button"
                      title={c.name}
                      onClick={() => onPenColorChange(c.hex)}
                      className={`h-5 w-5 rounded-full border transition-transform ${
                        penColor === c.hex
                          ? 'scale-110 ring-2 ring-violet-500 ring-offset-1 border-white'
                          : 'border-slate-300 dark:border-slate-600'
                      }`}
                      style={{ backgroundColor: c.hex }}
                    />
                  ))}
                  <input
                    type="color"
                    value={penColor}
                    onChange={(e) => onPenColorChange(e.target.value)}
                    title="Custom pen color"
                    className="h-6 w-6 cursor-pointer rounded border border-slate-200 bg-transparent p-0"
                  />
                </div>

                <div className="flex items-center gap-1 border-l border-slate-200 dark:border-slate-800 pl-2">
                  {[2, 4, 7].map((w) => (
                    <button
                      key={w}
                      type="button"
                      onClick={() => onPenWidthChange(w)}
                      title={`Stroke thickness ${w}px`}
                      className={`flex h-7 w-7 items-center justify-center rounded-md border transition-colors ${
                        penWidth === w
                          ? 'border-violet-400 bg-violet-50 dark:bg-violet-950/60'
                          : 'border-transparent hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                    >
                      <span
                        className="rounded-full bg-slate-800 dark:bg-slate-200"
                        style={{ width: w + 3, height: w + 3 }}
                      />
                    </button>
                  ))}
                </div>
              </>
            )}

            <button
              type="button"
              onClick={onClearDrawings}
              disabled={currentPage.strokes.length === 0}
              className="flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-2.5 py-1 text-xs font-medium text-rose-600 hover:bg-rose-50 disabled:opacity-40 dark:text-rose-400 dark:hover:bg-rose-950/40 whitespace-nowrap"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Clear Ink
            </button>
          </div>
        ) : (
          /* Rich Text Formatting Toolbar */
          <>
            {/* Heading / Text Style, Font Family & Size */}
            <div className="relative flex items-center gap-1 pr-2 border-r border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onMouseDown={preventBlur}
                onClick={() => setOpenMenu(openMenu === 'heading' ? null : 'heading')}
                title="Text style & headings (for Table of Contents)"
                className="flex h-8 items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
              >
                <Heading className="h-3.5 w-3.5 text-violet-600 dark:text-violet-400" />
                <span className="hidden sm:inline">Heading</span>
              </button>

              {openMenu === 'heading' && (
                <div
                  onMouseDown={preventBlur}
                  className="absolute left-0 top-10 z-40 w-44 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#221E2E] p-1.5 shadow-lg"
                >
                  {[
                    { tag: '<p>', label: 'Normal text', cls: 'text-xs font-normal' },
                    { tag: '<h1>', label: 'Heading 1', cls: 'font-display text-base font-bold' },
                    { tag: '<h2>', label: 'Heading 2', cls: 'font-display text-sm font-semibold' },
                    { tag: '<h3>', label: 'Heading 3', cls: 'text-xs font-semibold' },
                  ].map((opt) => (
                    <button
                      key={opt.tag}
                      type="button"
                      onMouseDown={preventBlur}
                      onClick={() => {
                        onFormatCommand('formatBlock', opt.tag);
                        setOpenMenu(null);
                      }}
                      className={`w-full rounded-lg px-2.5 py-1.5 text-left text-slate-800 dark:text-slate-100 hover:bg-violet-50 dark:hover:bg-violet-950/50 ${opt.cls}`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              )}

              <select
                aria-label="Font family"
                defaultValue={EDITOR_FONT_FAMILIES[0].value}
                onChange={(e) => onApplyFontFamily(e.target.value)}
                className="h-8 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2 text-xs text-slate-700 dark:text-slate-200 focus:outline-none focus:border-violet-400"
              >
                {EDITOR_FONT_FAMILIES.map((f) => (
                  <option key={f.label} value={f.value}>
                    {f.label}
                  </option>
                ))}
              </select>

              <select
                aria-label="Font size"
                defaultValue="16px"
                onChange={(e) => onApplyFontSize(e.target.value)}
                className="h-8 rounded-lg border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 px-2 text-xs font-mono-tabular text-slate-700 dark:text-slate-200 focus:outline-none focus:border-violet-400"
              >
                {EDITOR_FONT_SIZES.map((s) => (
                  <option key={s.value} value={s.value}>
                    {s.label}px
                  </option>
                ))}
              </select>
            </div>

            {/* Bold / Italic / Underline / Strike */}
            <div className="flex items-center gap-0.5 pr-2 border-r border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onMouseDown={preventBlur}
                onClick={() => onFormatCommand('bold')}
                title="Bold (Ctrl+B)"
                className="rounded-lg p-1.5 text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Bold className="h-4 w-4" />
              </button>
              <button
                type="button"
                onMouseDown={preventBlur}
                onClick={() => onFormatCommand('italic')}
                title="Italic (Ctrl+I)"
                className="rounded-lg p-1.5 text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Italic className="h-4 w-4" />
              </button>
              <button
                type="button"
                onMouseDown={preventBlur}
                onClick={() => onFormatCommand('underline')}
                title="Underline (Ctrl+U)"
                className="rounded-lg p-1.5 text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Underline className="h-4 w-4" />
              </button>
              <button
                type="button"
                onMouseDown={preventBlur}
                onClick={() => onFormatCommand('strikeThrough')}
                title="Strikethrough"
                className="rounded-lg p-1.5 text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Strikethrough className="h-4 w-4" />
              </button>
            </div>

            {/* Text Color & Highlight */}
            <div className="relative flex items-center gap-1 pr-2 border-r border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onMouseDown={preventBlur}
                onClick={() => setOpenMenu(openMenu === 'ink' ? null : 'ink')}
                title="Text color"
                className="flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <span className="font-serif font-bold underline decoration-pink-500 decoration-2">
                  A
                </span>
              </button>

              {openMenu === 'ink' && (
                <div
                  onMouseDown={preventBlur}
                  className="absolute left-0 top-10 z-40 w-48 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#221E2E] p-3 shadow-lg"
                >
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-2">
                    Text Color
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {INK_COLORS.map((c) => (
                      <button
                        key={c.hex}
                        type="button"
                        title={c.name}
                        onMouseDown={preventBlur}
                        onClick={() => {
                          onFormatCommand('foreColor', c.hex);
                          setOpenMenu(null);
                        }}
                        className="h-6 w-6 rounded-full border border-slate-200 hover:scale-110 transition-transform"
                        style={{ backgroundColor: c.hex }}
                      />
                    ))}
                    <input
                      type="color"
                      aria-label="Custom text color"
                      onChange={(e) => onFormatCommand('foreColor', e.target.value)}
                      className="h-6 w-6 cursor-pointer rounded border border-slate-200 p-0"
                    />
                  </div>
                </div>
              )}

              <button
                type="button"
                onMouseDown={preventBlur}
                onClick={() => setOpenMenu(openMenu === 'highlight' ? null : 'highlight')}
                title="Highlight text"
                className="flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Highlighter className="h-3.5 w-3.5 text-amber-500" />
              </button>

              {openMenu === 'highlight' && (
                <div
                  onMouseDown={preventBlur}
                  className="absolute left-8 top-10 z-40 w-48 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#221E2E] p-3 shadow-lg"
                >
                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 mb-2">
                    Highlight Text
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {HIGHLIGHT_COLORS.map((c) => (
                      <button
                        key={c.hex}
                        type="button"
                        title={c.name}
                        onMouseDown={preventBlur}
                        onClick={() => {
                          onFormatCommand('hiliteColor', c.hex);
                          setOpenMenu(null);
                        }}
                        className="h-6 w-6 rounded-full border border-slate-200 hover:scale-110 transition-transform"
                        style={{ backgroundColor: c.hex }}
                      />
                    ))}
                    <button
                      type="button"
                      onMouseDown={preventBlur}
                      onClick={() => {
                        onFormatCommand('hiliteColor', 'transparent');
                        setOpenMenu(null);
                      }}
                      className="rounded-md border border-slate-200 dark:border-slate-700 px-2 py-0.5 text-[11px] text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                    >
                      Clear
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Lists & Alignment */}
            <div className="flex items-center gap-0.5 pr-2 border-r border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onMouseDown={preventBlur}
                onClick={() => onFormatCommand('insertUnorderedList')}
                title="Bullet list"
                className="rounded-lg p-1.5 text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <List className="h-4 w-4" />
              </button>
              <button
                type="button"
                onMouseDown={preventBlur}
                onClick={() => onFormatCommand('insertOrderedList')}
                title="Numbered list"
                className="rounded-lg p-1.5 text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <ListOrdered className="h-4 w-4" />
              </button>
              <button
                type="button"
                onMouseDown={preventBlur}
                onClick={() => onFormatCommand('justifyLeft')}
                title="Align left"
                className="rounded-lg p-1.5 text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <AlignLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onMouseDown={preventBlur}
                onClick={() => onFormatCommand('justifyCenter')}
                title="Align center"
                className="rounded-lg p-1.5 text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <AlignCenter className="h-4 w-4" />
              </button>
              <button
                type="button"
                onMouseDown={preventBlur}
                onClick={() => onFormatCommand('justifyRight')}
                title="Align right"
                className="rounded-lg p-1.5 text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <AlignRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onMouseDown={preventBlur}
                onClick={() => onFormatCommand('justifyFull')}
                title="Justify"
                className="hidden xl:inline-flex rounded-lg p-1.5 text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <AlignJustify className="h-4 w-4" />
              </button>
            </div>

            {/* Insert Table, Image, Stickers */}
            <div className="relative flex items-center gap-1 pr-2 border-r border-slate-200 dark:border-slate-800">
              <button
                type="button"
                onMouseDown={preventBlur}
                onClick={() => setOpenMenu(openMenu === 'table' ? null : 'table')}
                title="Insert table"
                className="flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap"
              >
                <Table className="h-4 w-4" />
                <span className="hidden md:inline">Table</span>
              </button>

              {openMenu === 'table' && (
                <div
                  onMouseDown={preventBlur}
                  className="absolute left-0 top-10 z-40 w-44 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#221E2E] p-3 shadow-lg"
                >
                  <p className="text-[11px] font-medium text-slate-600 dark:text-slate-300 mb-2">
                    Insert {hoverGrid.r} × {hoverGrid.c} Table
                  </p>
                  <div className="grid grid-cols-6 gap-1">
                    {Array.from({ length: 36 }).map((_, idx) => {
                      const r = Math.floor(idx / 6) + 1;
                      const c = (idx % 6) + 1;
                      const active = r <= hoverGrid.r && c <= hoverGrid.c;
                      return (
                        <button
                          key={idx}
                          type="button"
                          onMouseEnter={() => setHoverGrid({ r, c })}
                          onMouseDown={preventBlur}
                          onClick={() => {
                            onInsertTable(r, c);
                            setOpenMenu(null);
                          }}
                          className={`h-4 w-4 rounded-xs border transition-colors ${
                            active
                              ? 'border-violet-500 bg-violet-200 dark:bg-violet-700'
                              : 'border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900'
                          }`}
                        />
                      );
                    })}
                  </div>
                </div>
              )}

              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                title="Insert image"
                className="flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap"
              >
                <ImagePlus className="h-4 w-4" />
                <span className="hidden md:inline">Image</span>
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    onInsertImage(file);
                    e.target.value = '';
                  }
                }}
              />

              <button
                type="button"
                onClick={onToggleStickers}
                title="Stickers & decorations"
                className={`flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium transition-colors whitespace-nowrap ${
                  stickersOpen
                    ? 'bg-pink-100 text-pink-800 dark:bg-pink-950/60 dark:text-pink-200'
                    : 'text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800'
                }`}
              >
                <Sticker className="h-4 w-4" />
                <span className="hidden md:inline">Stickers</span>
              </button>

              <button
                type="button"
                onClick={onOpenVisualStudio}
                title="Open Visual Studio (Graphs, Charts, Diagrams, Math & Engineering)"
                className="flex items-center gap-1 rounded-lg px-2 py-1.5 text-xs font-medium text-violet-700 hover:bg-violet-50 dark:text-violet-300 dark:hover:bg-violet-950/50 transition-colors whitespace-nowrap"
              >
                <LineChart className="h-4 w-4" />
                <span className="hidden md:inline">Visuals</span>
              </button>
            </div>
          </>
        )}

        {/* Page Template & Color Customizer */}
        <div className="relative flex items-center gap-1">
          <button
            type="button"
            onClick={() => setOpenMenu(openMenu === 'paper' ? null : 'paper')}
            className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <Palette className="h-4 w-4 text-violet-500" />
            <span>Page Style</span>
          </button>

          {openMenu === 'paper' && (
            <div className="absolute right-0 top-10 z-40 w-72 rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#221E2E] p-4 shadow-xl">
              <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 mb-2">
                Page Template
              </p>
              <div className="grid grid-cols-2 gap-1.5 mb-4">
                {PAPER_STYLE_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => onChangePageStyle(opt.id)}
                    className={`rounded-lg border px-2.5 py-1.5 text-left text-xs font-medium transition-colors ${
                      currentPage.paperStyle === opt.id
                        ? 'border-violet-500 bg-violet-50 text-violet-800 dark:bg-violet-950/60 dark:text-violet-200'
                        : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                    }`}
                  >
                    {opt.label}
                  </button>
                ))}
              </div>

              <p className="text-xs font-semibold text-slate-800 dark:text-slate-100 mb-2">
                Page Color
              </p>
              <div className="flex flex-wrap items-center gap-2 mb-4">
                {PAPER_COLOR_PRESETS.map((c) => (
                  <button
                    key={c.hex}
                    type="button"
                    title={c.name}
                    onClick={() => onChangePageColor(c.hex)}
                    className={`h-6 w-6 rounded-full border transition-transform ${
                      currentPage.paperColor.toLowerCase() === c.hex.toLowerCase()
                        ? 'scale-110 ring-2 ring-violet-500 ring-offset-1 border-slate-400'
                        : 'border-slate-300 dark:border-slate-600'
                    }`}
                    style={{ backgroundColor: c.hex }}
                  />
                ))}
                <input
                  type="color"
                  value={currentPage.paperColor}
                  onChange={(e) => onChangePageColor(e.target.value)}
                  title="Custom page color"
                  className="h-6 w-6 cursor-pointer rounded border border-slate-200 p-0"
                />
              </div>

              <label className="flex items-center justify-between pt-2 border-t border-slate-100 dark:border-slate-800 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                <span>Show page number</span>
                <input
                  type="checkbox"
                  checked={currentPage.showPageNumber}
                  onChange={onTogglePageNumber}
                  className="h-4 w-4 rounded border-slate-300 text-violet-600 focus:ring-violet-500"
                />
              </label>
            </div>
          )}
        </div>

        {/* Contextual Table Bar when cursor is inside a table */}
        {isInsideTable && !isDrawMode && (
          <div className="flex items-center gap-1 ml-auto rounded-lg border border-violet-200 dark:border-violet-800 bg-violet-50/70 dark:bg-violet-950/40 px-2 py-1">
            <span className="text-[11px] font-medium text-violet-700 dark:text-violet-300 mr-1">
              Table:
            </span>
            <button
              type="button"
              onMouseDown={preventBlur}
              onClick={() => onTableAction('addRow')}
              className="rounded px-1.5 py-0.5 text-[11px] font-medium text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800"
            >
              + Row
            </button>
            <button
              type="button"
              onMouseDown={preventBlur}
              onClick={() => onTableAction('addCol')}
              className="rounded px-1.5 py-0.5 text-[11px] font-medium text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800"
            >
              + Col
            </button>
            <button
              type="button"
              onMouseDown={preventBlur}
              onClick={() => onTableAction('delRow')}
              className="rounded px-1.5 py-0.5 text-[11px] font-medium text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800"
            >
              - Row
            </button>
            <button
              type="button"
              onMouseDown={preventBlur}
              onClick={() => onTableAction('delCol')}
              className="rounded px-1.5 py-0.5 text-[11px] font-medium text-slate-700 dark:text-slate-200 hover:bg-white dark:hover:bg-slate-800"
            >
              - Col
            </button>
            <button
              type="button"
              onMouseDown={preventBlur}
              onClick={() => onTableAction('delTable')}
              className="rounded px-1.5 py-0.5 text-[11px] font-medium text-rose-600 hover:bg-rose-50 dark:text-rose-400"
            >
              Remove
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
