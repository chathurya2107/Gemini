import React, { useEffect, useState } from 'react';
import {
  BarChart3,
  Check,
  Compass,
  Cpu,
  LineChart,
  Shapes,
  X,
} from 'lucide-react';
import { ChartSpec, DiagramSpec, GraphSpec, MathSpec, VisualSpec } from '../../types/visual';
import { DiagramEditor } from './DiagramEditor';
import {
  createDefaultChartSpec,
  createDefaultGraphSpec,
  createDefaultMathSpec,
  DIAGRAM_PRESETS,
  ENGINEERING_PRESETS,
} from './DiagramTemplates';
import { GraphChartEditor } from './GraphChartEditor';
import { MathVisualizerEditor } from './MathVisualizerEditor';

export type VisualStudioTab = 'graph' | 'chart' | 'diagram' | 'math' | 'engineering';

interface VisualStudioProps {
  initialSpec?: VisualSpec | null;
  initialCaption?: string;
  isEditingExisting: boolean;
  onInsertOrUpdate: (spec: VisualSpec, caption: string) => void;
  onCancel: () => void;
}

const TABS: { id: VisualStudioTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
  { id: 'graph', label: 'Graph Maker', icon: LineChart },
  { id: 'chart', label: 'Chart Maker', icon: BarChart3 },
  { id: 'diagram', label: 'Diagram Maker', icon: Shapes },
  { id: 'math', label: 'Math Visualizer', icon: Compass },
  { id: 'engineering', label: 'Engineering Maker', icon: Cpu },
];

export const VisualStudio: React.FC<VisualStudioProps> = ({
  initialSpec,
  initialCaption = '',
  isEditingExisting,
  onInsertOrUpdate,
  onCancel,
}) => {
  const [activeTab, setActiveTab] = useState<VisualStudioTab>('graph');
  const [graphSpec, setGraphSpec] = useState<GraphSpec>(() => createDefaultGraphSpec());
  const [chartSpec, setChartSpec] = useState<ChartSpec>(() => createDefaultChartSpec());
  const [diagramSpec, setDiagramSpec] = useState<DiagramSpec>(() =>
    JSON.parse(JSON.stringify(DIAGRAM_PRESETS[0].spec))
  );
  const [mathSpec, setMathSpec] = useState<MathSpec>(() => createDefaultMathSpec());
  const [engSpec, setEngSpec] = useState<DiagramSpec>(() =>
    JSON.parse(JSON.stringify(ENGINEERING_PRESETS[0].spec))
  );
  const [caption, setCaption] = useState(initialCaption);

  useEffect(() => {
    setCaption(initialCaption);
    if (!initialSpec) return;
    if (initialSpec.tool === 'graph') {
      setActiveTab('graph');
      setGraphSpec(JSON.parse(JSON.stringify(initialSpec)));
    } else if (initialSpec.tool === 'chart') {
      setActiveTab('chart');
      setChartSpec(JSON.parse(JSON.stringify(initialSpec)));
    } else if (initialSpec.tool === 'math') {
      setActiveTab('math');
      setMathSpec(JSON.parse(JSON.stringify(initialSpec)));
    } else if (initialSpec.tool === 'engineering') {
      setActiveTab('engineering');
      setEngSpec(JSON.parse(JSON.stringify(initialSpec)));
    } else {
      setActiveTab('diagram');
      setDiagramSpec(JSON.parse(JSON.stringify(initialSpec)));
    }
  }, [initialSpec, initialCaption]);

  const getActiveSpec = (): VisualSpec => {
    switch (activeTab) {
      case 'graph':
        return graphSpec;
      case 'chart':
        return chartSpec;
      case 'diagram':
        return diagramSpec;
      case 'math':
        return mathSpec;
      case 'engineering':
        return engSpec;
    }
  };

  return (
    <div className="flex flex-1 min-h-0 flex-col bg-[#FAF8FC] dark:bg-[#13111A]">
      {/* Visual Studio Header Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 dark:border-slate-800 bg-white dark:bg-[#191622] px-4 py-2.5">
        <div className="flex items-center gap-1 overflow-x-auto">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 ${
                  active
                    ? 'bg-violet-100 text-violet-800 dark:bg-violet-950/70 dark:text-violet-200'
                    : 'text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800'
                }`}
              >
                <Icon className="h-3.5 w-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onCancel}
            className="flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-700 px-3 py-1.5 text-xs font-medium text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 whitespace-nowrap"
          >
            <X className="h-3.5 w-3.5" />
            Back to Page
          </button>
          <button
            type="button"
            onClick={() => onInsertOrUpdate(getActiveSpec(), caption)}
            className="flex items-center gap-1.5 rounded-lg bg-violet-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-violet-700 transition-colors whitespace-nowrap"
          >
            <Check className="h-3.5 w-3.5" />
            {isEditingExisting ? 'Update Visual on Page' : 'Insert Into Notebook Page'}
          </button>
        </div>
      </div>

      {/* Studio Workspace Content */}
      <div className="flex-1 overflow-y-auto p-4 sm:p-6">
        <div className="mx-auto max-w-6xl h-full">
          {activeTab === 'graph' && (
            <GraphChartEditor
              mode="graph"
              spec={graphSpec}
              caption={caption}
              onChangeSpec={(s) => setGraphSpec(s as GraphSpec)}
              onChangeCaption={setCaption}
            />
          )}
          {activeTab === 'chart' && (
            <GraphChartEditor
              mode="chart"
              spec={chartSpec}
              caption={caption}
              onChangeSpec={(s) => setChartSpec(s as ChartSpec)}
              onChangeCaption={setCaption}
            />
          )}
          {activeTab === 'diagram' && (
            <DiagramEditor
              mode="diagram"
              spec={diagramSpec}
              caption={caption}
              onChangeSpec={setDiagramSpec}
              onChangeCaption={setCaption}
            />
          )}
          {activeTab === 'math' && (
            <MathVisualizerEditor
              spec={mathSpec}
              caption={caption}
              onChangeSpec={setMathSpec}
              onChangeCaption={setCaption}
            />
          )}
          {activeTab === 'engineering' && (
            <DiagramEditor
              mode="engineering"
              spec={engSpec}
              caption={caption}
              onChangeSpec={setEngSpec}
              onChangeCaption={setCaption}
            />
          )}
        </div>
      </div>
    </div>
  );
};
