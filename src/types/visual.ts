export type GraphKind =
  | 'xy'
  | 'line'
  | 'bar'
  | 'pie'
  | 'scatter'
  | 'histogram'
  | 'frequency'
  | 'function'
  | 'coordinate';

export type ChartKind =
  | 'vertical-bar'
  | 'horizontal-bar'
  | 'stacked-bar'
  | 'line'
  | 'pie'
  | 'doughnut'
  | 'area'
  | 'comparison';

export interface DataSeries {
  id: string;
  name: string;
  color: string;
  values: number[];
}

export interface GraphSpec {
  tool: 'graph';
  kind: GraphKind;
  title: string;
  xLabel: string;
  yLabel: string;
  categories: string[]; // labels or X values as strings
  series: DataSeries[];
  lineWidth: number;
  showGrid: boolean;
  showLegend: boolean;
  showValues: boolean;
  autoScale: boolean;
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
  // For function graph
  functions: { id: string; expr: string; color: string; label: string }[];
  // For coordinate geometry
  points: { id: string; x: number; y: number; label: string; color: string }[];
  connectPoints: boolean;
  closePolygon: boolean;
}

export interface ChartSpec {
  tool: 'chart';
  kind: ChartKind;
  title: string;
  xLabel: string;
  yLabel: string;
  categories: string[];
  series: DataSeries[];
  showGrid: boolean;
  showLegend: boolean;
  showValues: boolean;
}

export type DiagramShapeKind =
  | 'rect'
  | 'round-rect'
  | 'circle'
  | 'diamond'
  | 'parallelogram'
  | 'cylinder'
  | 'triangle'
  | 'pill'
  | 'text'
  | 'venn'
  // Engineering & CS shapes
  | 'gate-and'
  | 'gate-or'
  | 'gate-not'
  | 'gate-nand'
  | 'gate-xor'
  | 'elec-resistor'
  | 'elec-capacitor'
  | 'elec-battery'
  | 'elec-ground'
  | 'elec-bulb'
  | 'elec-switch'
  | 'ds-linked-node'
  | 'ds-array-cell';

export interface DiagramNode {
  id: string;
  shape: DiagramShapeKind;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation: number;
  text: string;
  subText?: string;
  fill: string;
  stroke: string;
  strokeWidth: number;
  dashed?: boolean;
  textColor: string;
  fontSize: number;
  groupId?: string;
}

export interface DiagramEdge {
  id: string;
  fromId: string;
  toId: string;
  label?: string;
  color: string;
  width: number;
  dashed?: boolean;
  arrow: 'end' | 'both' | 'none';
  style: 'straight' | 'curved' | 'elbow';
}

export interface DiagramSpec {
  tool: 'diagram' | 'engineering';
  presetName?: string;
  canvasWidth: number;
  canvasHeight: number;
  showGrid: boolean;
  nodes: DiagramNode[];
  edges: DiagramEdge[];
}

export type MathMode = 'cartesian' | 'number-line' | 'geometry' | 'matrix';

export interface NumberLineMarker {
  id: string;
  value: number;
  label: string;
  color: string;
  filled: boolean;
}

export interface NumberLineInterval {
  id: string;
  start: number;
  end: number;
  startOpen: boolean;
  endOpen: boolean;
  color: string;
  label: string;
}

export interface GeometryShapeItem {
  id: string;
  kind: 'triangle' | 'circle' | 'rectangle' | 'angle' | 'polygon';
  x: number;
  y: number;
  size: number;
  height?: number;
  angleDeg?: number;
  label: string;
  stroke: string;
  fill: string;
}

export interface MathSpec {
  tool: 'math';
  mode: MathMode;
  title: string;
  // Cartesian
  xMin: number;
  xMax: number;
  yMin: number;
  yMax: number;
  showGrid: boolean;
  functions: { id: string; expr: string; color: string }[];
  points: { id: string; x: number; y: number; label: string; color: string }[];
  // Number line
  nlMin: number;
  nlMax: number;
  nlStep: number;
  nlMarkers: NumberLineMarker[];
  nlIntervals: NumberLineInterval[];
  // Geometry
  geoShapes: GeometryShapeItem[];
  // Matrix
  matrixLabel: string;
  matrixBrackets: 'square' | 'paren' | 'bars';
  matrixRows: number;
  matrixCols: number;
  matrixValues: string[][];
}

export type VisualSpec = GraphSpec | ChartSpec | DiagramSpec | MathSpec;
