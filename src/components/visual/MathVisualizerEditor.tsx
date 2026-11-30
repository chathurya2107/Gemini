import React from 'react';
import { Download, Plus, Trash2 } from 'lucide-react';
import { GeometryShapeItem, MathMode, MathSpec } from '../../types/visual';
import { exportVisualAsPng, exportVisualAsSvg } from '../../utils/visualExport';
import { MathSvgRenderer } from './MathSvgRenderer';

interface MathVisualizerEditorProps {
  spec: MathSpec;
  caption: string;
  onChangeSpec: (next: MathSpec) => void;
  onChangeCaption: (cap: string) => void;
}

const MODES: { id: MathMode; label: string }[] = [
  { id: 'cartesian', label: 'Cartesian & Functions' },
  { id: 'number-line', label: 'Number Line' },
  { id: 'geometry', label: 'Geometric Shapes' },
  { id: 'matrix', label: 'Matrix' },
];

const COLORS = ['#7C3AED', '#EC4899', '#0284C7', '#059669', '#D97706'];

export const MathVisualizerEditor: React.FC<MathVisualizerEditorProps> = ({
  spec,
  caption,
  onChangeSpec,
  onChangeCaption,
}) => {
  const resizeMatrix = (rows: number, cols: number) => {
    const rCount = Math.max(1, Math.min(5, rows));
    const cCount = Math.max(1, Math.min(5, cols));
    const nextVals: string[][] = Array.from({ length: rCount }).map((_, r) =>
      Array.from({ length: cCount }).map((__, c) => spec.matrixValues?.[r]?.[c] ?? '0')
    );
    onChangeSpec({
      ...spec,
      matrixRows: rCount,
      matrixCols: cCount,
      matrixValues: nextVals,
    });
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-full">
      {/* Left Controls */}
      <div className="lg:col-span-5 space-y-5 overflow-y-auto pr-1">
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
            Visualization Mode
          </label>
          <div className="grid grid-cols-2 gap-1.5">
            {MODES.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => onChangeSpec({ ...spec, mode: m.id })}
                className={`rounded-lg border px-3 py-2 text-xs font-medium text-left transition-colors ${
                  spec.mode === m.id
                    ? 'border-violet-500 bg-violet-50 text-violet-800 dark:bg-violet-950/60 dark:text-violet-200'
                    : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                {m.label}
              </button>
            ))}
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
            Title
          </label>
          <input
            type="text"
            value={spec.title}
            onChange={(e) => onChangeSpec({ ...spec, title: e.target.value })}
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-sm text-slate-900 dark:text-slate-100 focus:border-violet-400 focus:outline-none"
          />
        </div>

        {/* Mode 1: Cartesian */}
        {spec.mode === 'cartesian' && (
          <div className="space-y-4">
            <div className="grid grid-cols-4 gap-2 text-xs">
              <div>
                <span className="block text-[10px] text-slate-500">X Min</span>
                <input
                  type="number"
                  value={spec.xMin}
                  onChange={(e) => onChangeSpec({ ...spec, xMin: Number(e.target.value) })}
                  className="w-full rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 font-mono-tabular"
                />
              </div>
              <div>
                <span className="block text-[10px] text-slate-500">X Max</span>
                <input
                  type="number"
                  value={spec.xMax}
                  onChange={(e) => onChangeSpec({ ...spec, xMax: Number(e.target.value) })}
                  className="w-full rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 font-mono-tabular"
                />
              </div>
              <div>
                <span className="block text-[10px] text-slate-500">Y Min</span>
                <input
                  type="number"
                  value={spec.yMin}
                  onChange={(e) => onChangeSpec({ ...spec, yMin: Number(e.target.value) })}
                  className="w-full rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 font-mono-tabular"
                />
              </div>
              <div>
                <span className="block text-[10px] text-slate-500">Y Max</span>
                <input
                  type="number"
                  value={spec.yMax}
                  onChange={(e) => onChangeSpec({ ...spec, yMax: Number(e.target.value) })}
                  className="w-full rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 font-mono-tabular"
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Functions f(x)
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onChangeSpec({
                      ...spec,
                      functions: [
                        ...spec.functions,
                        { id: `mf-${Date.now()}`, expr: 'cos(x)', color: COLORS[spec.functions.length % COLORS.length] },
                      ],
                    })
                  }
                  className="flex items-center gap-1 rounded-md bg-violet-50 dark:bg-violet-950/60 px-2 py-1 text-[11px] font-medium text-violet-700 dark:text-violet-300"
                >
                  <Plus className="h-3 w-3" /> Add Function
                </button>
              </div>
              {spec.functions.map((fn, idx) => (
                <div key={fn.id} className="flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-2">
                  <input
                    type="color"
                    value={fn.color}
                    onChange={(e) => {
                      const next = spec.functions.map((f, i) => (i === idx ? { ...f, color: e.target.value } : f));
                      onChangeSpec({ ...spec, functions: next });
                    }}
                    className="h-5 w-5 rounded border-0 p-0 shrink-0"
                  />
                  <span className="text-xs text-slate-400">y =</span>
                  <input
                    type="text"
                    value={fn.expr}
                    onChange={(e) => {
                      const next = spec.functions.map((f, i) => (i === idx ? { ...f, expr: e.target.value } : f));
                      onChangeSpec({ ...spec, functions: next });
                    }}
                    className="flex-1 font-mono-tabular text-xs bg-transparent text-slate-900 dark:text-slate-100 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => onChangeSpec({ ...spec, functions: spec.functions.filter((_, i) => i !== idx) })}
                    className="text-slate-400 hover:text-rose-500"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                  Highlight Points
                </span>
                <button
                  type="button"
                  onClick={() =>
                    onChangeSpec({
                      ...spec,
                      points: [
                        ...spec.points,
                        { id: `mp-${Date.now()}`, x: 0, y: 0, label: '(0, 0)', color: '#0EA5E9' },
                      ],
                    })
                  }
                  className="flex items-center gap-1 rounded-md bg-pink-50 dark:bg-pink-950/50 px-2 py-1 text-[11px] font-medium text-pink-700 dark:text-pink-300"
                >
                  <Plus className="h-3 w-3" /> Add Point
                </button>
              </div>
              {spec.points.map((pt, idx) => (
                <div key={pt.id} className="flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-2 text-xs">
                  <input
                    type="number"
                    step="any"
                    value={pt.x}
                    onChange={(e) => {
                      const x = Number(e.target.value) || 0;
                      const next = spec.points.map((p, i) => (i === idx ? { ...p, x, label: `(${x}, ${p.y})` } : p));
                      onChangeSpec({ ...spec, points: next });
                    }}
                    className="w-12 font-mono-tabular bg-transparent focus:outline-none"
                  />
                  <input
                    type="number"
                    step="any"
                    value={pt.y}
                    onChange={(e) => {
                      const y = Number(e.target.value) || 0;
                      const next = spec.points.map((p, i) => (i === idx ? { ...p, y, label: `(${p.x}, ${y})` } : p));
                      onChangeSpec({ ...spec, points: next });
                    }}
                    className="w-12 font-mono-tabular bg-transparent focus:outline-none"
                  />
                  <input
                    type="text"
                    value={pt.label}
                    onChange={(e) => {
                      const next = spec.points.map((p, i) => (i === idx ? { ...p, label: e.target.value } : p));
                      onChangeSpec({ ...spec, points: next });
                    }}
                    className="flex-1 bg-transparent focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => onChangeSpec({ ...spec, points: spec.points.filter((_, i) => i !== idx) })}
                    className="text-slate-400 hover:text-rose-500"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Mode 2: Number Line */}
        {spec.mode === 'number-line' && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-2 text-xs">
              <div>
                <span className="block text-[10px] text-slate-500">Min</span>
                <input
                  type="number"
                  value={spec.nlMin}
                  onChange={(e) => onChangeSpec({ ...spec, nlMin: Number(e.target.value) })}
                  className="w-full rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 font-mono-tabular"
                />
              </div>
              <div>
                <span className="block text-[10px] text-slate-500">Max</span>
                <input
                  type="number"
                  value={spec.nlMax}
                  onChange={(e) => onChangeSpec({ ...spec, nlMax: Number(e.target.value) })}
                  className="w-full rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 font-mono-tabular"
                />
              </div>
              <div>
                <span className="block text-[10px] text-slate-500">Step</span>
                <input
                  type="number"
                  step="any"
                  min={0.1}
                  value={spec.nlStep}
                  onChange={(e) => onChangeSpec({ ...spec, nlStep: Math.max(0.1, Number(e.target.value) || 1) })}
                  className="w-full rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 font-mono-tabular"
                />
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Markers</span>
                <button
                  type="button"
                  onClick={() =>
                    onChangeSpec({
                      ...spec,
                      nlMarkers: [
                        ...spec.nlMarkers,
                        { id: `nm-${Date.now()}`, value: 0, label: '0', color: '#EC4899', filled: true },
                      ],
                    })
                  }
                  className="flex items-center gap-1 rounded-md bg-violet-50 dark:bg-violet-950/60 px-2 py-1 text-[11px] font-medium text-violet-700 dark:text-violet-300"
                >
                  <Plus className="h-3 w-3" /> Add Marker
                </button>
              </div>
              {spec.nlMarkers.map((m, idx) => (
                <div key={m.id} className="flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-2 text-xs">
                  <input
                    type="color"
                    value={m.color}
                    onChange={(e) =>
                      onChangeSpec({
                        ...spec,
                        nlMarkers: spec.nlMarkers.map((item, i) => (i === idx ? { ...item, color: e.target.value } : item)),
                      })
                    }
                    className="h-5 w-5 rounded border-0 p-0"
                  />
                  <input
                    type="number"
                    step="any"
                    value={m.value}
                    onChange={(e) =>
                      onChangeSpec({
                        ...spec,
                        nlMarkers: spec.nlMarkers.map((item, i) => (i === idx ? { ...item, value: Number(e.target.value) || 0 } : item)),
                      })
                    }
                    className="w-14 font-mono-tabular bg-transparent focus:outline-none"
                  />
                  <input
                    type="text"
                    value={m.label}
                    onChange={(e) =>
                      onChangeSpec({
                        ...spec,
                        nlMarkers: spec.nlMarkers.map((item, i) => (i === idx ? { ...item, label: e.target.value } : item)),
                      })
                    }
                    placeholder="Label"
                    className="flex-1 bg-transparent focus:outline-none"
                  />
                  <label className="flex items-center gap-1 text-[11px]">
                    <input
                      type="checkbox"
                      checked={m.filled}
                      onChange={(e) =>
                        onChangeSpec({
                          ...spec,
                          nlMarkers: spec.nlMarkers.map((item, i) => (i === idx ? { ...item, filled: e.target.checked } : item)),
                        })
                      }
                    />
                    Solid
                  </label>
                  <button
                    type="button"
                    onClick={() =>
                      onChangeSpec({ ...spec, nlMarkers: spec.nlMarkers.filter((_, i) => i !== idx) })
                    }
                    className="text-slate-400 hover:text-rose-500"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">Intervals</span>
                <button
                  type="button"
                  onClick={() =>
                    onChangeSpec({
                      ...spec,
                      nlIntervals: [
                        ...spec.nlIntervals,
                        { id: `ni-${Date.now()}`, start: 0, end: 3, startOpen: false, endOpen: false, color: '#0EA5E9', label: '[0, 3]' },
                      ],
                    })
                  }
                  className="flex items-center gap-1 rounded-md bg-sky-50 dark:bg-sky-950/60 px-2 py-1 text-[11px] font-medium text-sky-700 dark:text-sky-300"
                >
                  <Plus className="h-3 w-3" /> Add Interval
                </button>
              </div>
              {spec.nlIntervals.map((iv, idx) => (
                <div key={iv.id} className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-2 text-xs space-y-1.5">
                  <div className="flex items-center gap-2">
                    <input
                      type="number"
                      step="any"
                      value={iv.start}
                      onChange={(e) =>
                        onChangeSpec({
                          ...spec,
                          nlIntervals: spec.nlIntervals.map((item, i) => (i === idx ? { ...item, start: Number(e.target.value) || 0 } : item)),
                        })
                      }
                      className="w-14 font-mono-tabular rounded border border-slate-200 dark:border-slate-700 px-1.5 py-0.5"
                    />
                    <span className="text-slate-400">to</span>
                    <input
                      type="number"
                      step="any"
                      value={iv.end}
                      onChange={(e) =>
                        onChangeSpec({
                          ...spec,
                          nlIntervals: spec.nlIntervals.map((item, i) => (i === idx ? { ...item, end: Number(e.target.value) || 0 } : item)),
                        })
                      }
                      className="w-14 font-mono-tabular rounded border border-slate-200 dark:border-slate-700 px-1.5 py-0.5"
                    />
                    <input
                      type="text"
                      value={iv.label}
                      onChange={(e) =>
                        onChangeSpec({
                          ...spec,
                          nlIntervals: spec.nlIntervals.map((item, i) => (i === idx ? { ...item, label: e.target.value } : item)),
                        })
                      }
                      className="flex-1 bg-transparent focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        onChangeSpec({ ...spec, nlIntervals: spec.nlIntervals.filter((_, i) => i !== idx) })
                      }
                      className="text-slate-400 hover:text-rose-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Mode 3: Geometry */}
        {spec.mode === 'geometry' && (
          <div className="space-y-3">
            <div className="flex flex-wrap items-center gap-1.5">
              {(['triangle', 'circle', 'rectangle', 'angle', 'polygon'] as GeometryShapeItem['kind'][]).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() =>
                    onChangeSpec({
                      ...spec,
                      geoShapes: [
                        ...spec.geoShapes,
                        {
                          id: `geo-${Date.now()}`,
                          kind: k,
                          x: 60 + (spec.geoShapes.length * 140) % 440,
                          y: 120,
                          size: 110,
                          height: 95,
                          angleDeg: 45,
                          label: k.charAt(0).toUpperCase() + k.slice(1),
                          stroke: '#7C3AED',
                          fill: '#EDE9FE',
                        },
                      ],
                    })
                  }
                  className="rounded-md bg-violet-50 dark:bg-violet-950/60 px-2.5 py-1 text-[11px] font-medium capitalize text-violet-700 dark:text-violet-300 hover:bg-violet-100"
                >
                  + {k}
                </button>
              ))}
            </div>

            <div className="space-y-2">
              {spec.geoShapes.map((sh, idx) => (
                <div key={sh.id} className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-2.5 text-xs space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-semibold capitalize text-slate-700 dark:text-slate-200">
                      {sh.kind}
                    </span>
                    <input
                      type="text"
                      value={sh.label}
                      onChange={(e) =>
                        onChangeSpec({
                          ...spec,
                          geoShapes: spec.geoShapes.map((item, i) => (i === idx ? { ...item, label: e.target.value } : item)),
                        })
                      }
                      className="flex-1 rounded border border-slate-200 dark:border-slate-700 bg-transparent px-2 py-0.5"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        onChangeSpec({ ...spec, geoShapes: spec.geoShapes.filter((_, i) => i !== idx) })
                      }
                      className="text-slate-400 hover:text-rose-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <span className="text-[10px] text-slate-400">X</span>
                      <input
                        type="number"
                        value={sh.x}
                        onChange={(e) =>
                          onChangeSpec({
                            ...spec,
                            geoShapes: spec.geoShapes.map((item, i) => (i === idx ? { ...item, x: Number(e.target.value) || 0 } : item)),
                          })
                        }
                        className="w-full rounded border border-slate-200 dark:border-slate-700 px-1.5 py-0.5 font-mono-tabular"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400">Y</span>
                      <input
                        type="number"
                        value={sh.y}
                        onChange={(e) =>
                          onChangeSpec({
                            ...spec,
                            geoShapes: spec.geoShapes.map((item, i) => (i === idx ? { ...item, y: Number(e.target.value) || 0 } : item)),
                          })
                        }
                        className="w-full rounded border border-slate-200 dark:border-slate-700 px-1.5 py-0.5 font-mono-tabular"
                      />
                    </div>
                    <div>
                      <span className="text-[10px] text-slate-400">{sh.kind === 'angle' ? 'Degrees' : 'Size'}</span>
                      <input
                        type="number"
                        value={sh.kind === 'angle' ? sh.angleDeg || 45 : sh.size}
                        onChange={(e) =>
                          onChangeSpec({
                            ...spec,
                            geoShapes: spec.geoShapes.map((item, i) =>
                              i === idx
                                ? sh.kind === 'angle'
                                  ? { ...item, angleDeg: Number(e.target.value) || 45 }
                                  : { ...item, size: Math.max(30, Number(e.target.value) || 80) }
                                : item
                            ),
                          })
                        }
                        className="w-full rounded border border-slate-200 dark:border-slate-700 px-1.5 py-0.5 font-mono-tabular"
                      />
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Mode 4: Matrix */}
        {spec.mode === 'matrix' && (
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-2 text-xs">
              <div>
                <span className="block text-[10px] text-slate-500">Prefix</span>
                <input
                  type="text"
                  value={spec.matrixLabel}
                  onChange={(e) => onChangeSpec({ ...spec, matrixLabel: e.target.value })}
                  className="w-full rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1"
                />
              </div>
              <div>
                <span className="block text-[10px] text-slate-500">Rows (1-5)</span>
                <input
                  type="number"
                  min={1}
                  max={5}
                  value={spec.matrixRows}
                  onChange={(e) => resizeMatrix(Number(e.target.value), spec.matrixCols)}
                  className="w-full rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 font-mono-tabular"
                />
              </div>
              <div>
                <span className="block text-[10px] text-slate-500">Cols (1-5)</span>
                <input
                  type="number"
                  min={1}
                  max={5}
                  value={spec.matrixCols}
                  onChange={(e) => resizeMatrix(spec.matrixRows, Number(e.target.value))}
                  className="w-full rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1 font-mono-tabular"
                />
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-600 dark:text-slate-400">Brackets:</span>
              {(['square', 'paren', 'bars'] as const).map((b) => (
                <button
                  key={b}
                  type="button"
                  onClick={() => onChangeSpec({ ...spec, matrixBrackets: b })}
                  className={`rounded-md border px-2.5 py-1 capitalize ${
                    spec.matrixBrackets === b
                      ? 'border-violet-500 bg-violet-50 text-violet-800 dark:bg-violet-950/60 dark:text-violet-200'
                      : 'border-slate-200 dark:border-slate-700'
                  }`}
                >
                  {b === 'square' ? '[ ]' : b === 'paren' ? '( )' : '| | Det'}
                </button>
              ))}
            </div>

            <div className="space-y-1.5">
              {Array.from({ length: spec.matrixRows }).map((_, r) => (
                <div key={r} className="flex items-center gap-1.5">
                  {Array.from({ length: spec.matrixCols }).map((__, c) => (
                    <input
                      key={`${r}-${c}`}
                      type="text"
                      value={spec.matrixValues?.[r]?.[c] ?? '0'}
                      onChange={(e) => {
                        const next = spec.matrixValues.map((row, rIdx) =>
                          rIdx === r ? row.map((v, cIdx) => (cIdx === c ? e.target.value : v)) : row
                        );
                        onChangeSpec({ ...spec, matrixValues: next });
                      }}
                      className="w-14 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1.5 text-center font-mono-tabular text-xs text-slate-900 dark:text-slate-100"
                    />
                  ))}
                </div>
              ))}
            </div>
          </div>
        )}

        <div>
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
            Caption Below Visual (Optional)
          </label>
          <input
            type="text"
            value={caption}
            onChange={(e) => onChangeCaption(e.target.value)}
            placeholder="e.g. Figure 2.1 — Transformation Matrix"
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-sm text-slate-900 dark:text-slate-100 focus:border-violet-400 focus:outline-none"
          />
        </div>
      </div>

      {/* Right Preview */}
      <div className="lg:col-span-7 flex flex-col">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
            Live Preview
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => exportVisualAsPng(spec, caption, spec.title || 'math-visual')}
              className="flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50"
            >
              <Download className="h-3.5 w-3.5" /> PNG
            </button>
            <button
              type="button"
              onClick={() => exportVisualAsSvg(spec, caption, spec.title || 'math-visual')}
              className="flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50"
            >
              <Download className="h-3.5 w-3.5" /> SVG
            </button>
          </div>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900/50 p-4 min-h-[320px]">
          <div className="w-full max-w-[680px] aspect-[680/420] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <MathSvgRenderer spec={spec} idSuffix="preview-math" />
          </div>
          {caption.trim() && (
            <p className="mt-2 text-xs font-medium text-slate-600 dark:text-slate-300">
              {caption}
            </p>
          )}
        </div>
      </div>
    </div>
  );
};
