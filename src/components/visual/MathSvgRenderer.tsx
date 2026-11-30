import React from 'react';
import { MathSpec } from '../../types/visual';
import { compileMathExpression } from '../../utils/mathParser';

interface MathSvgRendererProps {
  spec: MathSpec;
  idSuffix?: string;
}

const W = 680;
const H = 420;

export const MathSvgRenderer: React.FC<MathSvgRendererProps> = ({
  spec,
  idSuffix = 'math',
}) => {
  if (spec.mode === 'cartesian') {
    const padL = 56;
    const padR = 32;
    const padT = spec.title ? 48 : 24;
    const padB = 42;
    const plotW = W - padL - padR;
    const plotH = H - padT - padB;
    const xMin = spec.xMin < spec.xMax ? spec.xMin : -6;
    const xMax = spec.xMin < spec.xMax ? spec.xMax : 6;
    const yMin = spec.yMin < spec.yMax ? spec.yMin : -6;
    const yMax = spec.yMin < spec.yMax ? spec.yMax : 6;

    const toX = (x: number) => padL + ((x - xMin) / (xMax - xMin)) * plotW;
    const toY = (y: number) => padT + plotH - ((y - yMin) / (yMax - yMin)) * plotH;
    const zeroX = toX(0);
    const zeroY = toY(0);

    const xTicks: number[] = [];
    const xStep = Math.max(1, Math.round((xMax - xMin) / 10));
    for (let x = Math.ceil(xMin); x <= Math.floor(xMax); x += xStep) xTicks.push(x);

    const yTicks: number[] = [];
    const yStep = Math.max(1, Math.round((yMax - yMin) / 8));
    for (let y = Math.ceil(yMin); y <= Math.floor(yMax); y += yStep) yTicks.push(y);

    return (
      <svg viewBox={`0 0 ${W} ${H}`} className="h-full w-full block bg-white" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <clipPath id={`mclip-${idSuffix}`}>
            <rect x={padL} y={padT} width={plotW} height={plotH} />
          </clipPath>
        </defs>
        <rect x="0" y="0" width={W} height={H} fill="#FFFFFF" />
        {spec.title && (
          <text x={W / 2} y={28} textAnchor="middle" fontSize="17" fontWeight="600" fill="#1E293B" fontFamily="Fraunces, Georgia, serif">
            {spec.title}
          </text>
        )}

        {spec.showGrid &&
          xTicks.map((x) => (
            <line key={`gx-${x}`} x1={toX(x)} y1={padT} x2={toX(x)} y2={padT + plotH} stroke="#E2E8F0" strokeWidth="1" />
          ))}
        {spec.showGrid &&
          yTicks.map((y) => (
            <line key={`gy-${y}`} x1={padL} y1={toY(y)} x2={padL + plotW} y2={toY(y)} stroke="#E2E8F0" strokeWidth="1" />
          ))}

        {zeroY >= padT && zeroY <= padT + plotH && (
          <line x1={padL} y1={zeroY} x2={padL + plotW} y2={zeroY} stroke="#334155" strokeWidth="1.6" />
        )}
        {zeroX >= padL && zeroX <= padL + plotW && (
          <line x1={zeroX} y1={padT} x2={zeroX} y2={padT + plotH} stroke="#334155" strokeWidth="1.6" />
        )}

        {xTicks.map((x) => (
          <text key={`tx-${x}`} x={toX(x)} y={padT + plotH + 18} textAnchor="middle" fontSize="10.5" fill="#64748B" fontFamily="JetBrains Mono, monospace">
            {x}
          </text>
        ))}
        {yTicks.map((y) => (
          <text key={`ty-${y}`} x={padL - 8} y={toY(y) + 4} textAnchor="end" fontSize="10.5" fill="#64748B" fontFamily="JetBrains Mono, monospace">
            {y}
          </text>
        ))}

        <rect x={padL} y={padT} width={plotW} height={plotH} fill="none" stroke="#CBD5E1" strokeWidth="1" />

        <g clipPath={`url(#mclip-${idSuffix})`}>
          {spec.functions.map((fn) => {
            const compiled = compileMathExpression(fn.expr);
            if (!compiled) return null;
            const steps = 180;
            let d = '';
            let prevY: number | null = null;
            const segs: string[] = [];
            for (let i = 0; i <= steps; i++) {
              const x = xMin + (i / steps) * (xMax - xMin);
              const y = compiled(x);
              if (!Number.isFinite(y) || Math.abs(y) > (yMax - yMin) * 8 + Math.abs(yMax)) {
                if (d) segs.push(d);
                d = '';
                prevY = null;
                continue;
              }
              const sx = toX(x);
              const sy = toY(y);
              if (prevY !== null && Math.abs(sy - prevY) > plotH * 0.9) {
                if (d) segs.push(d);
                d = `M ${sx.toFixed(2)} ${sy.toFixed(2)}`;
              } else {
                d += d ? ` L ${sx.toFixed(2)} ${sy.toFixed(2)}` : `M ${sx.toFixed(2)} ${sy.toFixed(2)}`;
              }
              prevY = sy;
            }
            if (d) segs.push(d);
            return segs.map((s, idx) => (
              <path key={`${fn.id}-${idx}`} d={s} fill="none" stroke={fn.color} strokeWidth="2.5" strokeLinecap="round" />
            ));
          })}

          {spec.points.map((pt) => (
            <g key={pt.id}>
              <circle cx={toX(pt.x)} cy={toY(pt.y)} r="5" fill={pt.color} stroke="#FFFFFF" strokeWidth="1.5" />
              <text x={toX(pt.x) + 7} y={toY(pt.y) - 6} fontSize="11" fontWeight="600" fill="#1E293B" fontFamily="JetBrains Mono, monospace">
                {pt.label || `(${pt.x}, ${pt.y})`}
              </text>
            </g>
          ))}
        </g>
      </svg>
    );
  }

  if (spec.mode === 'number-line') {
    const min = spec.nlMin < spec.nlMax ? spec.nlMin : -5;
    const max = spec.nlMin < spec.nlMax ? spec.nlMax : 5;
    const step = spec.nlStep > 0 ? spec.nlStep : 1;
    const padL = 54;
    const padR = 54;
    const lineW = W - padL - padR;
    const cy = H * 0.56;
    const toX = (v: number) => padL + ((v - min) / (max - min)) * lineW;

    const ticks: number[] = [];
    for (let v = min; v <= max + 1e-6; v += step) {
      ticks.push(Number(v.toFixed(4)));
      if (ticks.length > 26) break;
    }

    return (
      <svg viewBox={`0 0 ${W} ${H}`} className="h-full w-full block bg-white" xmlns="http://www.w3.org/2000/svg">
        <rect x="0" y="0" width={W} height={H} fill="#FFFFFF" />
        {spec.title && (
          <text x={W / 2} y={38} textAnchor="middle" fontSize="18" fontWeight="600" fill="#1E293B" fontFamily="Fraunces, Georgia, serif">
            {spec.title}
          </text>
        )}

        {/* Base line with arrows */}
        <line x1={padL - 22} y1={cy} x2={padL + lineW + 22} y2={cy} stroke="#334155" strokeWidth="2.2" />
        <polygon points={`${padL - 28},${cy} ${padL - 18},${cy - 5} ${padL - 18},${cy + 5}`} fill="#334155" />
        <polygon points={`${padL + lineW + 28},${cy} ${padL + lineW + 18},${cy - 5} ${padL + lineW + 18},${cy + 5}`} fill="#334155" />

        {/* Intervals */}
        {spec.nlIntervals.map((iv, idx) => {
          const sx1 = toX(Math.max(min, iv.start));
          const sx2 = toX(Math.min(max, iv.end));
          const iy = cy - 26 - idx * 24;
          return (
            <g key={iv.id}>
              <line x1={sx1} y1={iy} x2={sx2} y2={iy} stroke={iv.color} strokeWidth="5" strokeLinecap="round" />
              <circle cx={sx1} cy={iy} r="6" fill={iv.startOpen ? '#FFFFFF' : iv.color} stroke={iv.color} strokeWidth="2.2" />
              <circle cx={sx2} cy={iy} r="6" fill={iv.endOpen ? '#FFFFFF' : iv.color} stroke={iv.color} strokeWidth="2.2" />
              {iv.label && (
                <text x={(sx1 + sx2) / 2} y={iy - 10} textAnchor="middle" fontSize="12" fontWeight="600" fill={iv.color} fontFamily="JetBrains Mono, monospace">
                  {iv.label}
                </text>
              )}
            </g>
          );
        })}

        {/* Ticks */}
        {ticks.map((v) => {
          const sx = toX(v);
          const isZero = Math.abs(v) < 1e-6;
          return (
            <g key={v}>
              <line x1={sx} y1={cy - (isZero ? 11 : 7)} x2={sx} y2={cy + (isZero ? 11 : 7)} stroke="#334155" strokeWidth={isZero ? 2.2 : 1.4} />
              <text x={sx} y={cy + 28} textAnchor="middle" fontSize="12" fontWeight={isZero ? '700' : '500'} fill="#334155" fontFamily="JetBrains Mono, monospace">
                {v}
              </text>
            </g>
          );
        })}

        {/* Markers */}
        {spec.nlMarkers.map((m) => {
          const sx = toX(m.value);
          return (
            <g key={m.id}>
              <circle cx={sx} cy={cy} r="7" fill={m.filled ? m.color : '#FFFFFF'} stroke={m.color} strokeWidth="2.5" />
              {m.label && (
                <text x={sx} y={cy - 14} textAnchor="middle" fontSize="12" fontWeight="600" fill="#1E293B">
                  {m.label}
                </text>
              )}
            </g>
          );
        })}
      </svg>
    );
  }

  if (spec.mode === 'geometry') {
    return (
      <svg viewBox={`0 0 ${W} ${H}`} className="h-full w-full block bg-white" xmlns="http://www.w3.org/2000/svg">
        <rect x="0" y="0" width={W} height={H} fill="#FFFFFF" />
        {/* Light geometric grid */}
        <defs>
          <pattern id={`geogrid-${idSuffix}`} width="24" height="24" patternUnits="userSpaceOnUse">
            <path d="M 24 0 L 0 0 0 24" fill="none" stroke="#F1F5F9" strokeWidth="1" />
          </pattern>
        </defs>
        <rect x="0" y="0" width={W} height={H} fill={`url(#geogrid-${idSuffix})`} />

        {spec.title && (
          <text x={W / 2} y={34} textAnchor="middle" fontSize="17" fontWeight="600" fill="#1E293B" fontFamily="Fraunces, Georgia, serif">
            {spec.title}
          </text>
        )}

        {spec.geoShapes.map((sh) => {
          const s = sh.size || 100;
          if (sh.kind === 'circle') {
            const r = s / 2;
            return (
              <g key={sh.id} transform={`translate(${sh.x}, ${sh.y})`}>
                <circle cx={r} cy={r} r={r} fill={sh.fill} stroke={sh.stroke} strokeWidth="2.2" />
                <line x1={r} y1={r} x2={s} y2={r} stroke={sh.stroke} strokeWidth="1.5" strokeDasharray="4 3" />
                <circle cx={r} cy={r} r="3" fill={sh.stroke} />
                <text x={r} y={s + 20} textAnchor="middle" fontSize="12" fontWeight="600" fill="#1E293B">
                  {sh.label}
                </text>
              </g>
            );
          }
          if (sh.kind === 'rectangle') {
            const h = sh.height || s * 0.68;
            return (
              <g key={sh.id} transform={`translate(${sh.x}, ${sh.y})`}>
                <rect x="0" y="0" width={s} height={h} fill={sh.fill} stroke={sh.stroke} strokeWidth="2.2" />
                <text x={s / 2} y={h + 20} textAnchor="middle" fontSize="12" fontWeight="600" fill="#1E293B">
                  {sh.label}
                </text>
              </g>
            );
          }
          if (sh.kind === 'angle') {
            const deg = Math.max(10, Math.min(175, sh.angleDeg || 45));
            const rad = (deg * Math.PI) / 180;
            const len = s;
            const ax = len * Math.cos(-rad);
            const ay = len * Math.sin(-rad);
            const arcR = Math.min(36, len * 0.4);
            const arcX = arcR * Math.cos(-rad);
            const arcY = arcR * Math.sin(-rad);
            return (
              <g key={sh.id} transform={`translate(${sh.x}, ${sh.y + len * 0.7})`}>
                <line x1="0" y1="0" x2={len} y2="0" stroke={sh.stroke} strokeWidth="2.4" strokeLinecap="round" />
                <line x1="0" y1="0" x2={ax} y2={ay} stroke={sh.stroke} strokeWidth="2.4" strokeLinecap="round" />
                <path d={`M ${arcR} 0 A ${arcR} ${arcR} 0 0 0 ${arcX} ${arcY}`} fill="none" stroke="#DB2777" strokeWidth="2" />
                <text x={arcR + 12} y={-8} fontSize="12" fontWeight="600" fill="#9D174D" fontFamily="JetBrains Mono, monospace">
                  {deg}° {sh.label}
                </text>
              </g>
            );
          }
          if (sh.kind === 'polygon') {
            const r = s / 2;
            const pts = Array.from({ length: 6 })
              .map((_, i) => {
                const a = (i * Math.PI) / 3 - Math.PI / 2;
                return `${r + r * Math.cos(a)},${r + r * Math.sin(a)}`;
              })
              .join(' ');
            return (
              <g key={sh.id} transform={`translate(${sh.x}, ${sh.y})`}>
                <polygon points={pts} fill={sh.fill} stroke={sh.stroke} strokeWidth="2.2" />
                <text x={r} y={s + 20} textAnchor="middle" fontSize="12" fontWeight="600" fill="#1E293B">
                  {sh.label}
                </text>
              </g>
            );
          }
          // Default triangle
          const h = sh.height || s * 0.85;
          return (
            <g key={sh.id} transform={`translate(${sh.x}, ${sh.y})`}>
              <polygon points={`${s / 2},0 ${s},${h} 0,${h}`} fill={sh.fill} stroke={sh.stroke} strokeWidth="2.2" strokeLinejoin="round" />
              <text x={s / 2} y={h + 20} textAnchor="middle" fontSize="12" fontWeight="600" fill="#1E293B">
                {sh.label}
              </text>
            </g>
          );
        })}
      </svg>
    );
  }

  // Matrix Representation
  const rows = Math.max(1, Math.min(5, spec.matrixRows || 3));
  const cols = Math.max(1, Math.min(5, spec.matrixCols || 3));
  const cellW = 58;
  const cellH = 44;
  const matW = cols * cellW + 24;
  const matH = rows * cellH + 18;
  const startX = (W - matW) / 2 + (spec.matrixLabel ? 26 : 0);
  const startY = (H - matH) / 2 + 12;

  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="h-full w-full block bg-white" xmlns="http://www.w3.org/2000/svg">
      <rect x="0" y="0" width={W} height={H} fill="#FFFFFF" />
      {spec.title && (
        <text x={W / 2} y={38} textAnchor="middle" fontSize="17" fontWeight="600" fill="#1E293B" fontFamily="Fraunces, Georgia, serif">
          {spec.title}
        </text>
      )}

      {spec.matrixLabel && (
        <text
          x={startX - 20}
          y={startY + matH / 2 + 6}
          textAnchor="end"
          fontSize="22"
          fontWeight="600"
          fill="#1E293B"
          fontFamily="Lora, Georgia, serif"
        >
          {spec.matrixLabel}
        </text>
      )}

      {/* Left Bracket */}
      {spec.matrixBrackets === 'square' && (
        <path
          d={`M ${startX + 12} ${startY} H ${startX} V ${startY + matH} H ${startX + 12}`}
          fill="none"
          stroke="#1E293B"
          strokeWidth="2.6"
        />
      )}
      {spec.matrixBrackets === 'paren' && (
        <path
          d={`M ${startX + 14} ${startY} Q ${startX - 4} ${startY + matH / 2} ${startX + 14} ${startY + matH}`}
          fill="none"
          stroke="#1E293B"
          strokeWidth="2.6"
        />
      )}
      {spec.matrixBrackets === 'bars' && (
        <line x1={startX + 4} y1={startY} x2={startX + 4} y2={startY + matH} stroke="#1E293B" strokeWidth="2.6" />
      )}

      {/* Right Bracket */}
      {spec.matrixBrackets === 'square' && (
        <path
          d={`M ${startX + matW - 12} ${startY} H ${startX + matW} V ${startY + matH} H ${startX + matW - 12}`}
          fill="none"
          stroke="#1E293B"
          strokeWidth="2.6"
        />
      )}
      {spec.matrixBrackets === 'paren' && (
        <path
          d={`M ${startX + matW - 14} ${startY} Q ${startX + matW + 4} ${startY + matH / 2} ${startX + matW - 14} ${startY + matH}`}
          fill="none"
          stroke="#1E293B"
          strokeWidth="2.6"
        />
      )}
      {spec.matrixBrackets === 'bars' && (
        <line x1={startX + matW - 4} y1={startY} x2={startX + matW - 4} y2={startY + matH} stroke="#1E293B" strokeWidth="2.6" />
      )}

      {/* Cells */}
      {Array.from({ length: rows }).map((_, r) =>
        Array.from({ length: cols }).map((__, c) => {
          const val = spec.matrixValues?.[r]?.[c] ?? '0';
          const cx = startX + 12 + c * cellW + cellW / 2;
          const cy = startY + 9 + r * cellH + cellH / 2 + 6;
          return (
            <text
              key={`${r}-${c}`}
              x={cx}
              y={cy}
              textAnchor="middle"
              fontSize="18"
              fontWeight="500"
              fill="#1E293B"
              fontFamily="JetBrains Mono, monospace"
            >
              {val}
            </text>
          );
        })
      )}
    </svg>
  );
};
