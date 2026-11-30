import React from 'react';
import { PaperStyle } from '../../types/notebook';

interface PaperBackgroundProps {
  paperStyle: PaperStyle;
  paperColor: string;
  width: number;
  height: number;
  idSuffix: string;
}

export const PaperBackground: React.FC<PaperBackgroundProps> = ({
  paperStyle,
  paperColor,
  width,
  height,
  idSuffix,
}) => {
  const lineStroke = 'rgba(100, 116, 139, 0.22)';
  const dotFill = 'rgba(100, 116, 139, 0.34)';
  const marginStroke = 'rgba(244, 114, 182, 0.42)';
  const cornellRule = 'rgba(124, 58, 237, 0.28)';

  const cueWidth = Math.round(width * 0.28);
  const headerY = 82;
  const summaryY = height - 138;

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden"
      style={{ backgroundColor: paperColor || '#FFFFFF' }}
    >
      <svg
        width={width}
        height={height}
        viewBox={`0 0 ${width} ${height}`}
        className="block h-full w-full"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          {paperStyle === 'ruled' && (
            <pattern
              id={`ruled-${idSuffix}`}
              width={width}
              height={28}
              patternUnits="userSpaceOnUse"
              y={76}
            >
              <line x1="0" y1="27.5" x2={width} y2="27.5" stroke={lineStroke} strokeWidth="1" />
            </pattern>
          )}
          {paperStyle === 'grid' && (
            <pattern
              id={`grid-${idSuffix}`}
              width={24}
              height={24}
              patternUnits="userSpaceOnUse"
            >
              <path
                d="M 24 0 L 0 0 0 24"
                fill="none"
                stroke={lineStroke}
                strokeWidth="1"
              />
            </pattern>
          )}
          {paperStyle === 'dotted' && (
            <pattern
              id={`dotted-${idSuffix}`}
              width={24}
              height={24}
              patternUnits="userSpaceOnUse"
              x={12}
              y={12}
            >
              <circle cx="1" cy="1" r="1.25" fill={dotFill} />
            </pattern>
          )}
          {paperStyle === 'cornell' && (
            <pattern
              id={`cornell-lines-${idSuffix}`}
              width={width}
              height={28}
              patternUnits="userSpaceOnUse"
              y={headerY + 6}
            >
              <line x1={cueWidth + 14} y1="27.5" x2={width - 28} y2="27.5" stroke={lineStroke} strokeWidth="1" />
            </pattern>
          )}
        </defs>

        {paperStyle === 'ruled' && (
          <>
            <rect x="0" y="76" width={width} height={height - 116} fill={`url(#ruled-${idSuffix})`} />
            <line x1="68" y1="0" x2="68" y2={height} stroke={marginStroke} strokeWidth="1.2" />
          </>
        )}

        {paperStyle === 'grid' && (
          <rect x="0" y="0" width={width} height={height} fill={`url(#grid-${idSuffix})`} />
        )}

        {paperStyle === 'dotted' && (
          <rect x="0" y="0" width={width} height={height} fill={`url(#dotted-${idSuffix})`} />
        )}

        {paperStyle === 'cornell' && (
          <>
            {/* Ruled lines inside main notes area */}
            <rect
              x={cueWidth}
              y={headerY}
              width={width - cueWidth}
              height={summaryY - headerY - 8}
              fill={`url(#cornell-lines-${idSuffix})`}
            />
            {/* Top header divider */}
            <line x1="28" y1={headerY} x2={width - 28} y2={headerY} stroke={cornellRule} strokeWidth="1.6" />
            {/* Cue / Notes vertical divider */}
            <line x1={cueWidth} y1={headerY} x2={cueWidth} y2={summaryY} stroke={cornellRule} strokeWidth="1.6" />
            {/* Summary horizontal divider */}
            <line x1="28" y1={summaryY} x2={width - 28} y2={summaryY} stroke={cornellRule} strokeWidth="1.6" />
            {/* Subtle section labels */}
            <text
              x="32"
              y={headerY + 20}
              fill="rgba(100, 116, 139, 0.55)"
              fontSize="10"
              fontWeight="600"
              fontFamily="Plus Jakarta Sans, sans-serif"
              letterSpacing="0.06em"
            >
              CUES &amp; QUESTIONS
            </text>
            <text
              x={cueWidth + 16}
              y={headerY + 20}
              fill="rgba(100, 116, 139, 0.55)"
              fontSize="10"
              fontWeight="600"
              fontFamily="Plus Jakarta Sans, sans-serif"
              letterSpacing="0.06em"
            >
              NOTES
            </text>
            <text
              x="32"
              y={summaryY + 20}
              fill="rgba(100, 116, 139, 0.55)"
              fontSize="10"
              fontWeight="600"
              fontFamily="Plus Jakarta Sans, sans-serif"
              letterSpacing="0.06em"
            >
              SUMMARY
            </text>
          </>
        )}
      </svg>
    </div>
  );
};
