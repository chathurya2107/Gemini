import React from 'react';
import { NotebookCover } from '../../types/notebook';

interface NotebookCoverArtProps {
  title: string;
  subject?: string;
  cover: NotebookCover;
  compact?: boolean;
  className?: string;
}

export const NotebookCoverArt: React.FC<NotebookCoverArtProps> = ({
  title,
  subject,
  cover,
  compact = false,
  className = '',
}) => {
  const imageSrc = cover.customImageDataUrl || cover.imageUrl;

  const getPatternStyle = (): React.CSSProperties => {
    const base = cover.color || '#FCE4EC';
    const accent = cover.accentColor || '#E598B2';
    if (imageSrc) {
      return { backgroundColor: base };
    }
    switch (cover.pattern) {
      case 'gingham':
        return {
          backgroundColor: base,
          backgroundImage: `
            linear-gradient(90deg, ${accent}24 50%, transparent 50%),
            linear-gradient(${accent}24 50%, transparent 50%)
          `,
          backgroundSize: compact ? '20px 20px' : '34px 34px',
        };
      case 'dots':
        return {
          backgroundColor: base,
          backgroundImage: `radial-gradient(${accent}55 1.5px, transparent 1.5px)`,
          backgroundSize: compact ? '14px 14px' : '22px 22px',
        };
      case 'stripes':
        return {
          backgroundColor: base,
          backgroundImage: `repeating-linear-gradient(90deg, transparent, transparent 14px, ${accent}25 14px, ${accent}25 22px)`,
        };
      case 'grid':
        return {
          backgroundColor: base,
          backgroundImage: `
            linear-gradient(to right, ${accent}28 1px, transparent 1px),
            linear-gradient(to bottom, ${accent}28 1px, transparent 1px)
          `,
          backgroundSize: compact ? '16px 16px' : '24px 24px',
        };
      default:
        return { backgroundColor: base };
    }
  };

  const labelStyle = cover.labelStyle || 'classic';

  return (
    <div
      className={`relative overflow-hidden select-none rounded-r-xl rounded-l-[4px] border border-black/10 dark:border-white/10 shadow-sm ${className}`}
      style={getPatternStyle()}
    >
      {imageSrc && (
        <img
          src={imageSrc}
          alt={title}
          referrerPolicy="no-referrer"
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}

      {/* Subtle cloth/spine binding strip on the left */}
      <div
        className="absolute inset-y-0 left-0 z-10 w-[7%] min-w-[10px] max-w-[26px] border-r border-black/10"
        style={{
          background: `linear-gradient(90deg, rgba(0,0,0,0.12) 0%, rgba(255,255,255,0.22) 45%, rgba(0,0,0,0.06) 100%)`,
          backgroundColor: cover.accentColor || '#CBD5E1',
        }}
      />

      {/* Subtle top-edge highlight */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-white/25 via-transparent to-black/10" />

      {/* Cover Title Label */}
      <div className="relative z-10 flex h-full w-full flex-col items-center justify-center pl-[10%] pr-[6%] py-[10%]">
        {labelStyle === 'classic' && (
          <div
            className={`w-[86%] rounded-lg border border-slate-900/12 bg-white/92 backdrop-blur-[2px] text-center shadow-sm ${
              compact ? 'px-3 py-2.5' : 'px-8 py-7'
            }`}
          >
            {subject && (
              <p
                className={`font-medium tracking-wide text-slate-500 ${
                  compact ? 'text-[10px] mb-0.5 truncate' : 'text-xs mb-1.5'
                }`}
              >
                {subject}
              </p>
            )}
            <h4
              className={`font-display font-semibold text-slate-900 leading-snug ${
                compact ? 'text-xs line-clamp-2' : 'text-2xl'
              }`}
            >
              {title || 'Untitled Notebook'}
            </h4>
          </div>
        )}

        {labelStyle === 'framed' && (
          <div
            className={`w-[84%] rounded-md border-2 border-slate-800/20 bg-white/88 text-center shadow-sm ${
              compact ? 'p-2.5' : 'p-8'
            }`}
          >
            <div className="border border-slate-800/15 px-2 py-2">
              {subject && (
                <p
                  className={`text-slate-500 ${
                    compact ? 'text-[9px] truncate mb-0.5' : 'text-xs mb-2'
                  }`}
                >
                  {subject}
                </p>
              )}
              <h4
                className={`font-display font-semibold text-slate-900 leading-snug ${
                  compact ? 'text-xs line-clamp-2' : 'text-2xl'
                }`}
              >
                {title || 'Untitled Notebook'}
              </h4>
            </div>
          </div>
        )}

        {labelStyle === 'minimal' && (
          <div
            className={`mt-auto w-full rounded-md bg-white/82 backdrop-blur-[2px] border border-black/8 text-left ${
              compact ? 'px-2.5 py-2' : 'px-7 py-6'
            }`}
          >
            <h4
              className={`font-display font-semibold text-slate-900 leading-tight ${
                compact ? 'text-xs line-clamp-2' : 'text-2xl'
              }`}
            >
              {title || 'Untitled Notebook'}
            </h4>
            {subject && (
              <p className={`text-slate-600 truncate ${compact ? 'text-[10px] mt-0.5' : 'text-sm mt-1'}`}>
                {subject}
              </p>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
