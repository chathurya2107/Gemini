import React from 'react';
import { ChartSpec, GraphSpec } from '../../types/visual';
import { compileMathExpression } from '../../utils/mathParser';

interface GraphChartSvgRendererProps {
  spec: GraphSpec | ChartSpec;
  idSuffix?: string;
}

const W = 680;
const H = 420;

function niceTicks(min: number, max: number, count = 5): number[] {
  if (!Number.isFinite(min) || !Number.isFinite(max)) return [0, 1, 2, 3, 4];
  if (min === max) {
    min -= 1;
    max += 1;
  }
  const range = max - min;
  const rawStep = range / Math.max(1, count);
  const mag = Math.pow(10, Math.floor(Math.log10(rawStep)));
  const norm = rawStep / mag;
  let step = mag;
  if (norm > 5) step = 10 * mag;
  else if (norm > 2) step = 5 * mag;
  else if (norm > 1) step = 2 * mag;

  const start = Math.floor(min / step) * step;
  const ticks: number[] = [];
  for (let v = start; v <= max + step * 0.001; v += step) {
    ticks.push(Number(v.toFixed(6)));
    if (ticks.length > 14) break;
  }
  return ticks;
}

function formatTick(v: number): string {
  if (Math.abs(v) < 1e-9) return '0';
  if (Math.abs(v) >= 1000 || (Math.abs(v) < 0.01 && v !== 0)) {
    return v.toExponential(1);
  }
  return Number.isInteger(v) ? String(v) : String(Number(v.toFixed(2)));
}

function describeArcSlice(
  cx: number,
  cy: number,
  rOuter: number,
  rInner: number,
  startAngle: number,
  endAngle: number
): string {
  const large = endAngle - startAngle > Math.PI ? 1 : 0;
  const x1 = cx + rOuter * Math.cos(startAngle);
  const y1 = cy + rOuter * Math.sin(startAngle);
  const x2 = cx + rOuter * Math.cos(endAngle);
  const y2 = cy + rOuter * Math.sin(endAngle);

  if (rInner <= 0) {
    return `M ${cx} ${cy} L ${x1} ${y1} A ${rOuter} ${rOuter} 0 ${large} 1 ${x2} ${y2} Z`;
  }
  const ix1 = cx + rInner * Math.cos(endAngle);
  const iy1 = cy + rInner * Math.sin(endAngle);
  const ix2 = cx + rInner * Math.cos(startAngle);
  const iy2 = cy + rInner * Math.sin(startAngle);
  return `M ${x1} ${y1} A ${rOuter} ${rOuter} 0 ${large} 1 ${x2} ${y2} L ${ix1} ${iy1} A ${rInner} ${rInner} 0 ${large} 0 ${ix2} ${iy2} Z`;
}

export const GraphChartSvgRenderer: React.FC<GraphChartSvgRendererProps> = ({
  spec,
  idSuffix = 'gc',
}) => {
  const padLeft = 72;
  const padRight = spec.showLegend ? 132 : 34;
  const padTop = spec.title ? 52 : 28;
  const padBottom = spec.xLabel ? 64 : 46;
  const plotW = W - padLeft - padRight;
  const plotH = H - padTop - padBottom;

  // Pie & Doughnut rendering
  const isPie = spec.kind === 'pie';
  const isDoughnut = spec.tool === 'chart' && spec.kind === 'doughnut';

  if (isPie || isDoughnut) {
    const firstSeries = spec.series[0];
    const values = firstSeries ? firstSeries.values.map((v) => Math.max(0, Number(v) || 0)) : [];
    const total = values.reduce((a, b) => a + b, 0) || 1;
    const palette = [
      '#F472B6',
      '#60A5FA',
      '#A78BFA',
      '#34D399',
      '#FBBF24',
      '#FB7185',
      '#38BDF8',
      '#C084FC',
    ];
    const cx = spec.showLegend ? 250 : W / 2;
    const cy = padTop + plotH / 2 + 4;
    const rOuter = Math.min(plotW, plotH) * 0.43;
    const rInner = isDoughnut ? rOuter * 0.52 : 0;

    let angle = -Math.PI / 2;

    return (
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="h-full w-full block bg-white"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect x="0" y="0" width={W} height={H} fill="#FFFFFF" />
        {spec.title && (
          <text
            x={W / 2}
            y={28}
            textAnchor="middle"
            fontSize="17"
            fontWeight="600"
            fill="#1E293B"
            fontFamily="Fraunces, Georgia, serif"
          >
            {spec.title}
          </text>
        )}

        {values.map((val, idx) => {
          const sweep = (val / total) * Math.PI * 2;
          const midAngle = angle + sweep / 2;
          const color = palette[idx % palette.length];
          const d =
            sweep >= Math.PI * 1.999
              ? describeArcSlice(cx, cy, rOuter, rInner, 0, Math.PI) +
                ' ' +
                describeArcSlice(cx, cy, rOuter, rInner, Math.PI, Math.PI * 2)
              : describeArcSlice(cx, cy, rOuter, rInner, angle, angle + sweep);
          const labelR = isDoughnut ? (rOuter + rInner) / 2 : rOuter * 0.65;
          const lx = cx + labelR * Math.cos(midAngle);
          const ly = cy + labelR * Math.sin(midAngle);
          const pct = Math.round((val / total) * 100);
          angle += sweep;

          return (
            <g key={idx}>
              <path d={d} fill={color} stroke="#FFFFFF" strokeWidth="2" />
              {spec.showValues && pct >= 5 && (
                <text
                  x={lx}
                  y={ly + 4}
                  textAnchor="middle"
                  fontSize="11.5"
                  fontWeight="600"
                  fill="#0F172A"
                  fontFamily="Plus Jakarta Sans, sans-serif"
                >
                  {pct}%
                </text>
              )}
            </g>
          );
        })}

        {isDoughnut && (
          <g>
            <text
              x={cx}
              y={cy - 2}
              textAnchor="middle"
              fontSize="11"
              fill="#64748B"
              fontFamily="Plus Jakarta Sans, sans-serif"
            >
              Total
            </text>
            <text
              x={cx}
              y={cy + 16}
              textAnchor="middle"
              fontSize="16"
              fontWeight="700"
              fill="#1E293B"
              fontFamily="JetBrains Mono, monospace"
            >
              {formatTick(total)}
            </text>
          </g>
        )}

        {spec.showLegend && (
          <g transform={`translate(${W - 180}, ${padTop + 20})`}>
            {spec.categories.map((cat, idx) => (
              <g key={idx} transform={`translate(0, ${idx * 24})`}>
                <rect
                  x="0"
                  y="0"
                  width="12"
                  height="12"
                  rx="3"
                  fill={palette[idx % palette.length]}
                />
                <text
                  x="18"
                  y="10"
                  fontSize="12"
                  fill="#334155"
                  fontFamily="Plus Jakarta Sans, sans-serif"
                >
                  {cat.slice(0, 14)} ({formatTick(values[idx] ?? 0)})
                </text>
              </g>
            ))}
          </g>
        )}
      </svg>
    );
  }

  // Mathematical Function Graph or Coordinate Geometry Graph
  if (spec.tool === 'graph' && (spec.kind === 'function' || spec.kind === 'coordinate')) {
    const xMin = spec.xMin < spec.xMax ? spec.xMin : -10;
    const xMax = spec.xMin < spec.xMax ? spec.xMax : 10;
    const yMin = spec.yMin < spec.yMax ? spec.yMin : -10;
    const yMax = spec.yMin < spec.yMax ? spec.yMax : 10;

    const toSvgX = (x: number) => padLeft + ((x - xMin) / (xMax - xMin)) * plotW;
    const toSvgY = (y: number) => padTop + plotH - ((y - yMin) / (yMax - yMin)) * plotH;
    const xTicks = niceTicks(xMin, xMax, 6);
    const yTicks = niceTicks(yMin, yMax, 6);

    const zeroX = xMin <= 0 && xMax >= 0 ? toSvgX(0) : padLeft;
    const zeroY = yMin <= 0 && yMax >= 0 ? toSvgY(0) : padTop + plotH;

    return (
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="h-full w-full block bg-white"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <clipPath id={`clip-${idSuffix}`}>
            <rect x={padLeft} y={padTop} width={plotW} height={plotH} />
          </clipPath>
        </defs>
        <rect x="0" y="0" width={W} height={H} fill="#FFFFFF" />
        {spec.title && (
          <text
            x={W / 2}
            y={28}
            textAnchor="middle"
            fontSize="17"
            fontWeight="600"
            fill="#1E293B"
            fontFamily="Fraunces, Georgia, serif"
          >
            {spec.title}
          </text>
        )}

        {/* Grid lines */}
        {spec.showGrid &&
          xTicks.map((t) => {
            const sx = toSvgX(t);
            return (
              <line
                key={`gx-${t}`}
                x1={sx}
                y1={padTop}
                x2={sx}
                y2={padTop + plotH}
                stroke="#E2E8F0"
                strokeWidth="1"
              />
            );
          })}
        {spec.showGrid &&
          yTicks.map((t) => {
            const sy = toSvgY(t);
            return (
              <line
                key={`gy-${t}`}
                x1={padLeft}
                y1={sy}
                x2={padLeft + plotW}
                y2={sy}
                stroke="#E2E8F0"
                strokeWidth="1"
              />
            );
          })}

        {/* Main Axes */}
        <line x1={padLeft} y1={zeroY} x2={padLeft + plotW} y2={zeroY} stroke="#475569" strokeWidth="1.5" />
        <line x1={zeroX} y1={padTop} x2={zeroX} y2={padTop + plotH} stroke="#475569" strokeWidth="1.5" />

        {/* Tick labels */}
        {xTicks.map((t) => {
          const sx = toSvgX(t);
          if (sx < padLeft - 2 || sx > padLeft + plotW + 2) return null;
          return (
            <text
              key={`tx-${t}`}
              x={sx}
              y={padTop + plotH + 18}
              textAnchor="middle"
              fontSize="10.5"
              fill="#64748B"
              fontFamily="JetBrains Mono, monospace"
            >
              {formatTick(t)}
            </text>
          );
        })}
        {yTicks.map((t) => {
          const sy = toSvgY(t);
          if (sy < padTop - 2 || sy > padTop + plotH + 2) return null;
          return (
            <text
              key={`ty-${t}`}
              x={padLeft - 8}
              y={sy + 4}
              textAnchor="end"
              fontSize="10.5"
              fill="#64748B"
              fontFamily="JetBrains Mono, monospace"
            >
              {formatTick(t)}
            </text>
          );
        })}

        {/* Plot Frame */}
        <rect
          x={padLeft}
          y={padTop}
          width={plotW}
          height={plotH}
          fill="none"
          stroke="#CBD5E1"
          strokeWidth="1"
        />

        {/* Function Curves */}
        {spec.kind === 'function' && (
          <g clipPath={`url(#clip-${idSuffix})`}>
            {spec.functions.map((fn) => {
              const compiled = compileMathExpression(fn.expr);
              if (!compiled) return null;
              const steps = 180;
              const segments: string[] = [];
              let currentPath = '';
              let prevY: number | null = null;

              for (let i = 0; i <= steps; i++) {
                const x = xMin + (i / steps) * (xMax - xMin);
                const y = compiled(x);
                if (!Number.isFinite(y) || Math.abs(y) > (yMax - yMin) * 10 + Math.abs(yMax)) {
                  if (currentPath) segments.push(currentPath);
                  currentPath = '';
                  prevY = null;
                  continue;
                }
                const sx = toSvgX(x);
                const sy = toSvgY(y);
                if (prevY !== null && Math.abs(sy - prevY) > plotH * 0.9) {
                  if (currentPath) segments.push(currentPath);
                  currentPath = `M ${sx.toFixed(2)} ${sy.toFixed(2)}`;
                } else {
                  currentPath += currentPath
                    ? ` L ${sx.toFixed(2)} ${sy.toFixed(2)}`
                    : `M ${sx.toFixed(2)} ${sy.toFixed(2)}`;
                }
                prevY = sy;
              }
              if (currentPath) segments.push(currentPath);

              return (
                <g key={fn.id}>
                  {segments.map((d, idx) => (
                    <path
                      key={idx}
                      d={d}
                      fill="none"
                      stroke={fn.color}
                      strokeWidth={spec.lineWidth || 2.5}
                      strokeLinecap="round"
                    />
                  ))}
                </g>
              );
            })}
          </g>
        )}

        {/* Coordinate Points / Polygon */}
        {spec.kind === 'coordinate' && (
          <g clipPath={`url(#clip-${idSuffix})`}>
            {spec.connectPoints && spec.points.length >= 2 && (
              <path
                d={
                  spec.points
                    .map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${toSvgX(p.x)} ${toSvgY(p.y)}`)
                    .join(' ') + (spec.closePolygon ? ' Z' : '')
                }
                fill={spec.closePolygon ? 'rgba(167, 139, 250, 0.14)' : 'none'}
                stroke="#7C3AED"
                strokeWidth={spec.lineWidth || 2}
              />
            )}
            {spec.points.map((pt) => {
              const sx = toSvgX(pt.x);
              const sy = toSvgY(pt.y);
              return (
                <g key={pt.id}>
                  <circle cx={sx} cy={sy} r="5.5" fill={pt.color} stroke="#FFFFFF" strokeWidth="1.5" />
                  {spec.showValues && (
                    <text
                      x={sx + 8}
                      y={sy - 7}
                      fontSize="11"
                      fontWeight="600"
                      fill="#1E293B"
                      fontFamily="JetBrains Mono, monospace"
                    >
                      {pt.label ? `${pt.label} ` : ''}({pt.x}, {pt.y})
                    </text>
                  )}
                </g>
              );
            })}
          </g>
        )}

        {/* Axis Labels */}
        {spec.xLabel && (
          <text
            x={padLeft + plotW / 2}
            y={H - 12}
            textAnchor="middle"
            fontSize="12.5"
            fontWeight="500"
            fill="#475569"
          >
            {spec.xLabel}
          </text>
        )}
        {spec.yLabel && (
          <text
            x={18}
            y={padTop + plotH / 2}
            textAnchor="middle"
            fontSize="12.5"
            fontWeight="500"
            fill="#475569"
            transform={`rotate(-90, 18, ${padTop + plotH / 2})`}
          >
            {spec.yLabel}
          </text>
        )}

        {/* Legend */}
        {spec.showLegend && spec.kind === 'function' && (
          <g transform={`translate(${W - 120}, ${padTop + 12})`}>
            {spec.functions.map((fn, idx) => (
              <g key={fn.id} transform={`translate(0, ${idx * 22})`}>
                <line x1="0" y1="6" x2="18" y2="6" stroke={fn.color} strokeWidth="3" />
                <text x="24" y="10" fontSize="11.5" fill="#334155" fontFamily="JetBrains Mono, monospace">
                  {fn.label || fn.expr}
                </text>
              </g>
            ))}
          </g>
        )}
      </svg>
    );
  }

  // Horizontal Bar Chart
  if (spec.tool === 'chart' && spec.kind === 'horizontal-bar') {
    const allVals = spec.series.flatMap((s) => s.values);
    const maxVal = Math.max(10, ...allVals, 0);
    const xTicks = niceTicks(0, maxVal, 5);
    const xTop = xTicks[xTicks.length - 1] || maxVal;
    const catCount = Math.max(1, spec.categories.length);
    const rowH = plotH / catCount;
    const seriesCount = Math.max(1, spec.series.length);
    const barH = Math.min(24, (rowH * 0.72) / seriesCount);

    return (
      <svg viewBox={`0 0 ${W} ${H}`} className="h-full w-full block bg-white" xmlns="http://www.w3.org/2000/svg">
        <rect x="0" y="0" width={W} height={H} fill="#FFFFFF" />
        {spec.title && (
          <text x={W / 2} y={28} textAnchor="middle" fontSize="17" fontWeight="600" fill="#1E293B" fontFamily="Fraunces, Georgia, serif">
            {spec.title}
          </text>
        )}
        {spec.showGrid &&
          xTicks.map((t) => {
            const sx = padLeft + (t / xTop) * plotW;
            return <line key={t} x1={sx} y1={padTop} x2={sx} y2={padTop + plotH} stroke="#E2E8F0" strokeWidth="1" />;
          })}

        <line x1={padLeft} y1={padTop} x2={padLeft} y2={padTop + plotH} stroke="#64748B" strokeWidth="1.2" />
        <line x1={padLeft} y1={padTop + plotH} x2={padLeft + plotW} y2={padTop + plotH} stroke="#64748B" strokeWidth="1.2" />

        {xTicks.map((t) => (
          <text
            key={`xt-${t}`}
            x={padLeft + (t / xTop) * plotW}
            y={padTop + plotH + 18}
            textAnchor="middle"
            fontSize="10.5"
            fill="#64748B"
            fontFamily="JetBrains Mono, monospace"
          >
            {formatTick(t)}
          </text>
        ))}

        {spec.categories.map((cat, cIdx) => {
          const rowY = padTop + cIdx * rowH;
          const groupTop = rowY + (rowH - barH * seriesCount) / 2;
          return (
            <g key={cIdx}>
              <text
                x={padLeft - 8}
                y={rowY + rowH / 2 + 4}
                textAnchor="end"
                fontSize="11.5"
                fill="#334155"
              >
                {cat.slice(0, 10)}
              </text>
              {spec.series.map((s, sIdx) => {
                const v = Math.max(0, s.values[cIdx] ?? 0);
                const bw = (v / xTop) * plotW;
                const by = groupTop + sIdx * barH;
                return (
                  <g key={s.id}>
                    <rect x={padLeft} y={by} width={bw} height={Math.max(4, barH - 2)} rx="3" fill={s.color} />
                    {spec.showValues && (
                      <text x={padLeft + bw + 5} y={by + barH / 2 + 3} fontSize="10.5" fill="#475569" fontFamily="JetBrains Mono, monospace">
                        {formatTick(v)}
                      </text>
                    )}
                  </g>
                );
              })}
            </g>
          );
        })}

        {spec.showLegend && (
          <g transform={`translate(${W - 120}, ${padTop + 12})`}>
            {spec.series.map((s, idx) => (
              <g key={s.id} transform={`translate(0, ${idx * 22})`}>
                <rect x="0" y="0" width="12" height="12" rx="3" fill={s.color} />
                <text x="18" y="10" fontSize="11.5" fill="#334155">
                  {s.name.slice(0, 12)}
                </text>
              </g>
            ))}
          </g>
        )}
      </svg>
    );
  }

  // Numeric XY / Scatter Plot
  if (spec.tool === 'graph' && (spec.kind === 'xy' || spec.kind === 'scatter')) {
    const xNums = spec.categories.map((c, idx) => {
      const n = Number(c);
      return Number.isFinite(n) ? n : idx + 1;
    });
    const yNums = spec.series.flatMap((s) => s.values);
    const autoXMin = Math.min(...xNums, 0);
    const autoXMax = Math.max(...xNums, 10);
    const autoYMin = Math.min(...yNums, 0);
    const autoYMax = Math.max(...yNums, 10);

    const xMin = spec.autoScale ? autoXMin : spec.xMin;
    const xMax = spec.autoScale ? autoXMax : spec.xMax;
    const yMin = spec.autoScale ? autoYMin : spec.yMin;
    const yMax = spec.autoScale ? autoYMax : spec.yMax;

    const xTicks = niceTicks(xMin, xMax, 6);
    const yTicks = niceTicks(yMin, yMax, 5);
    const x0 = xTicks[0] ?? xMin;
    const x1 = xTicks[xTicks.length - 1] ?? xMax;
    const y0 = yTicks[0] ?? yMin;
    const y1 = yTicks[yTicks.length - 1] ?? yMax;

    const toSvgX = (x: number) => padLeft + ((x - x0) / Math.max(1e-6, x1 - x0)) * plotW;
    const toSvgY = (y: number) => padTop + plotH - ((y - y0) / Math.max(1e-6, y1 - y0)) * plotH;

    return (
      <svg viewBox={`0 0 ${W} ${H}`} className="h-full w-full block bg-white" xmlns="http://www.w3.org/2000/svg">
        <rect x="0" y="0" width={W} height={H} fill="#FFFFFF" />
        {spec.title && (
          <text x={W / 2} y={28} textAnchor="middle" fontSize="17" fontWeight="600" fill="#1E293B" fontFamily="Fraunces, Georgia, serif">
            {spec.title}
          </text>
        )}
        {spec.showGrid &&
          xTicks.map((t) => (
            <line key={`gx-${t}`} x1={toSvgX(t)} y1={padTop} x2={toSvgX(t)} y2={padTop + plotH} stroke="#E2E8F0" strokeWidth="1" />
          ))}
        {spec.showGrid &&
          yTicks.map((t) => (
            <line key={`gy-${t}`} x1={padLeft} y1={toSvgY(t)} x2={padLeft + plotW} y2={toSvgY(t)} stroke="#E2E8F0" strokeWidth="1" />
          ))}

        <line x1={padLeft} y1={padTop} x2={padLeft} y2={padTop + plotH} stroke="#475569" strokeWidth="1.5" />
        <line x1={padLeft} y1={padTop + plotH} x2={padLeft + plotW} y2={padTop + plotH} stroke="#475569" strokeWidth="1.5" />

        {xTicks.map((t) => (
          <text key={`tx-${t}`} x={toSvgX(t)} y={padTop + plotH + 18} textAnchor="middle" fontSize="10.5" fill="#64748B" fontFamily="JetBrains Mono, monospace">
            {formatTick(t)}
          </text>
        ))}
        {yTicks.map((t) => (
          <text key={`ty-${t}`} x={padLeft - 8} y={toSvgY(t) + 4} textAnchor="end" fontSize="10.5" fill="#64748B" fontFamily="JetBrains Mono, monospace">
            {formatTick(t)}
          </text>
        ))}

        {spec.series.map((s) => {
          const pts = xNums.map((xv, idx) => ({
            x: xv,
            y: s.values[idx] ?? 0,
            sx: toSvgX(xv),
            sy: toSvgY(s.values[idx] ?? 0),
          }));
          const pathD = pts.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.sx} ${p.sy}`).join(' ');
          return (
            <g key={s.id}>
              {spec.kind === 'xy' && (
                <path d={pathD} fill="none" stroke={s.color} strokeWidth={spec.lineWidth || 2.5} strokeLinecap="round" strokeLinejoin="round" />
              )}
              {pts.map((p, idx) => (
                <g key={idx}>
                  <circle cx={p.sx} cy={p.sy} r={spec.kind === 'scatter' ? 5.5 : 4.5} fill={s.color} stroke="#FFFFFF" strokeWidth="1.5" />
                  {spec.showValues && (
                    <text x={p.sx} y={p.sy - 9} textAnchor="middle" fontSize="10" fill="#334155" fontFamily="JetBrains Mono, monospace">
                      ({formatTick(p.x)}, {formatTick(p.y)})
                    </text>
                  )}
                </g>
              ))}
            </g>
          );
        })}

        {spec.xLabel && (
          <text x={padLeft + plotW / 2} y={H - 12} textAnchor="middle" fontSize="12.5" fontWeight="500" fill="#475569">
            {spec.xLabel}
          </text>
        )}
        {spec.yLabel && (
          <text x={18} y={padTop + plotH / 2} textAnchor="middle" fontSize="12.5" fontWeight="500" fill="#475569" transform={`rotate(-90, 18, ${padTop + plotH / 2})`}>
            {spec.yLabel}
          </text>
        )}

        {spec.showLegend && (
          <g transform={`translate(${W - 120}, ${padTop + 12})`}>
            {spec.series.map((s, idx) => (
              <g key={s.id} transform={`translate(0, ${idx * 22})`}>
                <circle cx="6" cy="6" r="5" fill={s.color} />
                <text x="18" y="10" fontSize="11.5" fill="#334155">
                  {s.name.slice(0, 12)}
                </text>
              </g>
            ))}
          </g>
        )}
      </svg>
    );
  }

  // Standard Categorical Charts: Vertical Bar, Stacked Bar, Comparison, Histogram, Frequency, Line, Area
  const isStacked = spec.tool === 'chart' && spec.kind === 'stacked-bar';
  const isHistogram = spec.tool === 'graph' && spec.kind === 'histogram';
  const isFrequency = spec.tool === 'graph' && spec.kind === 'frequency';
  const isArea = spec.tool === 'chart' && spec.kind === 'area';
  const isLine = spec.kind === 'line' || isArea;

  const catCount = Math.max(1, spec.categories.length);
  let yMinVal = 0;
  let yMaxVal = 10;

  if (isStacked) {
    const totals = spec.categories.map((_, cIdx) =>
      spec.series.reduce((sum, s) => sum + Math.max(0, s.values[cIdx] ?? 0), 0)
    );
    yMaxVal = Math.max(10, ...totals);
  } else {
    const allVals = spec.series.flatMap((s) => s.values);
    yMinVal = Math.min(0, ...allVals);
    yMaxVal = Math.max(10, ...allVals);
  }

  if (spec.tool === 'graph' && !spec.autoScale) {
    yMinVal = spec.yMin;
    yMaxVal = spec.yMax;
  }

  const yTicks = niceTicks(yMinVal, yMaxVal, 5);
  const y0 = yTicks[0] ?? yMinVal;
  const y1 = yTicks[yTicks.length - 1] ?? yMaxVal;
  const toSvgY = (v: number) => padTop + plotH - ((v - y0) / Math.max(1e-6, y1 - y0)) * plotH;
  const baseZeroY = toSvgY(Math.max(y0, Math.min(y1, 0)));

  const stepW = plotW / catCount;
  const lineWidth = spec.tool === 'graph' ? spec.lineWidth || 2.5 : 2.5;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-full w-full block bg-white" xmlns="http://www.w3.org/2000/svg">
      <rect x="0" y="0" width={W} height={H} fill="#FFFFFF" />
      {spec.title && (
        <text x={W / 2} y={28} textAnchor="middle" fontSize="17" fontWeight="600" fill="#1E293B" fontFamily="Fraunces, Georgia, serif">
          {spec.title}
        </text>
      )}

      {spec.showGrid &&
        yTicks.map((t) => (
          <line key={`gy-${t}`} x1={padLeft} y1={toSvgY(t)} x2={padLeft + plotW} y2={toSvgY(t)} stroke="#E2E8F0" strokeWidth="1" />
        ))}

      <line x1={padLeft} y1={padTop} x2={padLeft} y2={padTop + plotH} stroke="#475569" strokeWidth="1.4" />
      <line x1={padLeft} y1={padTop + plotH} x2={padLeft + plotW} y2={padTop + plotH} stroke="#475569" strokeWidth="1.4" />

      {yTicks.map((t) => (
        <text key={`ty-${t}`} x={padLeft - 8} y={toSvgY(t) + 4} textAnchor="end" fontSize="10.5" fill="#64748B" fontFamily="JetBrains Mono, monospace">
          {formatTick(t)}
        </text>
      ))}

      {spec.categories.map((cat, idx) => (
        <text
          key={idx}
          x={padLeft + stepW * (idx + 0.5)}
          y={padTop + plotH + 18}
          textAnchor="middle"
          fontSize="11"
          fill="#334155"
        >
          {cat.slice(0, 10)}
        </text>
      ))}

      {/* Bars for Bar / Histogram / Frequency / Comparison / Stacked */}
      {!isLine && (
        <g>
          {isStacked
            ? spec.categories.map((_, cIdx) => {
                let running = 0;
                const bw = Math.min(48, stepW * 0.62);
                const bx = padLeft + stepW * (cIdx + 0.5) - bw / 2;
                return (
                  <g key={cIdx}>
                    {spec.series.map((s) => {
                      const val = Math.max(0, s.values[cIdx] ?? 0);
                      const yTop = toSvgY(running + val);
                      const yBot = toSvgY(running);
                      running += val;
                      return (
                        <rect
                          key={s.id}
                          x={bx}
                          y={yTop}
                          width={bw}
                          height={Math.max(1, yBot - yTop)}
                          fill={s.color}
                          stroke="#FFFFFF"
                          strokeWidth="1"
                        />
                      );
                    })}
                    {spec.showValues && (
                      <text
                        x={bx + bw / 2}
                        y={toSvgY(running) - 6}
                        textAnchor="middle"
                        fontSize="10.5"
                        fill="#334155"
                        fontFamily="JetBrains Mono, monospace"
                      >
                        {formatTick(running)}
                      </text>
                    )}
                  </g>
                );
              })
            : spec.categories.map((_, cIdx) => {
                const sCount = Math.max(1, spec.series.length);
                const gapRatio = isHistogram || isFrequency ? 0.94 : 0.68;
                const groupW = stepW * gapRatio;
                const bw = groupW / sCount;
                const groupLeft = padLeft + stepW * (cIdx + 0.5) - groupW / 2;
                return (
                  <g key={cIdx}>
                    {spec.series.map((s, sIdx) => {
                      const val = s.values[cIdx] ?? 0;
                      const sy = toSvgY(val);
                      const rectY = val >= 0 ? sy : baseZeroY;
                      const rectH = Math.max(1, Math.abs(baseZeroY - sy));
                      const bx = groupLeft + sIdx * bw;
                      return (
                        <g key={s.id}>
                          <rect
                            x={bx}
                            y={rectY}
                            width={Math.max(4, bw - (isHistogram ? 1 : 3))}
                            height={rectH}
                            rx={isHistogram ? 0 : 3}
                            fill={s.color}
                            fillOpacity={isFrequency ? 0.55 : 0.92}
                            stroke={isHistogram || isFrequency ? '#FFFFFF' : 'none'}
                            strokeWidth="1"
                          />
                          {spec.showValues && (
                            <text
                              x={bx + bw / 2 - 1}
                              y={val >= 0 ? rectY - 5 : rectY + rectH + 12}
                              textAnchor="middle"
                              fontSize="10"
                              fill="#334155"
                              fontFamily="JetBrains Mono, monospace"
                            >
                              {formatTick(val)}
                            </text>
                          )}
                        </g>
                      );
                    })}
                  </g>
                );
              })}
        </g>
      )}

      {/* Frequency polygon overlay */}
      {isFrequency && spec.series[0] && (
        <g>
          <path
            d={spec.categories
              .map((_, idx) => {
                const sx = padLeft + stepW * (idx + 0.5);
                const sy = toSvgY(spec.series[0].values[idx] ?? 0);
                return `${idx === 0 ? 'M' : 'L'} ${sx} ${sy}`;
              })
              .join(' ')}
            fill="none"
            stroke="#7C3AED"
            strokeWidth={lineWidth}
          />
          {spec.categories.map((_, idx) => (
            <circle
              key={idx}
              cx={padLeft + stepW * (idx + 0.5)}
              cy={toSvgY(spec.series[0].values[idx] ?? 0)}
              r="4"
              fill="#7C3AED"
              stroke="#FFFFFF"
              strokeWidth="1.5"
            />
          ))}
        </g>
      )}

      {/* Line & Area Charts */}
      {isLine && (
        <g>
          {spec.series.map((s) => {
            const pts = spec.categories.map((_, idx) => ({
              sx: padLeft + stepW * (idx + 0.5),
              sy: toSvgY(s.values[idx] ?? 0),
              val: s.values[idx] ?? 0,
            }));
            const lineD = pts.map((p, idx) => `${idx === 0 ? 'M' : 'L'} ${p.sx} ${p.sy}`).join(' ');
            const areaD =
              pts.length > 0
                ? `${lineD} L ${pts[pts.length - 1].sx} ${baseZeroY} L ${pts[0].sx} ${baseZeroY} Z`
                : '';

            return (
              <g key={s.id}>
                {isArea && areaD && <path d={areaD} fill={s.color} fillOpacity="0.22" />}
                <path
                  d={lineD}
                  fill="none"
                  stroke={s.color}
                  strokeWidth={lineWidth}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                {pts.map((p, idx) => (
                  <g key={idx}>
                    <circle cx={p.sx} cy={p.sy} r="4.5" fill={s.color} stroke="#FFFFFF" strokeWidth="1.5" />
                    {spec.showValues && (
                      <text x={p.sx} y={p.sy - 9} textAnchor="middle" fontSize="10.5" fill="#334155" fontFamily="JetBrains Mono, monospace">
                        {formatTick(p.val)}
                      </text>
                    )}
                  </g>
                ))}
              </g>
            );
          })}
        </g>
      )}

      {/* Axis Labels */}
      {spec.xLabel && (
        <text x={padLeft + plotW / 2} y={H - 12} textAnchor="middle" fontSize="12.5" fontWeight="500" fill="#475569">
          {spec.xLabel}
        </text>
      )}
      {spec.yLabel && (
        <text
          x={18}
          y={padTop + plotH / 2}
          textAnchor="middle"
          fontSize="12.5"
          fontWeight="500"
          fill="#475569"
          transform={`rotate(-90, 18, ${padTop + plotH / 2})`}
        >
          {spec.yLabel}
        </text>
      )}

      {spec.showLegend && (
        <g transform={`translate(${W - 120}, ${padTop + 12})`}>
          {spec.series.map((s, idx) => (
            <g key={s.id} transform={`translate(0, ${idx * 22})`}>
              <rect x="0" y="0" width="12" height="12" rx="3" fill={s.color} />
              <text x="18" y="10" fontSize="11.5" fill="#334155">
                {s.name.slice(0, 12)}
              </text>
            </g>
          ))}
        </g>
      )}
    </svg>
  );
};
