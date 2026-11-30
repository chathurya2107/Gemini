import React from 'react';
import { VisualSpec } from '../../types/visual';
import { DiagramSvgRenderer } from './DiagramSvgRenderer';
import { MathSvgRenderer } from './MathSvgRenderer';
import { RechartsGraphChartRenderer } from './RechartsGraphChartRenderer';

interface VisualElementViewProps {
  spec: VisualSpec;
  caption?: string;
  width?: number;
  height?: number;
  interactive?: boolean;
  idSuffix?: string;
}

export const VisualElementView: React.FC<VisualElementViewProps> = ({
  spec,
  caption,
  width,
  height,
  interactive = false,
  idSuffix = 'vis',
}) => {
  return (
    <div className="flex h-full w-full flex-col overflow-hidden rounded-lg border border-slate-200/90 bg-white shadow-xs">
      <div className="relative flex-1 min-h-0 w-full overflow-hidden">
        {spec.tool === 'graph' || spec.tool === 'chart' ? (
          <RechartsGraphChartRenderer
            spec={spec}
            interactive={interactive}
            width={width}
            height={height}
            idSuffix={idSuffix}
          />
        ) : spec.tool === 'math' ? (
          <MathSvgRenderer spec={spec} idSuffix={idSuffix} />
        ) : (
          <DiagramSvgRenderer spec={spec} idSuffix={idSuffix} />
        )}
      </div>
      {caption && caption.trim() && (
        <div className="shrink-0 border-t border-slate-100 bg-slate-50/70 px-3 py-1.5 text-center text-[11.5px] font-medium text-slate-600">
          {caption}
        </div>
      )}
    </div>
  );
};
