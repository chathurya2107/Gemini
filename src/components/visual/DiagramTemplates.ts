import { ChartSpec, DiagramSpec, GraphSpec, MathSpec } from '../../types/visual';

export function createDefaultGraphSpec(): GraphSpec {
  return {
    tool: 'graph',
    kind: 'line',
    title: 'Monthly Study Hours',
    xLabel: 'Month',
    yLabel: 'Hours',
    categories: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
    series: [
      {
        id: 's1',
        name: 'Mathematics',
        color: '#8B5CF6',
        values: [18, 24, 21, 30, 28, 34],
      },
      {
        id: 's2',
        name: 'Biology',
        color: '#F472B6',
        values: [14, 17, 22, 19, 25, 29],
      },
    ],
    lineWidth: 2.5,
    showGrid: true,
    showLegend: true,
    showValues: true,
    autoScale: true,
    xMin: -6,
    xMax: 6,
    yMin: -6,
    yMax: 6,
    functions: [
      { id: 'fn1', expr: '0.5*x^2 - 2', color: '#7C3AED', label: 'f(x) = 0.5x² - 2' },
      { id: 'fn2', expr: '2*sin(x)', color: '#EC4899', label: 'g(x) = 2sin(x)' },
    ],
    points: [
      { id: 'pt1', x: -3, y: -2, label: 'A', color: '#EC4899' },
      { id: 'pt2', x: 1, y: 4, label: 'B', color: '#3B82F6' },
      { id: 'pt3', x: 4, y: -1, label: 'C', color: '#10B981' },
    ],
    connectPoints: true,
    closePolygon: true,
  };
}

export function createDefaultChartSpec(): ChartSpec {
  return {
    tool: 'chart',
    kind: 'vertical-bar',
    title: 'Quiz Scores Comparison',
    xLabel: 'Subject',
    yLabel: 'Score (%)',
    categories: ['Math', 'Chemistry', 'History', 'Literature', 'Physics'],
    series: [
      { id: 'c1', name: 'Midterm', color: '#60A5FA', values: [84, 78, 91, 88, 80] },
      { id: 'c2', name: 'Final', color: '#F472B6', values: [92, 86, 94, 90, 89] },
    ],
    showGrid: true,
    showLegend: true,
    showValues: true,
  };
}

export function createDefaultMathSpec(): MathSpec {
  return {
    tool: 'math',
    mode: 'cartesian',
    title: 'Quadratic & Linear Intersection',
    xMin: -5,
    xMax: 5,
    yMin: -4,
    yMax: 8,
    showGrid: true,
    functions: [
      { id: 'mf1', expr: 'x^2 - 1', color: '#7C3AED' },
      { id: 'mf2', expr: 'x + 1', color: '#EC4899' },
    ],
    points: [
      { id: 'mp1', x: -1, y: 0, label: '(-1, 0)', color: '#0EA5E9' },
      { id: 'mp2', x: 2, y: 3, label: '(2, 3)', color: '#0EA5E9' },
    ],
    nlMin: -5,
    nlMax: 5,
    nlStep: 1,
    nlMarkers: [
      { id: 'nm1', value: -2, label: 'x = -2', color: '#EC4899', filled: true },
      { id: 'nm2', value: 3, label: 'x = 3', color: '#7C3AED', filled: true },
    ],
    nlIntervals: [
      { id: 'ni1', start: -1, end: 4, startOpen: false, endOpen: true, color: '#0EA5E9', label: '[-1, 4)' },
    ],
    geoShapes: [
      { id: 'g1', kind: 'triangle', x: 90, y: 120, size: 140, height: 120, label: 'Right Triangle (3-4-5)', stroke: '#7C3AED', fill: '#EDE9FE' },
      { id: 'g2', kind: 'circle', x: 290, y: 120, size: 120, label: 'Circle (r = 5 cm)', stroke: '#0284C7', fill: '#E0F2FE' },
      { id: 'g3', kind: 'angle', x: 470, y: 140, size: 110, angleDeg: 60, label: 'θ = 60°', stroke: '#059669', fill: '#DCFCE7' },
    ],
    matrixLabel: 'A =',
    matrixBrackets: 'square',
    matrixRows: 3,
    matrixCols: 3,
    matrixValues: [
      ['2', '-1', '4'],
      ['0', '5', '3'],
      ['1', '7', '-2'],
    ],
  };
}

export interface DiagramPresetOption {
  id: string;
  label: string;
  spec: DiagramSpec;
}

export const DIAGRAM_PRESETS: DiagramPresetOption[] = [
  {
    id: 'flowchart',
    label: 'Flowchart',
    spec: {
      tool: 'diagram',
      presetName: 'Flowchart',
      canvasWidth: 680,
      canvasHeight: 420,
      showGrid: true,
      nodes: [
        { id: 'n1', shape: 'pill', x: 265, y: 28, width: 150, height: 46, rotation: 0, text: 'Start Review', fill: '#DCFCE7', stroke: '#16A34A', strokeWidth: 2, textColor: '#1E293B', fontSize: 13 },
        { id: 'n2', shape: 'round-rect', x: 255, y: 114, width: 170, height: 54, rotation: 0, text: 'Read Summary', fill: '#E0F2FE', stroke: '#0284C7', strokeWidth: 2, textColor: '#1E293B', fontSize: 13 },
        { id: 'n3', shape: 'diamond', x: 255, y: 208, width: 170, height: 82, rotation: 0, text: 'Understood?', fill: '#FCE7F3', stroke: '#DB2777', strokeWidth: 2, textColor: '#1E293B', fontSize: 13 },
        { id: 'n4', shape: 'round-rect', x: 485, y: 222, width: 145, height: 54, rotation: 0, text: 'Practice Quiz', fill: '#EDE9FE', stroke: '#7C3AED', strokeWidth: 2, textColor: '#1E293B', fontSize: 13 },
        { id: 'n5', shape: 'pill', x: 265, y: 334, width: 150, height: 46, rotation: 0, text: 'Revisit Notes', fill: '#FEF9C3', stroke: '#CA8A04', strokeWidth: 2, textColor: '#1E293B', fontSize: 13 },
      ],
      edges: [
        { id: 'e1', fromId: 'n1', toId: 'n2', color: '#475569', width: 2, arrow: 'end', style: 'straight' },
        { id: 'e2', fromId: 'n2', toId: 'n3', color: '#475569', width: 2, arrow: 'end', style: 'straight' },
        { id: 'e3', fromId: 'n3', toId: 'n4', label: 'Yes', color: '#16A34A', width: 2, arrow: 'end', style: 'straight' },
        { id: 'e4', fromId: 'n3', toId: 'n5', label: 'No', color: '#DB2777', width: 2, arrow: 'end', style: 'straight' },
      ],
    },
  },
  {
    id: 'mindmap',
    label: 'Mind Map',
    spec: {
      tool: 'diagram',
      presetName: 'Mind Map',
      canvasWidth: 680,
      canvasHeight: 420,
      showGrid: false,
      nodes: [
        { id: 'm0', shape: 'pill', x: 260, y: 176, width: 160, height: 64, rotation: 0, text: 'Cell Biology', fill: '#EDE9FE', stroke: '#7C3AED', strokeWidth: 2.2, textColor: '#1E293B', fontSize: 15 },
        { id: 'm1', shape: 'round-rect', x: 56, y: 66, width: 145, height: 52, rotation: 0, text: 'Mitochondria', fill: '#FCE7F3', stroke: '#DB2777', strokeWidth: 1.8, textColor: '#1E293B', fontSize: 13 },
        { id: 'm2', shape: 'round-rect', x: 478, y: 66, width: 145, height: 52, rotation: 0, text: 'Nucleus & DNA', fill: '#E0F2FE', stroke: '#0284C7', strokeWidth: 1.8, textColor: '#1E293B', fontSize: 13 },
        { id: 'm3', shape: 'round-rect', x: 56, y: 296, width: 145, height: 52, rotation: 0, text: 'Ribosomes', fill: '#DCFCE7', stroke: '#16A34A', strokeWidth: 1.8, textColor: '#1E293B', fontSize: 13 },
        { id: 'm4', shape: 'round-rect', x: 478, y: 296, width: 145, height: 52, rotation: 0, text: 'Cell Membrane', fill: '#FEF3C7', stroke: '#D97706', strokeWidth: 1.8, textColor: '#1E293B', fontSize: 13 },
      ],
      edges: [
        { id: 'me1', fromId: 'm0', toId: 'm1', label: 'ATP', color: '#DB2777', width: 2, arrow: 'end', style: 'curved' },
        { id: 'me2', fromId: 'm0', toId: 'm2', label: 'Genes', color: '#0284C7', width: 2, arrow: 'end', style: 'curved' },
        { id: 'me3', fromId: 'm0', toId: 'm3', label: 'Proteins', color: '#16A34A', width: 2, arrow: 'end', style: 'curved' },
        { id: 'me4', fromId: 'm0', toId: 'm4', label: 'Transport', color: '#D97706', width: 2, arrow: 'end', style: 'curved' },
      ],
    },
  },
  {
    id: 'venn',
    label: 'Venn Diagram',
    spec: {
      tool: 'diagram',
      presetName: 'Venn Diagram',
      canvasWidth: 680,
      canvasHeight: 420,
      showGrid: false,
      nodes: [
        { id: 'v1', shape: 'venn', x: 140, y: 80, width: 230, height: 230, rotation: 0, text: 'Set A', subText: 'Unique traits', fill: '#FBCFE8', stroke: '#DB2777', strokeWidth: 2, textColor: '#1E293B', fontSize: 15 },
        { id: 'v2', shape: 'venn', x: 300, y: 80, width: 230, height: 230, rotation: 0, text: 'Set B', subText: 'Unique traits', fill: '#BAE6FD', stroke: '#0284C7', strokeWidth: 2, textColor: '#1E293B', fontSize: 15 },
        { id: 'v3', shape: 'text', x: 280, y: 175, width: 110, height: 40, rotation: 0, text: 'A ∩ B', subText: 'Shared', fill: 'transparent', stroke: 'transparent', strokeWidth: 0, textColor: '#334155', fontSize: 14 },
      ],
      edges: [],
    },
  },
  {
    id: 'uml',
    label: 'UML Class Diagram',
    spec: {
      tool: 'diagram',
      presetName: 'UML Diagram',
      canvasWidth: 680,
      canvasHeight: 420,
      showGrid: true,
      nodes: [
        { id: 'u1', shape: 'rect', x: 245, y: 36, width: 190, height: 84, rotation: 0, text: 'Person', subText: '+ name: string', fill: '#EDE9FE', stroke: '#7C3AED', strokeWidth: 2, textColor: '#1E293B', fontSize: 14 },
        { id: 'u2', shape: 'rect', x: 90, y: 230, width: 200, height: 92, rotation: 0, text: 'Student', subText: '+ gpa: number', fill: '#E0F2FE', stroke: '#0284C7', strokeWidth: 2, textColor: '#1E293B', fontSize: 14 },
        { id: 'u3', shape: 'rect', x: 390, y: 230, width: 200, height: 92, rotation: 0, text: 'Instructor', subText: '+ department: string', fill: '#DCFCE7', stroke: '#16A34A', strokeWidth: 2, textColor: '#1E293B', fontSize: 14 },
      ],
      edges: [
        { id: 'ue1', fromId: 'u2', toId: 'u1', label: 'extends', color: '#475569', width: 2, arrow: 'end', style: 'elbow' },
        { id: 'ue2', fromId: 'u3', toId: 'u1', label: 'extends', color: '#475569', width: 2, arrow: 'end', style: 'elbow' },
      ],
    },
  },
  {
    id: 'org',
    label: 'Org / Tree Chart',
    spec: {
      tool: 'diagram',
      presetName: 'Tree Diagram',
      canvasWidth: 680,
      canvasHeight: 420,
      showGrid: true,
      nodes: [
        { id: 'o1', shape: 'round-rect', x: 255, y: 36, width: 170, height: 54, rotation: 0, text: 'Root Topic', fill: '#EDE9FE', stroke: '#7C3AED', strokeWidth: 2, textColor: '#1E293B', fontSize: 13 },
        { id: 'o2', shape: 'round-rect', x: 80, y: 165, width: 150, height: 50, rotation: 0, text: 'Branch A', fill: '#FCE7F3', stroke: '#DB2777', strokeWidth: 2, textColor: '#1E293B', fontSize: 13 },
        { id: 'o3', shape: 'round-rect', x: 450, y: 165, width: 150, height: 50, rotation: 0, text: 'Branch B', fill: '#E0F2FE', stroke: '#0284C7', strokeWidth: 2, textColor: '#1E293B', fontSize: 13 },
        { id: 'o4', shape: 'round-rect', x: 30, y: 295, width: 120, height: 48, rotation: 0, text: 'Leaf A1', fill: '#DCFCE7', stroke: '#16A34A', strokeWidth: 1.8, textColor: '#1E293B', fontSize: 12 },
        { id: 'o5', shape: 'round-rect', x: 175, y: 295, width: 120, height: 48, rotation: 0, text: 'Leaf A2', fill: '#DCFCE7', stroke: '#16A34A', strokeWidth: 1.8, textColor: '#1E293B', fontSize: 12 },
      ],
      edges: [
        { id: 'oe1', fromId: 'o1', toId: 'o2', color: '#64748B', width: 2, arrow: 'end', style: 'elbow' },
        { id: 'oe2', fromId: 'o1', toId: 'o3', color: '#64748B', width: 2, arrow: 'end', style: 'elbow' },
        { id: 'oe3', fromId: 'o2', toId: 'o4', color: '#64748B', width: 2, arrow: 'end', style: 'elbow' },
        { id: 'oe4', fromId: 'o2', toId: 'o5', color: '#64748B', width: 2, arrow: 'end', style: 'elbow' },
      ],
    },
  },
  {
    id: 'process',
    label: 'Process / Block',
    spec: {
      tool: 'diagram',
      presetName: 'Process Diagram',
      canvasWidth: 680,
      canvasHeight: 420,
      showGrid: true,
      nodes: [
        { id: 'p1', shape: 'parallelogram', x: 40, y: 165, width: 130, height: 64, rotation: 0, text: 'Input Data', fill: '#E0F2FE', stroke: '#0284C7', strokeWidth: 2, textColor: '#1E293B', fontSize: 13 },
        { id: 'p2', shape: 'rect', x: 225, y: 165, width: 140, height: 64, rotation: 0, text: 'Process Step', fill: '#EDE9FE', stroke: '#7C3AED', strokeWidth: 2, textColor: '#1E293B', fontSize: 13 },
        { id: 'p3', shape: 'cylinder', x: 420, y: 158, width: 100, height: 78, rotation: 0, text: 'Database', fill: '#DCFCE7', stroke: '#16A34A', strokeWidth: 2, textColor: '#1E293B', fontSize: 13 },
        { id: 'p4', shape: 'pill', x: 560, y: 171, width: 95, height: 52, rotation: 0, text: 'Output', fill: '#FCE7F3', stroke: '#DB2777', strokeWidth: 2, textColor: '#1E293B', fontSize: 13 },
      ],
      edges: [
        { id: 'pe1', fromId: 'p1', toId: 'p2', color: '#475569', width: 2, arrow: 'end', style: 'straight' },
        { id: 'pe2', fromId: 'p2', toId: 'p3', color: '#475569', width: 2, arrow: 'both', style: 'straight' },
        { id: 'pe3', fromId: 'p2', toId: 'p4', color: '#475569', width: 2, arrow: 'end', style: 'curved' },
      ],
    },
  },
  {
    id: 'blank',
    label: 'Blank Canvas',
    spec: {
      tool: 'diagram',
      presetName: 'Blank Canvas',
      canvasWidth: 680,
      canvasHeight: 420,
      showGrid: true,
      nodes: [],
      edges: [],
    },
  },
];

export const ENGINEERING_PRESETS: DiagramPresetOption[] = [
  {
    id: 'logic-circuit',
    label: 'Logic Gate Circuit',
    spec: {
      tool: 'engineering',
      presetName: 'Logic Gate Circuit',
      canvasWidth: 680,
      canvasHeight: 420,
      showGrid: true,
      nodes: [
        { id: 'la', shape: 'round-rect', x: 46, y: 76, width: 64, height: 40, rotation: 0, text: 'A', fill: '#E0F2FE', stroke: '#0284C7', strokeWidth: 2, textColor: '#1E293B', fontSize: 14 },
        { id: 'lb', shape: 'round-rect', x: 46, y: 148, width: 64, height: 40, rotation: 0, text: 'B', fill: '#E0F2FE', stroke: '#0284C7', strokeWidth: 2, textColor: '#1E293B', fontSize: 14 },
        { id: 'lc', shape: 'round-rect', x: 46, y: 266, width: 64, height: 40, rotation: 0, text: 'C', fill: '#FCE7F3', stroke: '#DB2777', strokeWidth: 2, textColor: '#1E293B', fontSize: 14 },
        { id: 'lg1', shape: 'gate-and', x: 210, y: 98, width: 100, height: 70, rotation: 0, text: 'AND', fill: '#EDE9FE', stroke: '#7C3AED', strokeWidth: 2, textColor: '#334155', fontSize: 12 },
        { id: 'lg2', shape: 'gate-not', x: 210, y: 256, width: 94, height: 60, rotation: 0, text: 'NOT', fill: '#FEF3C7', stroke: '#D97706', strokeWidth: 2, textColor: '#334155', fontSize: 12 },
        { id: 'lg3', shape: 'gate-or', x: 410, y: 175, width: 100, height: 70, rotation: 0, text: 'OR', fill: '#DCFCE7', stroke: '#16A34A', strokeWidth: 2, textColor: '#334155', fontSize: 12 },
        { id: 'lout', shape: 'pill', x: 565, y: 190, width: 80, height: 40, rotation: 0, text: 'Y', fill: '#DCFCE7', stroke: '#15803D', strokeWidth: 2, textColor: '#1E293B', fontSize: 14 },
      ],
      edges: [
        { id: 'le1', fromId: 'la', toId: 'lg1', color: '#334155', width: 2, arrow: 'none', style: 'elbow' },
        { id: 'le2', fromId: 'lb', toId: 'lg1', color: '#334155', width: 2, arrow: 'none', style: 'elbow' },
        { id: 'le3', fromId: 'lc', toId: 'lg2', color: '#334155', width: 2, arrow: 'none', style: 'straight' },
        { id: 'le4', fromId: 'lg1', toId: 'lg3', color: '#7C3AED', width: 2, arrow: 'none', style: 'elbow' },
        { id: 'le5', fromId: 'lg2', toId: 'lg3', color: '#D97706', width: 2, arrow: 'none', style: 'elbow' },
        { id: 'le6', fromId: 'lg3', toId: 'lout', color: '#16A34A', width: 2, arrow: 'end', style: 'straight' },
      ],
    },
  },
  {
    id: 'electrical-circuit',
    label: 'Electrical Circuit',
    spec: {
      tool: 'engineering',
      presetName: 'Electrical Circuit',
      canvasWidth: 680,
      canvasHeight: 420,
      showGrid: true,
      nodes: [
        { id: 'eb', shape: 'elec-battery', x: 70, y: 170, width: 84, height: 60, rotation: 0, text: '9V DC', fill: '#FFFFFF', stroke: '#1E293B', strokeWidth: 2, textColor: '#1E293B', fontSize: 12 },
        { id: 'es', shape: 'elec-switch', x: 215, y: 80, width: 92, height: 50, rotation: 0, text: 'Switch S1', fill: '#FFFFFF', stroke: '#0284C7', strokeWidth: 2, textColor: '#1E293B', fontSize: 12 },
        { id: 'er', shape: 'elec-resistor', x: 375, y: 78, width: 100, height: 54, rotation: 0, text: 'R = 220 Ω', fill: '#FFFFFF', stroke: '#7C3AED', strokeWidth: 2, textColor: '#1E293B', fontSize: 12 },
        { id: 'el', shape: 'elec-bulb', x: 525, y: 170, width: 76, height: 64, rotation: 0, text: 'Load / LED', fill: '#FEF9C3', stroke: '#D97706', strokeWidth: 2, textColor: '#1E293B', fontSize: 12 },
        { id: 'eg', shape: 'elec-ground', x: 300, y: 315, width: 76, height: 56, rotation: 0, text: 'GND', fill: '#FFFFFF', stroke: '#1E293B', strokeWidth: 2, textColor: '#1E293B', fontSize: 12 },
      ],
      edges: [
        { id: 'ee1', fromId: 'eb', toId: 'es', color: '#334155', width: 2, arrow: 'none', style: 'elbow' },
        { id: 'ee2', fromId: 'es', toId: 'er', color: '#334155', width: 2, arrow: 'none', style: 'straight' },
        { id: 'ee3', fromId: 'er', toId: 'el', color: '#334155', width: 2, arrow: 'none', style: 'elbow' },
        { id: 'ee4', fromId: 'el', toId: 'eg', color: '#334155', width: 2, arrow: 'none', style: 'elbow' },
        { id: 'ee5', fromId: 'eb', toId: 'eg', color: '#334155', width: 2, arrow: 'none', style: 'elbow' },
      ],
    },
  },
  {
    id: 'linked-list',
    label: 'Linked List & Data Structs',
    spec: {
      tool: 'engineering',
      presetName: 'Linked List',
      canvasWidth: 680,
      canvasHeight: 420,
      showGrid: true,
      nodes: [
        { id: 'dh', shape: 'pill', x: 32, y: 165, width: 82, height: 42, rotation: 0, text: 'HEAD', fill: '#FCE7F3', stroke: '#DB2777', strokeWidth: 2, textColor: '#1E293B', fontSize: 12 },
        { id: 'dn1', shape: 'ds-linked-node', x: 155, y: 156, width: 112, height: 58, rotation: 0, text: '12', fill: '#E0F2FE', stroke: '#0284C7', strokeWidth: 2, textColor: '#1E293B', fontSize: 15 },
        { id: 'dn2', shape: 'ds-linked-node', x: 315, y: 156, width: 112, height: 58, rotation: 0, text: '27', fill: '#EDE9FE', stroke: '#7C3AED', strokeWidth: 2, textColor: '#1E293B', fontSize: 15 },
        { id: 'dn3', shape: 'ds-linked-node', x: 475, y: 156, width: 112, height: 58, rotation: 0, text: '45', fill: '#DCFCE7', stroke: '#16A34A', strokeWidth: 2, textColor: '#1E293B', fontSize: 15 },
        { id: 'dnull', shape: 'text', x: 605, y: 165, width: 60, height: 40, rotation: 0, text: 'NULL', fill: 'transparent', stroke: 'transparent', strokeWidth: 0, textColor: '#64748B', fontSize: 13 },
      ],
      edges: [
        { id: 'de1', fromId: 'dh', toId: 'dn1', color: '#DB2777', width: 2, arrow: 'end', style: 'straight' },
        { id: 'de2', fromId: 'dn1', toId: 'dn2', label: 'next', color: '#334155', width: 2, arrow: 'end', style: 'straight' },
        { id: 'de3', fromId: 'dn2', toId: 'dn3', label: 'next', color: '#334155', width: 2, arrow: 'end', style: 'straight' },
        { id: 'de4', fromId: 'dn3', toId: 'dnull', color: '#64748B', width: 2, arrow: 'end', style: 'straight' },
      ],
    },
  },
  {
    id: 'binary-tree',
    label: 'Binary Tree / Stack',
    spec: {
      tool: 'engineering',
      presetName: 'Binary Tree',
      canvasWidth: 680,
      canvasHeight: 420,
      showGrid: true,
      nodes: [
        { id: 'bt1', shape: 'circle', x: 300, y: 40, width: 64, height: 64, rotation: 0, text: '50', fill: '#EDE9FE', stroke: '#7C3AED', strokeWidth: 2.2, textColor: '#1E293B', fontSize: 16 },
        { id: 'bt2', shape: 'circle', x: 170, y: 155, width: 62, height: 62, rotation: 0, text: '30', fill: '#E0F2FE', stroke: '#0284C7', strokeWidth: 2, textColor: '#1E293B', fontSize: 15 },
        { id: 'bt3', shape: 'circle', x: 430, y: 155, width: 62, height: 62, rotation: 0, text: '70', fill: '#E0F2FE', stroke: '#0284C7', strokeWidth: 2, textColor: '#1E293B', fontSize: 15 },
        { id: 'bt4', shape: 'circle', x: 95, y: 280, width: 58, height: 58, rotation: 0, text: '20', fill: '#DCFCE7', stroke: '#16A34A', strokeWidth: 2, textColor: '#1E293B', fontSize: 14 },
        { id: 'bt5', shape: 'circle', x: 240, y: 280, width: 58, height: 58, rotation: 0, text: '40', fill: '#DCFCE7', stroke: '#16A34A', strokeWidth: 2, textColor: '#1E293B', fontSize: 14 },
        { id: 'bt6', shape: 'circle', x: 505, y: 280, width: 58, height: 58, rotation: 0, text: '85', fill: '#FCE7F3', stroke: '#DB2777', strokeWidth: 2, textColor: '#1E293B', fontSize: 14 },
      ],
      edges: [
        { id: 'bte1', fromId: 'bt1', toId: 'bt2', color: '#475569', width: 2, arrow: 'end', style: 'straight' },
        { id: 'bte2', fromId: 'bt1', toId: 'bt3', color: '#475569', width: 2, arrow: 'end', style: 'straight' },
        { id: 'bte3', fromId: 'bt2', toId: 'bt4', color: '#475569', width: 2, arrow: 'end', style: 'straight' },
        { id: 'bte4', fromId: 'bt2', toId: 'bt5', color: '#475569', width: 2, arrow: 'end', style: 'straight' },
        { id: 'bte5', fromId: 'bt3', toId: 'bt6', color: '#475569', width: 2, arrow: 'end', style: 'straight' },
      ],
    },
  },
];
