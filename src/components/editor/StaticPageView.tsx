import React from 'react';
import { getCanonicalPageSize } from '../../constants/notebookPresets';
import { DrawingStroke, Notebook, NotebookPage } from '../../types/notebook';
import { StickerGraphic } from '../common/StickerGraphic';
import { VisualElementView } from '../visual/VisualElementView';
import { PaperBackground } from './PaperBackground';

interface StaticPageViewProps {
  notebook: Notebook;
  page: NotebookPage;
  pageNumber: number;
  totalPages: number;
  idPrefix?: string;
}

function strokeToSvgPath(stroke: DrawingStroke): string {
  const pts = stroke.points;
  if (pts.length === 0) return '';
  if (pts.length === 1) {
    return `M ${pts[0].x} ${pts[0].y} L ${pts[0].x + 0.1} ${pts[0].y + 0.1}`;
  }
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 1; i < pts.length - 1; i++) {
    const midX = (pts[i].x + pts[i + 1].x) / 2;
    const midY = (pts[i].y + pts[i + 1].y) / 2;
    d += ` Q ${pts[i].x} ${pts[i].y} ${midX} ${midY}`;
  }
  const last = pts[pts.length - 1];
  d += ` L ${last.x} ${last.y}`;
  return d;
}

export const StaticPageView: React.FC<StaticPageViewProps> = ({
  notebook,
  page,
  pageNumber,
  totalPages,
  idPrefix = 'static',
}) => {
  const { pxWidth, pxHeight } = getCanonicalPageSize(notebook.pageSize, notebook.orientation);
  const cueWidth = Math.round(pxWidth * 0.28);
  const headerY = 82;
  const summaryY = pxHeight - 138;

  const isCornell = page.paperStyle === 'cornell';
  const isRuled = page.paperStyle === 'ruled';

  return (
    <div
      className="relative overflow-hidden bg-white text-slate-900 select-none"
      style={{
        width: `${pxWidth}px`,
        height: `${pxHeight}px`,
        backgroundColor: page.paperColor || '#FFFFFF',
      }}
    >
      <PaperBackground
        paperStyle={page.paperStyle}
        paperColor={page.paperColor}
        width={pxWidth}
        height={pxHeight}
        idSuffix={`${idPrefix}-${page.id}`}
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

          <div
            className="notebook-prose absolute overflow-hidden text-[13.5px] leading-[22px] text-slate-700"
            style={{
              left: 28,
              top: headerY + 28,
              width: cueWidth - 40,
              height: summaryY - headerY - 36,
            }}
            dangerouslySetInnerHTML={{ __html: page.cornellCueHtml || '' }}
          />

          <div
            className="notebook-prose absolute overflow-hidden text-[15px] leading-[28px] text-slate-800"
            style={{
              left: cueWidth + 16,
              top: headerY + 28,
              width: pxWidth - cueWidth - 44,
              height: summaryY - headerY - 36,
            }}
            dangerouslySetInnerHTML={{ __html: page.contentHtml || '' }}
          />

          <div
            className="notebook-prose absolute overflow-hidden text-[14px] leading-[22px] text-slate-700"
            style={{
              left: 32,
              top: summaryY + 28,
              width: pxWidth - 64,
              height: 92,
            }}
            dangerouslySetInnerHTML={{ __html: page.cornellSummaryHtml || '' }}
          />
        </div>
      ) : (
        <div
          className="notebook-prose relative z-10 overflow-hidden text-[15px] leading-[28px] text-slate-800"
          style={{
            paddingTop: isRuled ? 76 : 44,
            paddingLeft: isRuled ? 84 : 48,
            paddingRight: 44,
            paddingBottom: 48,
            height: `${pxHeight}px`,
          }}
          dangerouslySetInnerHTML={{ __html: page.contentHtml || '' }}
        />
      )}

      {/* Elements / Stickers & Uploaded Images */}
      <div className="pointer-events-none absolute inset-0 z-15">
        {page.elements.map((el) => (
          <div
            key={el.id}
            style={{
              position: 'absolute',
              left: el.x,
              top: el.y,
              width: el.width,
              height: el.height,
              transform: el.rotation ? `rotate(${el.rotation}deg)` : undefined,
            }}
          >
            {el.kind === 'sticker' && el.stickerId ? (
              <StickerGraphic stickerId={el.stickerId} />
            ) : el.kind === 'image' && el.imageDataUrl ? (
              <img
                src={el.imageDataUrl}
                alt="Inserted note"
                className="h-full w-full rounded-md object-contain"
              />
            ) : el.kind === 'visual' && el.visualSpec ? (
              <VisualElementView
                spec={el.visualSpec}
                caption={el.caption}
                width={el.width}
                height={el.height}
                interactive={false}
                idSuffix={`${idPrefix}-${el.id}`}
              />
            ) : null}
          </div>
        ))}
      </div>

      {/* Vector Strokes SVG Layer */}
      {page.strokes.length > 0 && (
        <svg
          width={pxWidth}
          height={pxHeight}
          viewBox={`0 0 ${pxWidth} ${pxHeight}`}
          className="pointer-events-none absolute inset-0 z-20"
        >
          {page.strokes.map((stroke) => (
            <path
              key={stroke.id}
              d={strokeToSvgPath(stroke)}
              fill="none"
              stroke={stroke.color}
              strokeOpacity={stroke.tool === 'highlighter' ? 0.34 : 1}
              strokeWidth={stroke.tool === 'highlighter' ? Math.max(12, stroke.width * 4.5) : stroke.width}
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          ))}
        </svg>
      )}

      {/* Footer Page Number */}
      {page.showPageNumber && (
        <div className="pointer-events-none absolute bottom-3 left-0 right-0 z-30 flex justify-center">
          <span className="font-mono-tabular text-[11px] text-slate-400">
            {pageNumber} / {totalPages}
          </span>
        </div>
      )}
    </div>
  );
};
