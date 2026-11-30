import React from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ComposedChart,
  LabelList,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Scatter,
  ScatterChart,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { ChartSpec, GraphSpec } from '../../types/visual';
import { GraphChartSvgRenderer } from './GraphChartSvgRenderer';

interface RechartsGraphChartRendererProps {
  spec: GraphSpec | ChartSpec;
  interactive?: boolean;
  width?: number;
  height?: number;
  idSuffix?: string;
}

const PIE_PALETTE = [
  '#F472B6',
  '#60A5FA',
  '#A78BFA',
  '#34D399',
  '#FBBF24',
  '#FB7185',
  '#38BDF8',
  '#C084FC',
];

const TOOLTIP_STYLE: React.CSSProperties = {
  backgroundColor: 'rgba(255, 255, 255, 0.96)',
  border: '1px solid #E2E8F0',
  borderRadius: '10px',
  fontSize: '12px',
  boxShadow: '0 8px 24px rgba(15, 23, 42, 0.1)',
  color: '#1E293B',
};

export const RechartsGraphChartRenderer: React.FC<RechartsGraphChartRendererProps> = ({
  spec,
  interactive = true,
  width,
  height,
  idSuffix = 'rc',
}) => {
  // Symbolic math equations & coordinate geometry remain dedicated precision SVG plotters
  if (spec.tool === 'graph' && (spec.kind === 'function' || spec.kind === 'coordinate')) {
    return <GraphChartSvgRenderer spec={spec} idSuffix={idSuffix} />;
  }

  const initW = Math.max(160, (width ?? 640) - 16);
  const initH = Math.max(120, (height ?? 380) - (spec.title ? 46 : 16));

  const lineWidth = spec.tool === 'graph' ? spec.lineWidth || 2.5 : 2.5;
  const isPie = spec.kind === 'pie';
  const isDoughnut = spec.tool === 'chart' && spec.kind === 'doughnut';

  const isHorizontalBar = spec.tool === 'chart' && spec.kind === 'horizontal-bar';
  const isStackedBar = spec.tool === 'chart' && spec.kind === 'stacked-bar';
  const isHistogram = spec.tool === 'graph' && spec.kind === 'histogram';
  const isFrequency = spec.tool === 'graph' && spec.kind === 'frequency';
  const isArea = spec.tool === 'chart' && spec.kind === 'area';
  const isScatter = spec.tool === 'graph' && spec.kind === 'scatter';
  const isXY = spec.tool === 'graph' && spec.kind === 'xy';
  const isLine = spec.kind === 'line';

  const yDomain: [number | 'auto', number | 'auto'] =
    spec.tool === 'graph' && !spec.autoScale ? [spec.yMin, spec.yMax] : ['auto', 'auto'];
  const xDomain: [number | 'auto', number | 'auto'] =
    spec.tool === 'graph' && !spec.autoScale ? [spec.xMin, spec.xMax] : ['auto', 'auto'];

  const renderChart = () => {
    // 1. Pie & Doughnut
    if (isPie || isDoughnut) {
      const firstSeries = spec.series[0];
      const pieData = spec.categories.map((cat, idx) => ({
        name: cat || `Slice ${idx + 1}`,
        value: Math.max(0, Number(firstSeries?.values[idx] ?? 0)),
        fill: PIE_PALETTE[idx % PIE_PALETTE.length],
      }));

      return (
        <PieChart margin={{ top: 8, right: 12, bottom: 8, left: 12 }}>
          <Pie
            data={pieData}
            dataKey="value"
            nameKey="name"
            cx="50%"
            cy="50%"
            innerRadius={isDoughnut ? '46%' : 0}
            outerRadius="78%"
            paddingAngle={isDoughnut ? 2 : 1}
            isAnimationActive={false}
            label={
              spec.showValues
                ? ({ percent }) => {
                    const pct = Math.round((percent ?? 0) * 100);
                    return pct >= 5 ? `${pct}%` : '';
                  }
                : false
            }
            labelLine={false}
          >
            {pieData.map((entry, idx) => (
              <Cell key={`cell-${idx}`} fill={entry.fill} stroke="#FFFFFF" strokeWidth={2} />
            ))}
          </Pie>
          {interactive && <Tooltip contentStyle={TOOLTIP_STYLE} />}
          {spec.showLegend && (
            <Legend
              wrapperStyle={{ fontSize: '11px', paddingTop: '4px' }}
              iconType="circle"
              iconSize={9}
            />
          )}
        </PieChart>
      );
    }

    // 2. Scatter Plot (numeric X/Y)
    if (isScatter) {
      return (
        <ScatterChart margin={{ top: 14, right: 20, bottom: spec.xLabel ? 26 : 10, left: spec.yLabel ? 16 : 4 }}>
          {spec.showGrid && <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />}
          <XAxis
            type="number"
            dataKey="x"
            name={spec.xLabel || 'X'}
            domain={xDomain}
            tick={{ fontSize: 11, fill: '#64748B' }}
            axisLine={{ stroke: '#94A3B8' }}
            tickLine={{ stroke: '#CBD5E1' }}
            label={
              spec.xLabel
                ? { value: spec.xLabel, position: 'insideBottom', offset: -14, fontSize: 11.5, fill: '#475569' }
                : undefined
            }
          />
          <YAxis
            type="number"
            dataKey="y"
            name={spec.yLabel || 'Y'}
            domain={yDomain}
            tick={{ fontSize: 11, fill: '#64748B' }}
            axisLine={{ stroke: '#94A3B8' }}
            tickLine={{ stroke: '#CBD5E1' }}
            width={48}
            label={
              spec.yLabel
                ? { value: spec.yLabel, angle: -90, position: 'insideLeft', offset: 4, fontSize: 11.5, fill: '#475569' }
                : undefined
            }
          />
          {interactive && (
            <Tooltip
              cursor={{ strokeDasharray: '3 3' }}
              contentStyle={TOOLTIP_STYLE}
            />
          )}
          {spec.showLegend && <Legend wrapperStyle={{ fontSize: '11px' }} />}
          {spec.series.map((s) => {
            const pts = spec.categories.map((cat, idx) => {
              const nx = Number(cat);
              return {
                x: Number.isFinite(nx) ? nx : idx + 1,
                y: Number(s.values[idx] ?? 0),
              };
            });
            return (
              <Scatter
                key={s.id}
                name={s.name}
                data={pts}
                fill={s.color}
                isAnimationActive={false}
              />
            );
          })}
        </ScatterChart>
      );
    }

    // 3. Numeric X-Y Line Graph
    if (isXY) {
      const xyData = spec.categories.map((cat, idx) => {
        const nx = Number(cat);
        const row: Record<string, number> = { x: Number.isFinite(nx) ? nx : idx + 1 };
        spec.series.forEach((s) => {
          row[s.id] = Number(s.values[idx] ?? 0);
        });
        return row;
      });

      return (
        <LineChart data={xyData} margin={{ top: 14, right: 20, bottom: spec.xLabel ? 26 : 10, left: spec.yLabel ? 16 : 4 }}>
          {spec.showGrid && <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />}
          <XAxis
            type="number"
            dataKey="x"
            domain={xDomain}
            tick={{ fontSize: 11, fill: '#64748B' }}
            axisLine={{ stroke: '#94A3B8' }}
            tickLine={{ stroke: '#CBD5E1' }}
            label={
              spec.xLabel
                ? { value: spec.xLabel, position: 'insideBottom', offset: -14, fontSize: 11.5, fill: '#475569' }
                : undefined
            }
          />
          <YAxis
            type="number"
            domain={yDomain}
            tick={{ fontSize: 11, fill: '#64748B' }}
            axisLine={{ stroke: '#94A3B8' }}
            tickLine={{ stroke: '#CBD5E1' }}
            width={48}
            label={
              spec.yLabel
                ? { value: spec.yLabel, angle: -90, position: 'insideLeft', offset: 4, fontSize: 11.5, fill: '#475569' }
                : undefined
            }
          />
          {interactive && <Tooltip contentStyle={TOOLTIP_STYLE} />}
          {spec.showLegend && <Legend wrapperStyle={{ fontSize: '11px' }} />}
          {spec.series.map((s) => (
            <Line
              key={s.id}
              type="linear"
              dataKey={s.id}
              name={s.name}
              stroke={s.color}
              strokeWidth={lineWidth}
              dot={{ r: 4, fill: s.color, stroke: '#FFFFFF', strokeWidth: 1.5 }}
              activeDot={{ r: 6 }}
              isAnimationActive={false}
            >
              {spec.showValues && (
                <LabelList dataKey={s.id} position="top" fontSize={10} fill="#334155" />
              )}
            </Line>
          ))}
        </LineChart>
      );
    }

    // Build categorical data rows
    const catData = spec.categories.map((cat, idx) => {
      const row: Record<string, string | number> = { name: cat || `Item ${idx + 1}` };
      spec.series.forEach((s) => {
        row[s.id] = Number(s.values[idx] ?? 0);
      });
      return row;
    });

    // 4. Horizontal Bar Chart
    if (isHorizontalBar) {
      return (
        <BarChart
          data={catData}
          layout="vertical"
          margin={{ top: 10, right: 28, bottom: spec.xLabel ? 24 : 8, left: 10 }}
        >
          {spec.showGrid && <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />}
          <XAxis
            type="number"
            tick={{ fontSize: 11, fill: '#64748B' }}
            axisLine={{ stroke: '#94A3B8' }}
            tickLine={{ stroke: '#CBD5E1' }}
            label={
              spec.xLabel
                ? { value: spec.xLabel, position: 'insideBottom', offset: -12, fontSize: 11.5, fill: '#475569' }
                : undefined
            }
          />
          <YAxis
            type="category"
            dataKey="name"
            width={70}
            tick={{ fontSize: 11, fill: '#334155' }}
            axisLine={{ stroke: '#94A3B8' }}
            tickLine={{ stroke: '#CBD5E1' }}
          />
          {interactive && <Tooltip contentStyle={TOOLTIP_STYLE} />}
          {spec.showLegend && <Legend wrapperStyle={{ fontSize: '11px' }} />}
          {spec.series.map((s) => (
            <Bar
              key={s.id}
              dataKey={s.id}
              name={s.name}
              fill={s.color}
              radius={[0, 4, 4, 0]}
              isAnimationActive={false}
            >
              {spec.showValues && (
                <LabelList dataKey={s.id} position="right" fontSize={10} fill="#334155" />
              )}
            </Bar>
          ))}
        </BarChart>
      );
    }

    // 5. Frequency Distribution (Bars + Frequency Polygon overlay)
    if (isFrequency) {
      const firstSeries = spec.series[0];
      return (
        <ComposedChart
          data={catData}
          barCategoryGap={2}
          margin={{ top: 14, right: 20, bottom: spec.xLabel ? 26 : 10, left: spec.yLabel ? 16 : 4 }}
        >
          {spec.showGrid && <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />}
          <XAxis
            dataKey="name"
            tick={{ fontSize: 11, fill: '#334155' }}
            axisLine={{ stroke: '#94A3B8' }}
            tickLine={{ stroke: '#CBD5E1' }}
            label={
              spec.xLabel
                ? { value: spec.xLabel, position: 'insideBottom', offset: -14, fontSize: 11.5, fill: '#475569' }
                : undefined
            }
          />
          <YAxis
            domain={yDomain}
            tick={{ fontSize: 11, fill: '#64748B' }}
            axisLine={{ stroke: '#94A3B8' }}
            tickLine={{ stroke: '#CBD5E1' }}
            width={48}
            label={
              spec.yLabel
                ? { value: spec.yLabel, angle: -90, position: 'insideLeft', offset: 4, fontSize: 11.5, fill: '#475569' }
                : undefined
            }
          />
          {interactive && <Tooltip contentStyle={TOOLTIP_STYLE} />}
          {spec.showLegend && <Legend wrapperStyle={{ fontSize: '11px' }} />}
          {spec.series.map((s) => (
            <Bar
              key={s.id}
              dataKey={s.id}
              name={s.name}
              fill={s.color}
              fillOpacity={0.55}
              stroke="#FFFFFF"
              strokeWidth={1}
              isAnimationActive={false}
            >
              {spec.showValues && (
                <LabelList dataKey={s.id} position="top" fontSize={10} fill="#334155" />
              )}
            </Bar>
          ))}
          {firstSeries && (
            <Line
              type="linear"
              dataKey={firstSeries.id}
              name="Frequency Curve"
              stroke="#7C3AED"
              strokeWidth={lineWidth}
              dot={{ r: 4, fill: '#7C3AED', stroke: '#FFFFFF', strokeWidth: 1.5 }}
              isAnimationActive={false}
            />
          )}
        </ComposedChart>
      );
    }

    // 6. Line Chart
    if (isLine) {
      return (
        <LineChart
          data={catData}
          margin={{ top: 14, right: 20, bottom: spec.xLabel ? 26 : 10, left: spec.yLabel ? 16 : 4 }}
        >
          {spec.showGrid && <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />}
          <XAxis
            dataKey="name"
            tick={{ fontSize: 11, fill: '#334155' }}
            axisLine={{ stroke: '#94A3B8' }}
            tickLine={{ stroke: '#CBD5E1' }}
            label={
              spec.xLabel
                ? { value: spec.xLabel, position: 'insideBottom', offset: -14, fontSize: 11.5, fill: '#475569' }
                : undefined
            }
          />
          <YAxis
            domain={yDomain}
            tick={{ fontSize: 11, fill: '#64748B' }}
            axisLine={{ stroke: '#94A3B8' }}
            tickLine={{ stroke: '#CBD5E1' }}
            width={48}
            label={
              spec.yLabel
                ? { value: spec.yLabel, angle: -90, position: 'insideLeft', offset: 4, fontSize: 11.5, fill: '#475569' }
                : undefined
            }
          />
          {interactive && <Tooltip contentStyle={TOOLTIP_STYLE} />}
          {spec.showLegend && <Legend wrapperStyle={{ fontSize: '11px' }} />}
          {spec.series.map((s) => (
            <Line
              key={s.id}
              type="monotone"
              dataKey={s.id}
              name={s.name}
              stroke={s.color}
              strokeWidth={lineWidth}
              dot={{ r: 4.5, fill: s.color, stroke: '#FFFFFF', strokeWidth: 1.5 }}
              activeDot={{ r: 6 }}
              isAnimationActive={false}
            >
              {spec.showValues && (
                <LabelList dataKey={s.id} position="top" fontSize={10} fill="#334155" />
              )}
            </Line>
          ))}
        </LineChart>
      );
    }

    // 7. Area Chart
    if (isArea) {
      return (
        <AreaChart
          data={catData}
          margin={{ top: 14, right: 20, bottom: spec.xLabel ? 26 : 10, left: spec.yLabel ? 16 : 4 }}
        >
          {spec.showGrid && <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />}
          <XAxis
            dataKey="name"
            tick={{ fontSize: 11, fill: '#334155' }}
            axisLine={{ stroke: '#94A3B8' }}
            tickLine={{ stroke: '#CBD5E1' }}
            label={
              spec.xLabel
                ? { value: spec.xLabel, position: 'insideBottom', offset: -14, fontSize: 11.5, fill: '#475569' }
                : undefined
            }
          />
          <YAxis
            domain={yDomain}
            tick={{ fontSize: 11, fill: '#64748B' }}
            axisLine={{ stroke: '#94A3B8' }}
            tickLine={{ stroke: '#CBD5E1' }}
            width={48}
            label={
              spec.yLabel
                ? { value: spec.yLabel, angle: -90, position: 'insideLeft', offset: 4, fontSize: 11.5, fill: '#475569' }
                : undefined
            }
          />
          {interactive && <Tooltip contentStyle={TOOLTIP_STYLE} />}
          {spec.showLegend && <Legend wrapperStyle={{ fontSize: '11px' }} />}
          {spec.series.map((s) => (
            <Area
              key={s.id}
              type="monotone"
              dataKey={s.id}
              name={s.name}
              stroke={s.color}
              fill={s.color}
              fillOpacity={0.22}
              strokeWidth={lineWidth}
              dot={{ r: 3.5, fill: s.color, stroke: '#FFFFFF', strokeWidth: 1.5 }}
              isAnimationActive={false}
            >
              {spec.showValues && (
                <LabelList dataKey={s.id} position="top" fontSize={10} fill="#334155" />
              )}
            </Area>
          ))}
        </AreaChart>
      );
    }

    // 8. Default: Bar, Vertical Bar, Stacked Bar, Comparison, Histogram
    return (
      <BarChart
        data={catData}
        barCategoryGap={isHistogram ? 1 : '20%'}
        margin={{ top: 14, right: 20, bottom: spec.xLabel ? 26 : 10, left: spec.yLabel ? 16 : 4 }}
      >
        {spec.showGrid && <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />}
        <XAxis
          dataKey="name"
          tick={{ fontSize: 11, fill: '#334155' }}
          axisLine={{ stroke: '#94A3B8' }}
          tickLine={{ stroke: '#CBD5E1' }}
          label={
            spec.xLabel
              ? { value: spec.xLabel, position: 'insideBottom', offset: -14, fontSize: 11.5, fill: '#475569' }
              : undefined
          }
        />
        <YAxis
          domain={yDomain}
          tick={{ fontSize: 11, fill: '#64748B' }}
          axisLine={{ stroke: '#94A3B8' }}
          tickLine={{ stroke: '#CBD5E1' }}
          width={48}
          label={
            spec.yLabel
              ? { value: spec.yLabel, angle: -90, position: 'insideLeft', offset: 4, fontSize: 11.5, fill: '#475569' }
              : undefined
          }
        />
        {interactive && <Tooltip contentStyle={TOOLTIP_STYLE} />}
        {spec.showLegend && <Legend wrapperStyle={{ fontSize: '11px' }} />}
        {spec.series.map((s) => (
          <Bar
            key={s.id}
            dataKey={s.id}
            name={s.name}
            fill={s.color}
            stackId={isStackedBar ? 'stack' : undefined}
            radius={isHistogram || isStackedBar ? [0, 0, 0, 0] : [4, 4, 0, 0]}
            stroke={isHistogram || isStackedBar ? '#FFFFFF' : 'none'}
            strokeWidth={1}
            isAnimationActive={false}
          >
            {spec.showValues && (
              <LabelList
                dataKey={s.id}
                position={isStackedBar ? 'center' : 'top'}
                fontSize={10}
                fill={isStackedBar ? '#0F172A' : '#334155'}
              />
            )}
          </Bar>
        ))}
      </BarChart>
    );
  };

  return (
    <div className="flex h-full w-full flex-col bg-white p-2.5 select-none">
      {spec.title && (
        <div className="shrink-0 pb-1 text-center font-display text-[15px] font-semibold text-slate-800 truncate px-2">
          {spec.title}
        </div>
      )}
      <div className="relative flex-1 min-h-0 w-full">
        <ResponsiveContainer
          width="100%"
          height="100%"
          initialDimension={{ width: initW, height: initH }}
        >
          {renderChart()}
        </ResponsiveContainer>
      </div>
    </div>
  );
};
