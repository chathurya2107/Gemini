import React, { useEffect, useRef, useState } from 'react';
import {
  AlignCenterHorizontal,
  AlignCenterVertical,
  AlignEndHorizontal,
  AlignEndVertical,
  AlignStartHorizontal,
  AlignStartVertical,
  Download,
  Group,
  Link2,
  Redo2,
  Trash2,
  Undo2,
  Ungroup,
} from 'lucide-react';
import { DiagramEdge, DiagramNode, DiagramShapeKind, DiagramSpec } from '../../types/visual';
import { exportVisualAsPng, exportVisualAsSvg } from '../../utils/visualExport';
import { DiagramSvgRenderer } from './DiagramSvgRenderer';
import { DIAGRAM_PRESETS, ENGINEERING_PRESETS } from './DiagramTemplates';

interface DiagramEditorProps {
  mode: 'diagram' | 'engineering';
  spec: DiagramSpec;
  caption: string;
  onChangeSpec: (next: DiagramSpec) => void;
  onChangeCaption: (cap: string) => void;
}

const GENERAL_SHAPES: { kind: DiagramShapeKind; label: string; w: number; h: number }[] = [
  { kind: 'rect', label: 'Rectangle', w: 130, h: 56 },
  { kind: 'round-rect', label: 'Rounded Box', w: 130, h: 56 },
  { kind: 'circle', label: 'Circle', w: 80, h: 80 },
  { kind: 'diamond', label: 'Decision', w: 120, h: 74 },
  { kind: 'pill', label: 'Pill / Start', w: 125, h: 46 },
  { kind: 'parallelogram', label: 'Input / Out', w: 130, h: 56 },
  { kind: 'cylinder', label: 'Database', w: 96, h: 78 },
  { kind: 'triangle', label: 'Triangle', w: 90, h: 78 },
  { kind: 'venn', label: 'Venn Circle', w: 150, h: 150 },
  { kind: 'text', label: 'Text Label', w: 110, h: 36 },
];

const ENGINEERING_SHAPES: { kind: DiagramShapeKind; label: string; w: number; h: number }[] = [
  { kind: 'gate-and', label: 'AND Gate', w: 96, h: 66 },
  { kind: 'gate-or', label: 'OR Gate', w: 96, h: 66 },
  { kind: 'gate-not', label: 'NOT Gate', w: 90, h: 58 },
  { kind: 'gate-nand', label: 'NAND Gate', w: 96, h: 66 },
  { kind: 'gate-xor', label: 'XOR Gate', w: 96, h: 66 },
  { kind: 'elec-resistor', label: 'Resistor', w: 96, h: 48 },
  { kind: 'elec-capacitor', label: 'Capacitor', w: 84, h: 48 },
  { kind: 'elec-battery', label: 'Battery DC', w: 84, h: 56 },
  { kind: 'elec-switch', label: 'Switch', w: 88, h: 48 },
  { kind: 'elec-bulb', label: 'Bulb / Load', w: 72, h: 60 },
  { kind: 'elec-ground', label: 'Ground', w: 70, h: 52 },
  { kind: 'ds-linked-node', label: 'Linked Node', w: 110, h: 54 },
  { kind: 'ds-array-cell', label: 'Array Cell', w: 90, h: 46 },
  { kind: 'round-rect', label: 'Algo Step', w: 130, h: 52 },
  { kind: 'diamond', label: 'Condition', w: 115, h: 70 },
];

const SHAPE_FILLS = ['#EDE9FE', '#FCE7F3', '#E0F2FE', '#DCFCE7', '#FEF3C7', '#FFFFFF'];
const SHAPE_STROKES = ['#7C3AED', '#DB2777', '#0284C7', '#16A34A', '#D97706', '#334155'];

export const DiagramEditor: React.FC<DiagramEditorProps> = ({
  mode,
  spec,
  caption,
  onChangeSpec,
  onChangeCaption,
}) => {
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);
  const [connectMode, setConnectMode] = useState(false);
  const [connectFromId, setConnectFromId] = useState<string | null>(null);

  const [past, setPast] = useState<DiagramSpec[]>([]);
  const [future, setFuture] = useState<DiagramSpec[]>([]);

  const svgHostRef = useRef<HTMLDivElement | null>(null);
  const dragRef = useRef<{
    type: 'move' | 'resize';
    startX: number;
    startY: number;
    origNodes: Map<string, { x: number; y: number; w: number; h: number }>;
    targetId: string;
  } | null>(null);

  const commitSpec = (next: DiagramSpec, pushUndo = true) => {
    if (pushUndo) {
      setPast((p) => [...p.slice(-29), spec]);
      setFuture([]);
    }
    onChangeSpec(next);
  };

  const handleUndo = () => {
    if (past.length === 0) return;
    const prev = past[past.length - 1];
    setPast((p) => p.slice(0, -1));
    setFuture((f) => [spec, ...f.slice(0, 29)]);
    onChangeSpec(prev);
  };

  const handleRedo = () => {
    if (future.length === 0) return;
    const next = future[0];
    setFuture((f) => f.slice(1));
    setPast((p) => [...p.slice(-29), spec]);
    onChangeSpec(next);
  };

  const toCanvasCoords = (clientX: number, clientY: number) => {
    const host = svgHostRef.current;
    if (!host) return { x: 0, y: 0 };
    const rect = host.getBoundingClientRect();
    return {
      x: ((clientX - rect.left) / Math.max(1, rect.width)) * spec.canvasWidth,
      y: ((clientY - rect.top) / Math.max(1, rect.height)) * spec.canvasHeight,
    };
  };

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const drag = dragRef.current;
      if (!drag) return;
      const pt = toCanvasCoords(e.clientX, e.clientY);
      const dx = pt.x - drag.startX;
      const dy = pt.y - drag.startY;

      const nextNodes = spec.nodes.map((n) => {
        const orig = drag.origNodes.get(n.id);
        if (!orig) return n;
        if (drag.type === 'move') {
          return {
            ...n,
            x: Math.max(0, Math.min(spec.canvasWidth - n.width, Math.round(orig.x + dx))),
            y: Math.max(0, Math.min(spec.canvasHeight - n.height, Math.round(orig.y + dy))),
          };
        } else if (n.id === drag.targetId) {
          return {
            ...n,
            width: Math.max(36, Math.round(orig.w + dx)),
            height: Math.max(28, Math.round(orig.h + dy)),
          };
        }
        return n;
      });
      onChangeSpec({ ...spec, nodes: nextNodes });
    };

    const onUp = () => {
      if (dragRef.current) {
        dragRef.current = null;
      }
    };

    window.addEventListener('pointermove', onMove);
    window.addEventListener('pointerup', onUp);
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [spec]);

  const handleAddShape = (item: { kind: DiagramShapeKind; label: string; w: number; h: number }) => {
    const idx = spec.nodes.length;
    const newNode: DiagramNode = {
      id: `node-${Date.now()}-${Math.random().toString(36).slice(2, 5)}`,
      shape: item.kind,
      x: 80 + ((idx * 34) % 360),
      y: 70 + ((idx * 28) % 220),
      width: item.w,
      height: item.h,
      rotation: 0,
      text: item.kind.startsWith('elec-') || item.kind.startsWith('gate-') ? item.label : item.kind === 'ds-linked-node' ? 'Val' : item.label,
      fill: item.kind === 'text' ? 'transparent' : SHAPE_FILLS[idx % SHAPE_FILLS.length],
      stroke: item.kind === 'text' ? 'transparent' : SHAPE_STROKES[idx % SHAPE_STROKES.length],
      strokeWidth: item.kind === 'text' ? 0 : 2,
      textColor: '#1E293B',
      fontSize: 13,
    };
    commitSpec({ ...spec, nodes: [...spec.nodes, newNode] });
    setSelectedIds([newNode.id]);
    setSelectedEdgeId(null);
  };

  const handleNodePointerDown = (e: React.PointerEvent, node: DiagramNode) => {
    e.stopPropagation();

    if (connectMode) {
      if (!connectFromId) {
        setConnectFromId(node.id);
        setSelectedIds([node.id]);
      } else if (connectFromId !== node.id) {
        const newEdge: DiagramEdge = {
          id: `edge-${Date.now()}`,
          fromId: connectFromId,
          toId: node.id,
          color: '#334155',
          width: 2,
          arrow: 'end',
          style: 'straight',
        };
        commitSpec({ ...spec, edges: [...spec.edges, newEdge] });
        setConnectFromId(null);
        setConnectMode(false);
        setSelectedEdgeId(newEdge.id);
        setSelectedIds([]);
      }
      return;
    }

    setSelectedEdgeId(null);

    // Selection including Group & Shift+Click
    let nextSelected: string[];
    if (e.shiftKey) {
      nextSelected = selectedIds.includes(node.id)
        ? selectedIds.filter((id) => id !== node.id)
        : [...selectedIds, node.id];
    } else if (selectedIds.includes(node.id)) {
      nextSelected = selectedIds;
    } else if (node.groupId) {
      nextSelected = spec.nodes.filter((n) => n.groupId === node.groupId).map((n) => n.id);
    } else {
      nextSelected = [node.id];
    }
    setSelectedIds(nextSelected);

    // Record pre-drag state for undo
    setPast((p) => [...p.slice(-29), spec]);
    setFuture([]);

    const pt = toCanvasCoords(e.clientX, e.clientY);
    const origMap = new Map<string, { x: number; y: number; w: number; h: number }>();
    spec.nodes.forEach((n) => {
      if (nextSelected.includes(n.id)) {
        origMap.set(n.id, { x: n.x, y: n.y, w: n.width, h: n.height });
      }
    });

    dragRef.current = {
      type: 'move',
      startX: pt.x,
      startY: pt.y,
      origNodes: origMap,
      targetId: node.id,
    };
  };

  const handleResizePointerDown = (e: React.PointerEvent, node: DiagramNode) => {
    e.stopPropagation();
    setPast((p) => [...p.slice(-29), spec]);
    setFuture([]);
    const pt = toCanvasCoords(e.clientX, e.clientY);
    const origMap = new Map<string, { x: number; y: number; w: number; h: number }>();
    origMap.set(node.id, { x: node.x, y: node.y, w: node.width, h: node.height });
    dragRef.current = {
      type: 'resize',
      startX: pt.x,
      startY: pt.y,
      origNodes: origMap,
      targetId: node.id,
    };
  };

  const handleGroup = () => {
    if (selectedIds.length < 2) return;
    const gid = `grp-${Date.now()}`;
    commitSpec({
      ...spec,
      nodes: spec.nodes.map((n) => (selectedIds.includes(n.id) ? { ...n, groupId: gid } : n)),
    });
  };

  const handleUngroup = () => {
    if (selectedIds.length === 0) return;
    commitSpec({
      ...spec,
      nodes: spec.nodes.map((n) =>
        selectedIds.includes(n.id) ? { ...n, groupId: undefined } : n
      ),
    });
  };

  const handleAlign = (dir: 'left' | 'center' | 'right' | 'top' | 'middle' | 'bottom') => {
    if (selectedIds.length < 2) return;
    const sel = spec.nodes.filter((n) => selectedIds.includes(n.id));
    const minX = Math.min(...sel.map((n) => n.x));
    const maxX = Math.max(...sel.map((n) => n.x + n.width));
    const midX = (minX + maxX) / 2;
    const minY = Math.min(...sel.map((n) => n.y));
    const maxY = Math.max(...sel.map((n) => n.y + n.height));
    const midY = (minY + maxY) / 2;

    commitSpec({
      ...spec,
      nodes: spec.nodes.map((n) => {
        if (!selectedIds.includes(n.id)) return n;
        if (dir === 'left') return { ...n, x: minX };
        if (dir === 'center') return { ...n, x: Math.round(midX - n.width / 2) };
        if (dir === 'right') return { ...n, x: maxX - n.width };
        if (dir === 'top') return { ...n, y: minY };
        if (dir === 'middle') return { ...n, y: Math.round(midY - n.height / 2) };
        return { ...n, y: maxY - n.height };
      }),
    });
  };

  const handleDeleteSelected = () => {
    if (selectedEdgeId) {
      commitSpec({
        ...spec,
        edges: spec.edges.filter((e) => e.id !== selectedEdgeId),
      });
      setSelectedEdgeId(null);
      return;
    }
    if (selectedIds.length > 0) {
      commitSpec({
        ...spec,
        nodes: spec.nodes.filter((n) => !selectedIds.includes(n.id)),
        edges: spec.edges.filter(
          (e) => !selectedIds.includes(e.fromId) && !selectedIds.includes(e.toId)
        ),
      });
      setSelectedIds([]);
    }
  };

  const primaryNode =
    selectedIds.length === 1 ? spec.nodes.find((n) => n.id === selectedIds[0]) || null : null;
  const activeEdge = selectedEdgeId
    ? spec.edges.find((e) => e.id === selectedEdgeId) || null
    : null;

  const presets = mode === 'engineering' ? ENGINEERING_PRESETS : DIAGRAM_PRESETS;
  const palette = mode === 'engineering' ? ENGINEERING_SHAPES : GENERAL_SHAPES;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 h-full">
      {/* Left Palette & Templates */}
      <div className="lg:col-span-4 space-y-4 overflow-y-auto pr-1">
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            Starter Templates
          </label>
          <div className="flex flex-wrap gap-1.5">
            {presets.map((p) => (
              <button
                key={p.id}
                type="button"
                onClick={() => {
                  commitSpec(JSON.parse(JSON.stringify(p.spec)));
                  setSelectedIds([]);
                  setSelectedEdgeId(null);
                }}
                className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                  spec.presetName === p.spec.presetName
                    ? 'border-violet-500 bg-violet-50 text-violet-800 dark:bg-violet-950/60 dark:text-violet-200'
                    : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                {p.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
            Add Shapes (Click to Place)
          </label>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-2 gap-1.5">
            {palette.map((item) => (
              <button
                key={item.kind}
                type="button"
                onClick={() => handleAddShape(item)}
                className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-2 text-left text-xs font-medium text-slate-700 dark:text-slate-200 hover:border-violet-400 hover:bg-violet-50/40 dark:hover:bg-violet-950/30 transition-colors"
              >
                + {item.label}
              </button>
            ))}
          </div>
        </div>

        {/* Selected Node Inspector */}
        {primaryNode && (
          <div className="rounded-xl border border-violet-200 dark:border-violet-800 bg-violet-50/40 dark:bg-violet-950/20 p-3.5 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-800 dark:text-slate-100">
                Shape Properties
              </span>
              <button
                type="button"
                onClick={handleDeleteSelected}
                className="text-rose-600 hover:underline flex items-center gap-1"
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </button>
            </div>
            <div>
              <span className="block text-[11px] text-slate-500 mb-1">Label</span>
              <input
                type="text"
                value={primaryNode.text}
                onChange={(e) =>
                  onChangeSpec({
                    ...spec,
                    nodes: spec.nodes.map((n) =>
                      n.id === primaryNode.id ? { ...n, text: e.target.value } : n
                    ),
                  })
                }
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs text-slate-900 dark:text-slate-100"
              />
            </div>
            <div>
              <span className="block text-[11px] text-slate-500 mb-1">Sub-label (Optional)</span>
              <input
                type="text"
                value={primaryNode.subText || ''}
                onChange={(e) =>
                  onChangeSpec({
                    ...spec,
                    nodes: spec.nodes.map((n) =>
                      n.id === primaryNode.id ? { ...n, subText: e.target.value } : n
                    ),
                  })
                }
                className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs text-slate-900 dark:text-slate-100"
              />
            </div>
            <div className="grid grid-cols-3 gap-2">
              <div>
                <span className="block text-[10px] text-slate-500 mb-1">Fill</span>
                <input
                  type="color"
                  value={primaryNode.fill === 'transparent' ? '#ffffff' : primaryNode.fill}
                  onChange={(e) =>
                    commitSpec({
                      ...spec,
                      nodes: spec.nodes.map((n) =>
                        n.id === primaryNode.id ? { ...n, fill: e.target.value } : n
                      ),
                    })
                  }
                  className="h-7 w-full cursor-pointer rounded border border-slate-200 p-0"
                />
              </div>
              <div>
                <span className="block text-[10px] text-slate-500 mb-1">Border</span>
                <input
                  type="color"
                  value={primaryNode.stroke === 'transparent' ? '#334155' : primaryNode.stroke}
                  onChange={(e) =>
                    commitSpec({
                      ...spec,
                      nodes: spec.nodes.map((n) =>
                        n.id === primaryNode.id ? { ...n, stroke: e.target.value } : n
                      ),
                    })
                  }
                  className="h-7 w-full cursor-pointer rounded border border-slate-200 p-0"
                />
              </div>
              <div>
                <span className="block text-[10px] text-slate-500 mb-1">Rotate °</span>
                <input
                  type="number"
                  step={15}
                  value={primaryNode.rotation}
                  onChange={(e) =>
                    onChangeSpec({
                      ...spec,
                      nodes: spec.nodes.map((n) =>
                        n.id === primaryNode.id ? { ...n, rotation: Number(e.target.value) || 0 } : n
                      ),
                    })
                  }
                  className="w-full rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 font-mono-tabular"
                />
              </div>
            </div>
          </div>
        )}

        {/* Selected Connector Inspector */}
        {activeEdge && (
          <div className="rounded-xl border border-violet-200 dark:border-violet-800 bg-violet-50/40 dark:bg-violet-950/20 p-3.5 space-y-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-800 dark:text-slate-100">
                Connector Properties
              </span>
              <button
                type="button"
                onClick={handleDeleteSelected}
                className="text-rose-600 hover:underline flex items-center gap-1"
              >
                <Trash2 className="h-3.5 w-3.5" /> Delete
              </button>
            </div>
            <input
              type="text"
              value={activeEdge.label || ''}
              onChange={(e) =>
                onChangeSpec({
                  ...spec,
                  edges: spec.edges.map((ed) =>
                    ed.id === activeEdge.id ? { ...ed, label: e.target.value } : ed
                  ),
                })
              }
              placeholder="Connector label (e.g. Yes, next)"
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1.5 text-xs"
            />
            <div className="flex flex-wrap items-center gap-2">
              {(['straight', 'curved', 'elbow'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() =>
                    commitSpec({
                      ...spec,
                      edges: spec.edges.map((ed) =>
                        ed.id === activeEdge.id ? { ...ed, style: st } : ed
                      ),
                    })
                  }
                  className={`rounded-md border px-2 py-1 capitalize ${
                    activeEdge.style === st
                      ? 'border-violet-500 bg-white text-violet-700'
                      : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {st}
                </button>
              ))}
              {(['end', 'both', 'none'] as const).map((ar) => (
                <button
                  key={ar}
                  type="button"
                  onClick={() =>
                    commitSpec({
                      ...spec,
                      edges: spec.edges.map((ed) =>
                        ed.id === activeEdge.id ? { ...ed, arrow: ar } : ed
                      ),
                    })
                  }
                  className={`rounded-md border px-2 py-1 capitalize ${
                    activeEdge.arrow === ar
                      ? 'border-pink-500 bg-white text-pink-700'
                      : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  Arrow: {ar}
                </button>
              ))}
            </div>
          </div>
        )}

        <div>
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
            Caption Below Diagram (Optional)
          </label>
          <input
            type="text"
            value={caption}
            onChange={(e) => onChangeCaption(e.target.value)}
            placeholder="e.g. System Architecture Diagram"
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-sm text-slate-900 dark:text-slate-100 focus:border-violet-400 focus:outline-none"
          />
        </div>
      </div>

      {/* Right Interactive Canvas */}
      <div className="lg:col-span-8 flex flex-col">
        {/* Diagram Canvas Action Bar */}
        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={handleUndo}
              disabled={past.length === 0}
              title="Undo"
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-1.5 text-slate-600 dark:text-slate-300 disabled:opacity-35"
            >
              <Undo2 className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={handleRedo}
              disabled={future.length === 0}
              title="Redo"
              className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-1.5 text-slate-600 dark:text-slate-300 disabled:opacity-35"
            >
              <Redo2 className="h-3.5 w-3.5" />
            </button>

            <button
              type="button"
              onClick={() => {
                setConnectMode((v) => !v);
                setConnectFromId(null);
              }}
              className={`flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                connectMode
                  ? 'border-violet-500 bg-violet-600 text-white'
                  : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-200'
              }`}
            >
              <Link2 className="h-3.5 w-3.5" />
              {connectMode
                ? connectFromId
                  ? 'Click target shape...'
                  : 'Click source shape...'
                : 'Connect Shapes'}
            </button>

            {selectedIds.length >= 2 && (
              <div className="flex items-center gap-1 border-l border-slate-200 dark:border-slate-700 pl-2">
                <button type="button" onClick={handleGroup} title="Group selected" className="rounded p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800">
                  <Group className="h-3.5 w-3.5" />
                </button>
                <button type="button" onClick={handleUngroup} title="Ungroup" className="rounded p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800">
                  <Ungroup className="h-3.5 w-3.5" />
                </button>
                <button type="button" onClick={() => handleAlign('left')} title="Align left" className="rounded p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800">
                  <AlignStartVertical className="h-3.5 w-3.5" />
                </button>
                <button type="button" onClick={() => handleAlign('center')} title="Align center" className="rounded p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800">
                  <AlignCenterVertical className="h-3.5 w-3.5" />
                </button>
                <button type="button" onClick={() => handleAlign('right')} title="Align right" className="rounded p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800">
                  <AlignEndVertical className="h-3.5 w-3.5" />
                </button>
                <button type="button" onClick={() => handleAlign('top')} title="Align top" className="rounded p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800">
                  <AlignStartHorizontal className="h-3.5 w-3.5" />
                </button>
                <button type="button" onClick={() => handleAlign('middle')} title="Align middle" className="rounded p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800">
                  <AlignCenterHorizontal className="h-3.5 w-3.5" />
                </button>
                <button type="button" onClick={() => handleAlign('bottom')} title="Align bottom" className="rounded p-1.5 hover:bg-slate-100 dark:hover:bg-slate-800">
                  <AlignEndHorizontal className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            <label className="flex items-center gap-1 text-xs text-slate-600 dark:text-slate-300 cursor-pointer">
              <input
                type="checkbox"
                checked={spec.showGrid}
                onChange={(e) => onChangeSpec({ ...spec, showGrid: e.target.checked })}
              />
              Grid
            </label>
            <button
              type="button"
              onClick={() => exportVisualAsPng(spec, caption, spec.presetName || 'diagram')}
              className="flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50"
            >
              <Download className="h-3.5 w-3.5" /> PNG
            </button>
            <button
              type="button"
              onClick={() => exportVisualAsSvg(spec, caption, spec.presetName || 'diagram')}
              className="flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50"
            >
              <Download className="h-3.5 w-3.5" /> SVG
            </button>
          </div>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900/50 p-3">
          <div
            ref={svgHostRef}
            onClick={() => {
              setSelectedIds([]);
              setSelectedEdgeId(null);
            }}
            className="w-full max-w-[680px] aspect-[680/420] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm touch-none"
          >
            <DiagramSvgRenderer
              spec={spec}
              idSuffix="editor-diag"
              interactive
              selectedIds={selectedIds}
              selectedEdgeId={selectedEdgeId}
              onNodePointerDown={handleNodePointerDown}
              onResizePointerDown={handleResizePointerDown}
              onEdgeClick={(e, edge) => {
                e.stopPropagation();
                setSelectedEdgeId(edge.id);
                setSelectedIds([]);
              }}
            />
          </div>
          <p className="mt-2 text-[11px] text-slate-500 dark:text-slate-400">
            Drag shapes to move · Hold Shift + Click to multi-select &amp; group/align · Drag purple corner to resize
          </p>
        </div>
      </div>
    </div>
  );
};
