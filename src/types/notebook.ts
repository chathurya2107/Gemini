export type PageSize = 'A4' | 'A5' | 'Letter';
export type PageOrientation = 'portrait' | 'landscape';
export type PaperStyle = 'ruled' | 'blank' | 'grid' | 'dotted' | 'cornell';

export type CoverPattern = 'solid' | 'gingham' | 'dots' | 'stripes' | 'grid';

export interface NotebookCover {
  type: 'preset' | 'image' | 'pattern';
  presetId?: string;
  color: string;
  accentColor: string;
  pattern?: CoverPattern;
  imageUrl?: string;
  customImageDataUrl?: string;
  labelStyle?: 'classic' | 'minimal' | 'framed';
}

export interface StrokePoint {
  x: number;
  y: number;
}

export interface DrawingStroke {
  id: string;
  tool: 'pen' | 'highlighter';
  color: string;
  width: number;
  points: StrokePoint[];
}

export interface PageElement {
  id: string;
  kind: 'sticker' | 'image' | 'visual';
  stickerId?: string;
  imageDataUrl?: string;
  visualSpec?: import('./visual').VisualSpec;
  caption?: string;
  x: number;
  y: number;
  width: number;
  height: number;
  rotation?: number;
}

export interface NotebookPage {
  id: string;
  paperStyle: PaperStyle;
  paperColor: string;
  contentHtml: string;
  cornellCueHtml?: string;
  cornellSummaryHtml?: string;
  strokes: DrawingStroke[];
  elements: PageElement[];
  showPageNumber: boolean;
  updatedAt: number;
}

export interface Notebook {
  id: string;
  title: string;
  subject: string;
  cover: NotebookCover;
  pageSize: PageSize;
  orientation: PageOrientation;
  defaultPaperStyle: PaperStyle;
  defaultPaperColor: string;
  pages: NotebookPage[];
  createdAt: number;
  updatedAt: number;
  lastOpenedAt: number;
}

export type EditorToolMode = 'write' | 'pen' | 'highlighter' | 'eraser';

export type SaveStatus = 'saved' | 'saving' | 'unsaved' | 'error';
