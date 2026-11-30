import React from 'react';
import { DiagramEdge, DiagramNode, DiagramSpec } from '../../types/visual';

interface DiagramSvgRendererProps {
  spec: DiagramSpec;
  idSuffix?: string;
  selectedIds?: string[];
  selectedEdgeId?: string | null;
  interactive?: boolean;
  onNodePointerDown?: (e: React.PointerEvent, node: DiagramNode) => void;
  onResizePointerDown?: (e: React.PointerEvent, node: DiagramNode) => void;
  onEdgeClick?: (e: React.MouseEvent, edge: DiagramEdge) => void;
}

function getBoundaryPoint(node: DiagramNode, targetX: number, targetY: number) {
  const cx = node.x + node.width / 2;
  const cy = node.y + node.height / 2;
  const dx = targetX - cx;
  const dy = targetY - cy;
  if (dx === 0 && dy === 0) return { x: cx, y: cy };

  if (node.shape === 'circle' || node.shape === 'venn') {
    const rx = node.width / 2;
    const ry = node.height / 2;
    const angle = Math.atan2(dy, dx);
    return { x: cx + rx * Math.cos(angle), y: cy + ry * Math.sin(angle) };
  }

  const hw = node.width / 2;
  const hh = node.height / 2;
  const scaleX = Math.abs(dx) > 0.001 ? hw / Math.abs(dx) : Infinity;
  const scaleY = Math.abs(dy) > 0.001 ? hh / Math.abs(dy) : Infinity;
  const t = Math.min(scaleX, scaleY);
  return { x: cx + dx * t, y: cy + dy * t };
}

function renderShapeMarkup(node: DiagramNode) {
  const { width: w, height: h, fill, stroke, strokeWidth, dashed } = node;
  const dash = dashed ? '5 4' : undefined;

  switch (node.shape) {
    case 'round-rect':
      return (
        <rect x="0" y="0" width={w} height={h} rx="12" fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeDasharray={dash} />
      );
    case 'pill':
      return (
        <rect x="0" y="0" width={w} height={h} rx={Math.min(w, h) / 2} fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeDasharray={dash} />
      );
    case 'circle':
      return (
        <ellipse cx={w / 2} cy={h / 2} rx={w / 2} ry={h / 2} fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeDasharray={dash} />
      );
    case 'venn':
      return (
        <ellipse cx={w / 2} cy={h / 2} rx={w / 2} ry={h / 2} fill={fill} fillOpacity="0.48" stroke={stroke} strokeWidth={strokeWidth} strokeDasharray={dash} />
      );
    case 'diamond':
      return (
        <polygon
          points={`${w / 2},0 ${w},${h / 2} ${w / 2},${h} 0,${h / 2}`}
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeDasharray={dash}
          strokeLinejoin="round"
        />
      );
    case 'parallelogram': {
      const skew = Math.min(20, w * 0.16);
      return (
        <polygon
          points={`${skew},0 ${w},0 ${w - skew},${h} 0,${h}`}
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeDasharray={dash}
          strokeLinejoin="round"
        />
      );
    }
    case 'triangle':
      return (
        <polygon
          points={`${w / 2},0 ${w},${h} 0,${h}`}
          fill={fill}
          stroke={stroke}
          strokeWidth={strokeWidth}
          strokeDasharray={dash}
          strokeLinejoin="round"
        />
      );
    case 'cylinder': {
      const ry = Math.min(14, h * 0.2);
      return (
        <g>
          <path
            d={`M 0 ${ry} V ${h - ry} A ${w / 2} ${ry} 0 0 0 ${w} ${h - ry} V ${ry} Z`}
            fill={fill}
            stroke={stroke}
            strokeWidth={strokeWidth}
          />
          <ellipse cx={w / 2} cy={ry} rx={w / 2} ry={ry} fill={fill} stroke={stroke} strokeWidth={strokeWidth} />
        </g>
      );
    }
    case 'text':
      return null;

    // Logic Gates
    case 'gate-and':
      return (
        <g>
          <path
            d={`M ${w * 0.2} ${h * 0.1} H ${w * 0.52} A ${w * 0.34} ${h * 0.4} 0 0 1 ${w * 0.52} ${h * 0.9} H ${w * 0.2} Z`}
            fill={fill}
            stroke={stroke}
            strokeWidth={strokeWidth}
          />
          <line x1="0" y1={h * 0.3} x2={w * 0.2} y2={h * 0.3} stroke={stroke} strokeWidth={strokeWidth} />
          <line x1="0" y1={h * 0.7} x2={w * 0.2} y2={h * 0.7} stroke={stroke} strokeWidth={strokeWidth} />
          <line x1={w * 0.86} y1={h * 0.5} x2={w} y2={h * 0.5} stroke={stroke} strokeWidth={strokeWidth} />
        </g>
      );
    case 'gate-nand':
      return (
        <g>
          <path
            d={`M ${w * 0.18} ${h * 0.1} H ${w * 0.48} A ${w * 0.32} ${h * 0.4} 0 0 1 ${w * 0.48} ${h * 0.9} H ${w * 0.18} Z`}
            fill={fill}
            stroke={stroke}
            strokeWidth={strokeWidth}
          />
          <circle cx={w * 0.85} cy={h * 0.5} r="5" fill="#FFFFFF" stroke={stroke} strokeWidth={strokeWidth} />
          <line x1="0" y1={h * 0.3} x2={w * 0.18} y2={h * 0.3} stroke={stroke} strokeWidth={strokeWidth} />
          <line x1="0" y1={h * 0.7} x2={w * 0.18} y2={h * 0.7} stroke={stroke} strokeWidth={strokeWidth} />
          <line x1={w * 0.91} y1={h * 0.5} x2={w} y2={h * 0.5} stroke={stroke} strokeWidth={strokeWidth} />
        </g>
      );
    case 'gate-or':
      return (
        <g>
          <path
            d={`M ${w * 0.18} ${h * 0.1} Q ${w * 0.35} ${h * 0.5} ${w * 0.18} ${h * 0.9} Q ${w * 0.65} ${h * 0.9} ${w * 0.84} ${h * 0.5} Q ${w * 0.65} ${h * 0.1} ${w * 0.18} ${h * 0.1} Z`}
            fill={fill}
            stroke={stroke}
            strokeWidth={strokeWidth}
          />
          <line x1="0" y1={h * 0.3} x2={w * 0.24} y2={h * 0.3} stroke={stroke} strokeWidth={strokeWidth} />
          <line x1="0" y1={h * 0.7} x2={w * 0.24} y2={h * 0.7} stroke={stroke} strokeWidth={strokeWidth} />
          <line x1={w * 0.84} y1={h * 0.5} x2={w} y2={h * 0.5} stroke={stroke} strokeWidth={strokeWidth} />
        </g>
      );
    case 'gate-xor':
      return (
        <g>
          <path
            d={`M ${w * 0.1} ${h * 0.1} Q ${w * 0.27} ${h * 0.5} ${w * 0.1} ${h * 0.9}`}
            fill="none"
            stroke={stroke}
            strokeWidth={strokeWidth}
          />
          <path
            d={`M ${w * 0.22} ${h * 0.1} Q ${w * 0.39} ${h * 0.5} ${w * 0.22} ${h * 0.9} Q ${w * 0.68} ${h * 0.9} ${w * 0.86} ${h * 0.5} Q ${w * 0.68} ${h * 0.1} ${w * 0.22} ${h * 0.1} Z`}
            fill={fill}
            stroke={stroke}
            strokeWidth={strokeWidth}
          />
          <line x1="0" y1={h * 0.3} x2={w * 0.18} y2={h * 0.3} stroke={stroke} strokeWidth={strokeWidth} />
          <line x1="0" y1={h * 0.7} x2={w * 0.18} y2={h * 0.7} stroke={stroke} strokeWidth={strokeWidth} />
          <line x1={w * 0.86} y1={h * 0.5} x2={w} y2={h * 0.5} stroke={stroke} strokeWidth={strokeWidth} />
        </g>
      );
    case 'gate-not':
      return (
        <g>
          <polygon
            points={`${w * 0.18},${h * 0.14} ${w * 0.74},${h * 0.5} ${w * 0.18},${h * 0.86}`}
            fill={fill}
            stroke={stroke}
            strokeWidth={strokeWidth}
            strokeLinejoin="round"
          />
          <circle cx={w * 0.8} cy={h * 0.5} r="5" fill="#FFFFFF" stroke={stroke} strokeWidth={strokeWidth} />
          <line x1="0" y1={h * 0.5} x2={w * 0.18} y2={h * 0.5} stroke={stroke} strokeWidth={strokeWidth} />
          <line x1={w * 0.86} y1={h * 0.5} x2={w} y2={h * 0.5} stroke={stroke} strokeWidth={strokeWidth} />
        </g>
      );

    // Electrical Components
    case 'elec-resistor':
      return (
        <g>
          <rect x="0" y="0" width={w} height={h} fill="transparent" />
          <path
            d={`M 0 ${h / 2} H ${w * 0.2} L ${w * 0.27} ${h * 0.25} L ${w * 0.37} ${h * 0.75} L ${w * 0.47} ${h * 0.25} L ${w * 0.57} ${h * 0.75} L ${w * 0.67} ${h * 0.25} L ${w * 0.77} ${h * 0.75} L ${w * 0.82} ${h / 2} H ${w}`}
            fill="none"
            stroke={stroke}
            strokeWidth={strokeWidth + 0.4}
            strokeLinejoin="round"
          />
        </g>
      );
    case 'elec-capacitor':
      return (
        <g>
          <rect x="0" y="0" width={w} height={h} fill="transparent" />
          <line x1="0" y1={h / 2} x2={w * 0.42} y2={h / 2} stroke={stroke} strokeWidth={strokeWidth + 0.4} />
          <line x1={w * 0.42} y1={h * 0.18} x2={w * 0.42} y2={h * 0.82} stroke={stroke} strokeWidth={strokeWidth + 0.8} />
          <line x1={w * 0.58} y1={h * 0.18} x2={w * 0.58} y2={h * 0.82} stroke={stroke} strokeWidth={strokeWidth + 0.8} />
          <line x1={w * 0.58} y1={h / 2} x2={w} y2={h / 2} stroke={stroke} strokeWidth={strokeWidth + 0.4} />
        </g>
      );
    case 'elec-battery':
      return (
        <g>
          <rect x="0" y="0" width={w} height={h} fill="transparent" />
          <line x1="0" y1={h / 2} x2={w * 0.38} y2={h / 2} stroke={stroke} strokeWidth={strokeWidth + 0.4} />
          <line x1={w * 0.38} y1={h * 0.15} x2={w * 0.38} y2={h * 0.85} stroke={stroke} strokeWidth={strokeWidth + 0.8} />
          <line x1={w * 0.52} y1={h * 0.32} x2={w * 0.52} y2={h * 0.68} stroke={stroke} strokeWidth={strokeWidth + 1.4} />
          <line x1={w * 0.52} y1={h / 2} x2={w} y2={h / 2} stroke={stroke} strokeWidth={strokeWidth + 0.4} />
        </g>
      );
    case 'elec-ground':
      return (
        <g>
          <rect x="0" y="0" width={w} height={h} fill="transparent" />
          <line x1={w / 2} y1="0" x2={w / 2} y2={h * 0.45} stroke={stroke} strokeWidth={strokeWidth + 0.4} />
          <line x1={w * 0.18} y1={h * 0.45} x2={w * 0.82} y2={h * 0.45} stroke={stroke} strokeWidth={strokeWidth + 0.4} />
          <line x1={w * 0.3} y1={h * 0.65} x2={w * 0.7} y2={h * 0.65} stroke={stroke} strokeWidth={strokeWidth + 0.4} />
          <line x1={w * 0.41} y1={h * 0.85} x2={w * 0.59} y2={h * 0.85} stroke={stroke} strokeWidth={strokeWidth + 0.4} />
        </g>
      );
    case 'elec-bulb':
      return (
        <g>
          <line x1="0" y1={h / 2} x2={w * 0.25} y2={h / 2} stroke={stroke} strokeWidth={strokeWidth} />
          <line x1={w * 0.75} y1={h / 2} x2={w} y2={h / 2} stroke={stroke} strokeWidth={strokeWidth} />
          <circle cx={w / 2} cy={h / 2} r={Math.min(w, h) * 0.32} fill={fill} stroke={stroke} strokeWidth={strokeWidth} />
          <path
            d={`M ${w * 0.38} ${h * 0.38} L ${w * 0.62} ${h * 0.62} M ${w * 0.62} ${h * 0.38} L ${w * 0.38} ${h * 0.62}`}
            stroke={stroke}
            strokeWidth={strokeWidth}
          />
        </g>
      );
    case 'elec-switch':
      return (
        <g>
          <rect x="0" y="0" width={w} height={h} fill="transparent" />
          <line x1="0" y1={h * 0.62} x2={w * 0.3} y2={h * 0.62} stroke={stroke} strokeWidth={strokeWidth} />
          <circle cx={w * 0.32} cy={h * 0.62} r="3.5" fill="#FFFFFF" stroke={stroke} strokeWidth={strokeWidth} />
          <line x1={w * 0.35} y1={h * 0.59} x2={w * 0.68} y2={h * 0.28} stroke={stroke} strokeWidth={strokeWidth} />
          <circle cx={w * 0.68} cy={h * 0.62} r="3.5" fill="#FFFFFF" stroke={stroke} strokeWidth={strokeWidth} />
          <line x1={w * 0.72} y1={h * 0.62} x2={w} y2={h * 0.62} stroke={stroke} strokeWidth={strokeWidth} />
        </g>
      );

    // Data Structure Nodes
    case 'ds-linked-node':
      return (
        <g>
          <rect x="0" y="0" width={w} height={h} rx="6" fill={fill} stroke={stroke} strokeWidth={strokeWidth} />
          <line x1={w * 0.68} y1="0" x2={w * 0.68} y2={h} stroke={stroke} strokeWidth={strokeWidth} />
          <circle cx={w * 0.84} cy={h / 2} r="4" fill={stroke} />
        </g>
      );
    case 'ds-array-cell':
      return (
        <g>
          <rect x="0" y="0" width={w} height={h} rx="3" fill={fill} stroke={stroke} strokeWidth={strokeWidth} />
          <line x1={w * 0.5} y1="0" x2={w * 0.5} y2={h} stroke={stroke} strokeWidth="1" strokeDasharray="3 3" />
        </g>
      );

    case 'rect':
    default:
      return (
        <rect x="0" y="0" width={w} height={h} rx="4" fill={fill} stroke={stroke} strokeWidth={strokeWidth} strokeDasharray={dash} />
      );
  }
}

export const DiagramSvgRenderer: React.FC<DiagramSvgRendererProps> = ({
  spec,
  idSuffix = 'diag',
  selectedIds = [],
  selectedEdgeId = null,
  interactive = false,
  onNodePointerDown,
  onResizePointerDown,
  onEdgeClick,
}) => {
  const cw = spec.canvasWidth || 680;
  const ch = spec.canvasHeight || 420;

  return (
    <svg
      viewBox={`0 0 ${cw} ${ch}`}
      className="h-full w-full block bg-white select-none"
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <pattern id={`dgrid-${idSuffix}`} width="20" height="20" patternUnits="userSpaceOnUse">
          <path d="M 20 0 L 0 0 0 20" fill="none" stroke="#F1F5F9" strokeWidth="1" />
        </pattern>
        <marker
          id={`arrow-end-${idSuffix}`}
          markerWidth="10"
          markerHeight="10"
          refX="8.5"
          refY="5"
          orient="auto"
          markerUnits="strokeWidth"
        >
          <path d="M 0 1.5 L 8.5 5 L 0 8.5 z" fill="context-stroke" />
        </marker>
        <marker
          id={`arrow-start-${idSuffix}`}
          markerWidth="10"
          markerHeight="10"
          refX="1.5"
          refY="5"
          orient="auto"
          markerUnits="strokeWidth"
        >
          <path d="M 9 1.5 L 0.5 5 L 9 8.5 z" fill="context-stroke" />
        </marker>
      </defs>

      <rect x="0" y="0" width={cw} height={ch} fill="#FFFFFF" />
      {spec.showGrid && <rect x="0" y="0" width={cw} height={ch} fill={`url(#dgrid-${idSuffix})`} />}

      {/* Connectors Layer */}
      <g>
        {spec.edges.map((edge) => {
          const fromNode = spec.nodes.find((n) => n.id === edge.fromId);
          const toNode = spec.nodes.find((n) => n.id === edge.toId);
          if (!fromNode || !toNode) return null;

          const p1 = getBoundaryPoint(fromNode, toNode.x + toNode.width / 2, toNode.y + toNode.height / 2);
          const p2 = getBoundaryPoint(toNode, fromNode.x + fromNode.width / 2, fromNode.y + fromNode.height / 2);

          let d = `M ${p1.x} ${p1.y} L ${p2.x} ${p2.y}`;
          let midX = (p1.x + p2.x) / 2;
          let midY = (p1.y + p2.y) / 2;

          if (edge.style === 'curved') {
            const dx = p2.x - p1.x;
            const dy = p2.y - p1.y;
            const cx = midX - dy * 0.18;
            const cy = midY + dx * 0.18;
            d = `M ${p1.x} ${p1.y} Q ${cx} ${cy} ${p2.x} ${p2.y}`;
            midX = 0.25 * p1.x + 0.5 * cx + 0.25 * p2.x;
            midY = 0.25 * p1.y + 0.5 * cy + 0.25 * p2.y;
          } else if (edge.style === 'elbow') {
            const mx = (p1.x + p2.x) / 2;
            d = `M ${p1.x} ${p1.y} L ${mx} ${p1.y} L ${mx} ${p2.y} L ${p2.x} ${p2.y}`;
          }

          const isSelected = selectedEdgeId === edge.id;

          return (
            <g
              key={edge.id}
              onClick={interactive && onEdgeClick ? (e) => onEdgeClick(e, edge) : undefined}
              className={interactive ? 'cursor-pointer' : undefined}
            >
              {/* Hit target */}
              {interactive && <path d={d} fill="none" stroke="transparent" strokeWidth="14" />}
              <path
                d={d}
                fill="none"
                stroke={isSelected ? '#7C3AED' : edge.color}
                strokeWidth={isSelected ? edge.width + 1.5 : edge.width}
                strokeDasharray={edge.dashed ? '6 4' : undefined}
                markerEnd={
                  edge.arrow === 'end' || edge.arrow === 'both'
                    ? `url(#arrow-end-${idSuffix})`
                    : undefined
                }
                markerStart={edge.arrow === 'both' ? `url(#arrow-start-${idSuffix})` : undefined}
              />
              {edge.label && (
                <g transform={`translate(${midX}, ${midY})`}>
                  <rect
                    x={-(edge.label.length * 3.8 + 8)}
                    y="-10"
                    width={edge.label.length * 7.6 + 16}
                    height="20"
                    rx="6"
                    fill="#FFFFFF"
                    stroke="#E2E8F0"
                    strokeWidth="1"
                  />
                  <text
                    x="0"
                    y="4"
                    textAnchor="middle"
                    fontSize="11"
                    fontWeight="500"
                    fill="#334155"
                    fontFamily="Plus Jakarta Sans, sans-serif"
                  >
                    {edge.label}
                  </text>
                </g>
              )}
            </g>
          );
        })}
      </g>

      {/* Nodes Layer */}
      <g>
        {spec.nodes.map((node) => {
          const isSelected = selectedIds.includes(node.id);
          const cx = node.x + node.width / 2;
          const cy = node.y + node.height / 2;
          const isElectrical = node.shape.startsWith('elec-') || node.shape.startsWith('gate-');
          const isLinkedNode = node.shape === 'ds-linked-node';

          return (
            <g
              key={node.id}
              transform={`translate(${node.x}, ${node.y}) ${
                node.rotation ? `rotate(${node.rotation}, ${node.width / 2}, ${node.height / 2})` : ''
              }`}
              onPointerDown={interactive && onNodePointerDown ? (e) => onNodePointerDown(e, node) : undefined}
              className={interactive ? 'cursor-move' : undefined}
            >
              {renderShapeMarkup(node)}

              {/* Text inside shape or below electrical/gate symbols */}
              {node.text && (
                <text
                  x={isLinkedNode ? node.width * 0.34 : node.width / 2}
                  y={isElectrical ? node.height + 14 : node.subText ? node.height / 2 - 4 : node.height / 2 + 4}
                  textAnchor="middle"
                  fontSize={node.fontSize || 13}
                  fontWeight="600"
                  fill={node.textColor || '#1E293B'}
                  fontFamily="Plus Jakarta Sans, sans-serif"
                >
                  {node.text}
                </text>
              )}

              {node.subText && !isElectrical && (
                <text
                  x={node.width / 2}
                  y={node.height / 2 + 13}
                  textAnchor="middle"
                  fontSize={Math.max(10, (node.fontSize || 13) - 2)}
                  fill="#475569"
                  fontFamily="Plus Jakarta Sans, sans-serif"
                >
                  {node.subText}
                </text>
              )}

              {/* Interactive Selection Outline & Resize Handle */}
              {interactive && isSelected && (
                <g>
                  <rect
                    x="-4"
                    y="-4"
                    width={node.width + 8}
                    height={node.height + 8}
                    fill="none"
                    stroke="#7C3AED"
                    strokeWidth="1.5"
                    strokeDasharray="4 3"
                    rx="6"
                  />
                  {onResizePointerDown && (
                    <circle
                      cx={node.width + 4}
                      cy={node.height + 4}
                      r="5.5"
                      fill="#7C3AED"
                      stroke="#FFFFFF"
                      strokeWidth="1.5"
                      className="cursor-nwse-resize"
                      onPointerDown={(e) => onResizePointerDown(e, node)}
                    />
                  )}
                </g>
              )}
              {/* Keep center reference clean */}
              <title>{`${cx},${cy}`}</title>
            </g>
          );
        })}
      </g>
    </svg>
  );
};
