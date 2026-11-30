import React, { useState } from 'react';
import { ClipboardPaste, Download, Plus, Trash2, X } from 'lucide-react';
import { ChartKind, ChartSpec, GraphKind, GraphSpec } from '../../types/visual';
import { exportVisualAsPng, exportVisualAsSvg } from '../../utils/visualExport';
import { RechartsGraphChartRenderer } from './RechartsGraphChartRenderer';

interface GraphChartEditorProps {
  mode: 'graph' | 'chart';
  spec: GraphSpec | ChartSpec;
  caption: string;
  onChangeSpec: (next: GraphSpec | ChartSpec) => void;
  onChangeCaption: (cap: string) => void;
}

const GRAPH_TYPES: { id: GraphKind; label: string }[] = [
  { id: 'xy', label: 'X-Y Axis' },
  { id: 'line', label: 'Line Graph' },
  { id: 'bar', label: 'Bar Graph' },
  { id: 'pie', label: 'Pie Chart' },
  { id: 'scatter', label: 'Scatter Plot' },
  { id: 'histogram', label: 'Histogram' },
  { id: 'frequency', label: 'Frequency Dist.' },
  { id: 'function', label: 'Math Function' },
  { id: 'coordinate', label: 'Coordinate Geo.' },
];

const CHART_TYPES: { id: ChartKind; label: string }[] = [
  { id: 'vertical-bar', label: 'Vertical Bar' },
  { id: 'horizontal-bar', label: 'Horizontal Bar' },
  { id: 'stacked-bar', label: 'Stacked Bar' },
  { id: 'line', label: 'Line Chart' },
  { id: 'pie', label: 'Pie Chart' },
  { id: 'doughnut', label: 'Doughnut Chart' },
  { id: 'area', label: 'Area Chart' },
  { id: 'comparison', label: 'Comparison' },
];

const SERIES_PALETTE = ['#8B5CF6', '#F472B6', '#38BDF8', '#34D399', '#FBBF24', '#FB7185'];

export const GraphChartEditor: React.FC<GraphChartEditorProps> = ({
  mode,
  spec,
  caption,
  onChangeSpec,
  onChangeCaption,
}) => {
  const [pasteOpen, setPasteOpen] = useState(false);
  const [pasteText, setPasteText] = useState(
    'Category\tSeries 1\tSeries 2\nQ1\t42\t55\nQ2\t64\t70\nQ3\t58\t79\nQ4\t82\t91'
  );

  const isGraph = spec.tool === 'graph';
  const isFunctionGraph = isGraph && spec.kind === 'function';
  const isCoordinateGraph = isGraph && spec.kind === 'coordinate';
  const isTabular = !isFunctionGraph && !isCoordinateGraph;

  const handleAddRow = () => {
    const nextIdx = spec.categories.length + 1;
    const nextCats = [...spec.categories, isGraph && (spec.kind === 'xy' || spec.kind === 'scatter') ? String(nextIdx) : `Item ${nextIdx}`];
    const nextSeries = spec.series.map((s) => ({
      ...s,
      values: [...s.values, 10],
    }));
    onChangeSpec({ ...spec, categories: nextCats, series: nextSeries });
  };

  const handleRemoveRow = (rIdx: number) => {
    if (spec.categories.length <= 1) return;
    onChangeSpec({
      ...spec,
      categories: spec.categories.filter((_, i) => i !== rIdx),
      series: spec.series.map((s) => ({
        ...s,
        values: s.values.filter((_, i) => i !== rIdx),
      })),
    });
  };

  const handleAddSeries = () => {
    const idx = spec.series.length;
    onChangeSpec({
      ...spec,
      series: [
        ...spec.series,
        {
          id: `ser-${Date.now()}`,
          name: `Series ${idx + 1}`,
          color: SERIES_PALETTE[idx % SERIES_PALETTE.length],
          values: spec.categories.map(() => 15),
        },
      ],
    });
  };

  const handleRemoveSeries = (sIdx: number) => {
    if (spec.series.length <= 1) return;
    onChangeSpec({
      ...spec,
      series: spec.series.filter((_, i) => i !== sIdx),
    });
  };

  const handleApplySpreadsheetPaste = () => {
    const lines = pasteText
      .trim()
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter(Boolean);
    if (lines.length < 2) return;

    const delimiter = lines[0].includes('\t') ? '\t' : ',';
    const rows = lines.map((line) => line.split(delimiter).map((c) => c.trim()));
    const firstRowNumeric = !Number.isNaN(Number(rows[0][1]));

    const startRow = firstRowNumeric ? 0 : 1;
    const colCount = Math.max(2, rows[0].length);
    const categories = rows.slice(startRow).map((r) => r[0] || '');

    const nextSeries = Array.from({ length: colCount - 1 }).map((_, cIdx) => {
      const colName = !firstRowNumeric && rows[0][cIdx + 1] ? rows[0][cIdx + 1] : `Series ${cIdx + 1}`;
      return {
        id: `sp-${Date.now()}-${cIdx}`,
        name: colName,
        color: SERIES_PALETTE[cIdx % SERIES_PALETTE.length],
        values: rows.slice(startRow).map((r) => {
          const v = Number(r[cIdx + 1]);
          return Number.isFinite(v) ? v : 0;
        }),
      };
    });

    onChangeSpec({
      ...spec,
      categories,
      series: nextSeries,
    });
    setPasteOpen(false);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 h-full">
      {/* Left Controls */}
      <div className="lg:col-span-5 space-y-5 overflow-y-auto pr-1">
        {/* Kind Selector */}
        <div>
          <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-2">
            {mode === 'graph' ? 'Graph Type' : 'Chart Type'}
          </label>
          <div className="grid grid-cols-3 gap-1.5">
            {(mode === 'graph' ? GRAPH_TYPES : CHART_TYPES).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() =>
                  onChangeSpec({ ...spec, kind: opt.id } as GraphSpec | ChartSpec)
                }
                className={`rounded-lg border px-2.5 py-2 text-xs font-medium text-left transition-colors ${
                  spec.kind === opt.id
                    ? 'border-violet-500 bg-violet-50 text-violet-800 dark:bg-violet-950/60 dark:text-violet-200'
                    : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        {/* Title & Axis Labels */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          <div className="sm:col-span-2">
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
              Title
            </label>
            <input
              type="text"
              value={spec.title}
              onChange={(e) => onChangeSpec({ ...spec, title: e.target.value })}
              placeholder="Chart title..."
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-sm text-slate-900 dark:text-slate-100 focus:border-violet-400 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
              X-Axis Label
            </label>
            <input
              type="text"
              value={spec.xLabel}
              onChange={(e) => onChangeSpec({ ...spec, xLabel: e.target.value })}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-sm text-slate-900 dark:text-slate-100 focus:border-violet-400 focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
              Y-Axis Label
            </label>
            <input
              type="text"
              value={spec.yLabel}
              onChange={(e) => onChangeSpec({ ...spec, yLabel: e.target.value })}
              className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-sm text-slate-900 dark:text-slate-100 focus:border-violet-400 focus:outline-none"
            />
          </div>
        </div>

        {/* Tabular Data Editor */}
        {isTabular && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Data Table
              </span>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setPasteOpen(true)}
                  className="flex items-center gap-1 rounded-md border border-slate-200 dark:border-slate-700 px-2 py-1 text-[11px] font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
                >
                  <ClipboardPaste className="h-3 w-3" />
                  Paste Spreadsheet
                </button>
                <button
                  type="button"
                  onClick={handleAddSeries}
                  className="rounded-md bg-violet-50 dark:bg-violet-950/60 px-2 py-1 text-[11px] font-medium text-violet-700 dark:text-violet-300 hover:bg-violet-100"
                >
                  + Series
                </button>
                <button
                  type="button"
                  onClick={handleAddRow}
                  className="rounded-md bg-pink-50 dark:bg-pink-950/50 px-2 py-1 text-[11px] font-medium text-pink-700 dark:text-pink-300 hover:bg-pink-100"
                >
                  + Row
                </button>
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900">
              <table className="w-full text-xs">
                <thead>
                  <tr className="border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70">
                    <th className="px-2 py-1.5 text-left font-medium text-slate-600 dark:text-slate-300">
                      {isGraph && (spec.kind === 'xy' || spec.kind === 'scatter') ? 'X' : 'Label'}
                    </th>
                    {spec.series.map((s, sIdx) => (
                      <th key={s.id} className="px-2 py-1.5 text-left">
                        <div className="flex items-center gap-1">
                          <input
                            type="color"
                            value={s.color}
                            onChange={(e) => {
                              const next = spec.series.map((item, i) =>
                                i === sIdx ? { ...item, color: e.target.value } : item
                              );
                              onChangeSpec({ ...spec, series: next });
                            }}
                            className="h-4 w-4 cursor-pointer rounded border-0 bg-transparent p-0 shrink-0"
                          />
                          <input
                            type="text"
                            value={s.name}
                            onChange={(e) => {
                              const next = spec.series.map((item, i) =>
                                i === sIdx ? { ...item, name: e.target.value } : item
                              );
                              onChangeSpec({ ...spec, series: next });
                            }}
                            className="w-20 bg-transparent font-medium text-slate-800 dark:text-slate-100 focus:outline-none"
                          />
                          {spec.series.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveSeries(sIdx)}
                              className="text-slate-400 hover:text-rose-500"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          )}
                        </div>
                      </th>
                    ))}
                    <th className="w-7" />
                  </tr>
                </thead>
                <tbody>
                  {spec.categories.map((cat, rIdx) => (
                    <tr
                      key={rIdx}
                      className="border-b last:border-b-0 border-slate-100 dark:border-slate-800"
                    >
                      <td className="px-2 py-1">
                        <input
                          type="text"
                          value={cat}
                          onChange={(e) => {
                            const nextCats = spec.categories.map((c, i) =>
                              i === rIdx ? e.target.value : c
                            );
                            onChangeSpec({ ...spec, categories: nextCats });
                          }}
                          className="w-20 bg-transparent text-slate-800 dark:text-slate-100 focus:outline-none"
                        />
                      </td>
                      {spec.series.map((s, sIdx) => (
                        <td key={s.id} className="px-2 py-1">
                          <input
                            type="number"
                            step="any"
                            value={s.values[rIdx] ?? 0}
                            onChange={(e) => {
                              const val = Number(e.target.value);
                              const nextSeries = spec.series.map((item, i) =>
                                i === sIdx
                                  ? {
                                      ...item,
                                      values: item.values.map((v, vi) =>
                                        vi === rIdx ? (Number.isFinite(val) ? val : 0) : v
                                      ),
                                    }
                                  : item
                              );
                              onChangeSpec({ ...spec, series: nextSeries });
                            }}
                            className="w-16 font-mono-tabular bg-transparent text-slate-800 dark:text-slate-100 focus:outline-none"
                          />
                        </td>
                      ))}
                      <td className="px-1 py-1 text-center">
                        <button
                          type="button"
                          disabled={spec.categories.length <= 1}
                          onClick={() => handleRemoveRow(rIdx)}
                          className="text-slate-400 hover:text-rose-500 disabled:opacity-30"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Mathematical Function Inputs */}
        {isFunctionGraph && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Functions (e.g. x^2 - 2, 2*sin(x))
              </span>
              <button
                type="button"
                onClick={() =>
                  onChangeSpec({
                    ...spec,
                    functions: [
                      ...spec.functions,
                      {
                        id: `fn-${Date.now()}`,
                        expr: 'x + 1',
                        color: SERIES_PALETTE[spec.functions.length % SERIES_PALETTE.length],
                        label: 'h(x) = x + 1',
                      },
                    ],
                  })
                }
                className="flex items-center gap-1 rounded-md bg-violet-50 dark:bg-violet-950/60 px-2 py-1 text-[11px] font-medium text-violet-700 dark:text-violet-300"
              >
                <Plus className="h-3 w-3" /> Add Function
              </button>
            </div>
            <div className="space-y-2">
              {spec.functions.map((fn, idx) => (
                <div key={fn.id} className="flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 p-2 bg-white dark:bg-slate-900">
                  <input
                    type="color"
                    value={fn.color}
                    onChange={(e) => {
                      const next = spec.functions.map((f, i) =>
                        i === idx ? { ...f, color: e.target.value } : f
                      );
                      onChangeSpec({ ...spec, functions: next });
                    }}
                    className="h-6 w-6 cursor-pointer rounded border-0 p-0 shrink-0"
                  />
                  <input
                    type="text"
                    value={fn.expr}
                    onChange={(e) => {
                      const next = spec.functions.map((f, i) =>
                        i === idx ? { ...f, expr: e.target.value, label: `y = ${e.target.value}` } : f
                      );
                      onChangeSpec({ ...spec, functions: next });
                    }}
                    placeholder="x^2"
                    className="flex-1 font-mono-tabular text-xs bg-transparent text-slate-900 dark:text-slate-100 focus:outline-none"
                  />
                  {spec.functions.length > 1 && (
                    <button
                      type="button"
                      onClick={() =>
                        onChangeSpec({
                          ...spec,
                          functions: spec.functions.filter((_, i) => i !== idx),
                        })
                      }
                      className="text-slate-400 hover:text-rose-500"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Coordinate Geometry Points */}
        {isCoordinateGraph && (
          <div className="space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                Coordinate Points (x, y)
              </span>
              <button
                type="button"
                onClick={() =>
                  onChangeSpec({
                    ...spec,
                    points: [
                      ...spec.points,
                      {
                        id: `pt-${Date.now()}`,
                        x: 0,
                        y: 0,
                        label: String.fromCharCode(65 + (spec.points.length % 26)),
                        color: SERIES_PALETTE[spec.points.length % SERIES_PALETTE.length],
                      },
                    ],
                  })
                }
                className="flex items-center gap-1 rounded-md bg-violet-50 dark:bg-violet-950/60 px-2 py-1 text-[11px] font-medium text-violet-700 dark:text-violet-300"
              >
                <Plus className="h-3 w-3" /> Add Point
              </button>
            </div>
            <div className="space-y-1.5">
              {spec.points.map((pt, idx) => (
                <div key={pt.id} className="flex items-center gap-2 rounded-lg border border-slate-200 dark:border-slate-700 p-2 bg-white dark:bg-slate-900 text-xs">
                  <input
                    type="color"
                    value={pt.color}
                    onChange={(e) => {
                      const next = spec.points.map((p, i) =>
                        i === idx ? { ...p, color: e.target.value } : p
                      );
                      onChangeSpec({ ...spec, points: next });
                    }}
                    className="h-5 w-5 rounded border-0 p-0"
                  />
                  <input
                    type="text"
                    value={pt.label}
                    onChange={(e) => {
                      const next = spec.points.map((p, i) =>
                        i === idx ? { ...p, label: e.target.value } : p
                      );
                      onChangeSpec({ ...spec, points: next });
                    }}
                    placeholder="Label"
                    className="w-12 bg-transparent font-semibold text-slate-900 dark:text-slate-100 focus:outline-none"
                  />
                  <span className="text-slate-400">x:</span>
                  <input
                    type="number"
                    step="any"
                    value={pt.x}
                    onChange={(e) => {
                      const next = spec.points.map((p, i) =>
                        i === idx ? { ...p, x: Number(e.target.value) || 0 } : p
                      );
                      onChangeSpec({ ...spec, points: next });
                    }}
                    className="w-14 font-mono-tabular bg-transparent text-slate-900 dark:text-slate-100 focus:outline-none"
                  />
                  <span className="text-slate-400">y:</span>
                  <input
                    type="number"
                    step="any"
                    value={pt.y}
                    onChange={(e) => {
                      const next = spec.points.map((p, i) =>
                        i === idx ? { ...p, y: Number(e.target.value) || 0 } : p
                      );
                      onChangeSpec({ ...spec, points: next });
                    }}
                    className="w-14 font-mono-tabular bg-transparent text-slate-900 dark:text-slate-100 focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() =>
                      onChangeSpec({
                        ...spec,
                        points: spec.points.filter((_, i) => i !== idx),
                      })
                    }
                    className="ml-auto text-slate-400 hover:text-rose-500"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
            <div className="flex items-center gap-4 text-xs text-slate-700 dark:text-slate-300">
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={spec.connectPoints}
                  onChange={(e) => onChangeSpec({ ...spec, connectPoints: e.target.checked })}
                />
                Connect points
              </label>
              <label className="flex items-center gap-1.5 cursor-pointer">
                <input
                  type="checkbox"
                  checked={spec.closePolygon}
                  onChange={(e) => onChangeSpec({ ...spec, closePolygon: e.target.checked })}
                />
                Close polygon
              </label>
            </div>
          </div>
        )}

        {/* Style & Axis Options */}
        <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-3 space-y-3 bg-slate-50/60 dark:bg-slate-900/40">
          <div className="flex flex-wrap items-center gap-4 text-xs text-slate-700 dark:text-slate-300">
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={spec.showGrid}
                onChange={(e) => onChangeSpec({ ...spec, showGrid: e.target.checked })}
              />
              Grid lines
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={spec.showLegend}
                onChange={(e) => onChangeSpec({ ...spec, showLegend: e.target.checked })}
              />
              Legend
            </label>
            <label className="flex items-center gap-1.5 cursor-pointer">
              <input
                type="checkbox"
                checked={spec.showValues}
                onChange={(e) => onChangeSpec({ ...spec, showValues: e.target.checked })}
              />
              Value labels
            </label>
          </div>

          {isGraph && (
            <>
              <div className="flex items-center justify-between gap-3 text-xs">
                <span className="text-slate-600 dark:text-slate-400">Line Thickness</span>
                <input
                  type="range"
                  min={1.5}
                  max={5}
                  step={0.5}
                  value={spec.lineWidth}
                  onChange={(e) => onChangeSpec({ ...spec, lineWidth: Number(e.target.value) })}
                  className="w-32 accent-violet-600"
                />
              </div>

              {!isFunctionGraph && !isCoordinateGraph && (
                <label className="flex items-center gap-1.5 text-xs text-slate-700 dark:text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={spec.autoScale}
                    onChange={(e) => onChangeSpec({ ...spec, autoScale: e.target.checked })}
                  />
                  Auto axis scale
                </label>
              )}

              {(!spec.autoScale || isFunctionGraph || isCoordinateGraph) && (
                <div className="grid grid-cols-4 gap-2 text-xs">
                  <div>
                    <span className="block text-[10px] text-slate-500">X Min</span>
                    <input
                      type="number"
                      value={spec.xMin}
                      onChange={(e) => onChangeSpec({ ...spec, xMin: Number(e.target.value) })}
                      className="w-full rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-1.5 py-1 font-mono-tabular"
                    />
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-500">X Max</span>
                    <input
                      type="number"
                      value={spec.xMax}
                      onChange={(e) => onChangeSpec({ ...spec, xMax: Number(e.target.value) })}
                      className="w-full rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-1.5 py-1 font-mono-tabular"
                    />
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-500">Y Min</span>
                    <input
                      type="number"
                      value={spec.yMin}
                      onChange={(e) => onChangeSpec({ ...spec, yMin: Number(e.target.value) })}
                      className="w-full rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-1.5 py-1 font-mono-tabular"
                    />
                  </div>
                  <div>
                    <span className="block text-[10px] text-slate-500">Y Max</span>
                    <input
                      type="number"
                      value={spec.yMax}
                      onChange={(e) => onChangeSpec({ ...spec, yMax: Number(e.target.value) })}
                      className="w-full rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-1.5 py-1 font-mono-tabular"
                    />
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Caption */}
        <div>
          <label className="block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1">
            Caption Below Visual (Optional)
          </label>
          <input
            type="text"
            value={caption}
            onChange={(e) => onChangeCaption(e.target.value)}
            placeholder="e.g. Figure 1.2 — Lab measurements"
            className="w-full rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-1.5 text-sm text-slate-900 dark:text-slate-100 focus:border-violet-400 focus:outline-none"
          />
        </div>
      </div>

      {/* Right Live Preview */}
      <div className="lg:col-span-7 flex flex-col">
        <div className="flex items-center justify-between mb-2">
          <span className="text-xs font-semibold text-slate-600 dark:text-slate-400">
            Live Preview
          </span>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => exportVisualAsPng(spec, caption, spec.title || 'graph')}
              className="flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50"
            >
              <Download className="h-3.5 w-3.5" /> PNG
            </button>
            <button
              type="button"
              onClick={() => exportVisualAsSvg(spec, caption, spec.title || 'graph')}
              className="flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50"
            >
              <Download className="h-3.5 w-3.5" /> SVG
            </button>
          </div>
        </div>

        <div className="flex-1 flex flex-col items-center justify-center rounded-2xl border border-slate-200 dark:border-slate-800 bg-slate-100/70 dark:bg-slate-900/50 p-4 min-h-[320px]">
          <div className="w-full max-w-[680px] aspect-[680/420] overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <RechartsGraphChartRenderer
              spec={spec}
              interactive={true}
              width={680}
              height={420}
              idSuffix="preview-gc"
            />
          </div>
          {caption.trim() && (
            <p className="mt-2 text-xs font-medium text-slate-600 dark:text-slate-300">
              {caption}
            </p>
          )}
        </div>
      </div>

      {/* Paste Spreadsheet Modal */}
      {pasteOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
          onClick={() => setPasteOpen(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl border border-slate-200 dark:border-slate-700 bg-white dark:bg-[#1E1B29] p-5 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="font-display text-lg font-semibold text-slate-900 dark:text-slate-100">
              Paste Spreadsheet Data (CSV / TSV)
            </h3>
            <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
              Copy cells directly from Excel, Google Sheets, or CSV and paste below.
            </p>
            <textarea
              rows={7}
              value={pasteText}
              onChange={(e) => setPasteText(e.target.value)}
              className="mt-3 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 p-3 font-mono-tabular text-xs text-slate-900 dark:text-slate-100 focus:border-violet-400 focus:outline-none"
            />
            <div className="mt-4 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPasteOpen(false)}
                className="rounded-lg border border-slate-200 dark:border-slate-700 px-3.5 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-300"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleApplySpreadsheetPaste}
                className="rounded-lg bg-violet-600 px-4 py-1.5 text-xs font-medium text-white hover:bg-violet-700"
              >
                Import Data
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
