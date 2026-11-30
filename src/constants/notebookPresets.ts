import { NotebookCover, PageOrientation, PageSize, PaperStyle } from '../types/notebook';

export const PAGE_DIMENSIONS: Record<
  PageSize,
  { label: string; mmWidth: number; mmHeight: number; pxWidth: number; pxHeight: number }
> = {
  A4: {
    label: 'A4 (210 × 297 mm)',
    mmWidth: 210,
    mmHeight: 297,
    pxWidth: 794,
    pxHeight: 1123,
  },
  A5: {
    label: 'A5 (148 × 210 mm)',
    mmWidth: 148,
    mmHeight: 210,
    pxWidth: 559,
    pxHeight: 794,
  },
  Letter: {
    label: 'US Letter (8.5 × 11 in)',
    mmWidth: 215.9,
    mmHeight: 279.4,
    pxWidth: 816,
    pxHeight: 1056,
  },
};

export function getCanonicalPageSize(size: PageSize, orientation: PageOrientation) {
  const base = PAGE_DIMENSIONS[size];
  if (orientation === 'landscape') {
    return {
      pxWidth: base.pxHeight,
      pxHeight: base.pxWidth,
      mmWidth: base.mmHeight,
      mmHeight: base.mmWidth,
    };
  }
  return {
    pxWidth: base.pxWidth,
    pxHeight: base.pxHeight,
    mmWidth: base.mmWidth,
    mmHeight: base.mmHeight,
  };
}

export const DEFAULT_SUBJECTS = [
  'Mathematics',
  'Biology',
  'Chemistry',
  'Literature',
  'History',
  'Computer Science',
  'Languages',
  'Personal',
];

export const PAPER_STYLE_OPTIONS: {
  id: PaperStyle;
  label: string;
  description: string;
}[] = [
  { id: 'ruled', label: 'Ruled Paper', description: 'Classic horizontal lines with left margin' },
  { id: 'blank', label: 'Blank Paper', description: 'Clean open sheet for freeform notes & sketches' },
  { id: 'grid', label: 'Grid Paper', description: 'Crisp graph squares for math & diagrams' },
  { id: 'dotted', label: 'Dotted Paper', description: 'Minimalist bullet journal dot grid' },
  { id: 'cornell', label: 'Cornell Notes', description: 'Cue column, notes area, and summary band' },
];

export const PAPER_COLOR_PRESETS: { name: string; hex: string }[] = [
  { name: 'Crisp White', hex: '#FFFFFF' },
  { name: 'Warm Cream', hex: '#FFFDF6' },
  { name: 'Baby Pink', hex: '#FFF2F7' },
  { name: 'Light Blue', hex: '#F0F7FF' },
  { name: 'Soft Lavender', hex: '#F5F2FF' },
  { name: 'Mint Green', hex: '#EFFDF5' },
];

export interface CoverPreset {
  id: string;
  name: string;
  cover: NotebookCover;
}

export const COVER_PRESETS: CoverPreset[] = [
  {
    id: 'botanical',
    name: 'Botanical Press',
    cover: {
      type: 'preset',
      presetId: 'botanical',
      color: '#EAE3D9',
      accentColor: '#9C8A78',
      imageUrl: '/src/assets/images/cover_botanical_pastel_1796026648278.jpg',
      labelStyle: 'framed',
    },
  },
  {
    id: 'watercolor',
    name: 'Sky Watercolor',
    cover: {
      type: 'preset',
      presetId: 'watercolor',
      color: '#D8E6F8',
      accentColor: '#7C93C3',
      imageUrl: '/src/assets/images/cover_sky_watercolor_1796026647515.jpg',
      labelStyle: 'minimal',
    },
  },
  {
    id: 'terrazzo',
    name: 'Pastel Terrazzo',
    cover: {
      type: 'preset',
      presetId: 'terrazzo',
      color: '#F5EFE6',
      accentColor: '#C5899A',
      imageUrl: '/src/assets/images/cover_terrazzo_pastel_1796026649336.jpg',
      labelStyle: 'classic',
    },
  },
  {
    id: 'baby-pink-gingham',
    name: 'Baby Pink Gingham',
    cover: {
      type: 'pattern',
      presetId: 'baby-pink-gingham',
      color: '#FCE4EC',
      accentColor: '#E598B2',
      pattern: 'gingham',
      labelStyle: 'classic',
    },
  },
  {
    id: 'light-blue-stripes',
    name: 'Sky Blue Stripe',
    cover: {
      type: 'pattern',
      presetId: 'light-blue-stripes',
      color: '#E0F2FE',
      accentColor: '#7DB9E8',
      pattern: 'stripes',
      labelStyle: 'classic',
    },
  },
  {
    id: 'lavender-dots',
    name: 'Lavender Mist',
    cover: {
      type: 'pattern',
      presetId: 'lavender-dots',
      color: '#EDE9FE',
      accentColor: '#A78BFA',
      pattern: 'dots',
      labelStyle: 'framed',
    },
  },
  {
    id: 'mint-grid',
    name: 'Mint Sage Grid',
    cover: {
      type: 'pattern',
      presetId: 'mint-grid',
      color: '#DCFCE7',
      accentColor: '#6EE7B7',
      pattern: 'grid',
      labelStyle: 'classic',
    },
  },
  {
    id: 'pearl-linen',
    name: 'Cloud White',
    cover: {
      type: 'pattern',
      presetId: 'pearl-linen',
      color: '#F8FAFC',
      accentColor: '#CBD5E1',
      pattern: 'solid',
      labelStyle: 'minimal',
    },
  },
];

export const COVER_SWATCHES = [
  { name: 'Baby Pink', color: '#FCE4EC', accent: '#E598B2' },
  { name: 'Light Blue', color: '#E0F2FE', accent: '#7DB9E8' },
  { name: 'Lavender', color: '#EDE9FE', accent: '#A78BFA' },
  { name: 'Mint Green', color: '#DCFCE7', accent: '#6EE7B7' },
  { name: 'Butter Cream', color: '#FEF9C3', accent: '#FACC15' },
  { name: 'Peach Blossom', color: '#FFEDD5', accent: '#FDBA74' },
  { name: 'Cloud White', color: '#F8FAFC', accent: '#94A3B8' },
];

export const EDITOR_FONT_FAMILIES = [
  { label: 'Clean Sans', value: "'Plus Jakarta Sans', sans-serif" },
  { label: 'Editorial Serif', value: "'Lora', Georgia, serif" },
  { label: 'Display Serif', value: "'Fraunces', Georgia, serif" },
  { label: 'Handwriting', value: "'Caveat', cursive" },
  { label: 'Monospace', value: "'JetBrains Mono', monospace" },
];

export const EDITOR_FONT_SIZES = [
  { label: '12', value: '12px', execSize: '2' },
  { label: '14', value: '14px', execSize: '3' },
  { label: '16', value: '16px', execSize: '4' },
  { label: '18', value: '18px', execSize: '5' },
  { label: '24', value: '24px', execSize: '6' },
  { label: '32', value: '32px', execSize: '7' },
];

export const INK_COLORS = [
  { name: 'Charcoal Ink', hex: '#1E293B' },
  { name: 'Midnight Blue', hex: '#1D4ED8' },
  { name: 'Plum Berry', hex: '#7E22CE' },
  { name: 'Rose Ink', hex: '#BE185D' },
  { name: 'Forest Sage', hex: '#15803D' },
  { name: 'Warm Sepia', hex: '#78350F' },
  { name: 'Soft Slate', hex: '#64748B' },
];

export const HIGHLIGHT_COLORS = [
  { name: 'Pastel Yellow', hex: '#FEF08A' },
  { name: 'Baby Pink', hex: '#FBCFE8' },
  { name: 'Sky Blue', hex: '#BAE6FD' },
  { name: 'Lavender', hex: '#DDD6FE' },
  { name: 'Mint Green', hex: '#BBF7D0' },
  { name: 'Peach', hex: '#FED7AA' },
];

export const PEN_COLORS = [
  { name: 'Ink Black', hex: '#1E293B' },
  { name: 'Sky Blue', hex: '#38BDF8' },
  { name: 'Baby Pink', hex: '#F472B6' },
  { name: 'Lavender', hex: '#A78BFA' },
  { name: 'Mint Green', hex: '#34D399' },
  { name: 'Coral Red', hex: '#FB7185' },
  { name: 'Cobalt', hex: '#2563EB' },
];

export interface StickerDefinition {
  id: string;
  label: string;
  category: 'tape' | 'notes' | 'shapes' | 'study';
  defaultWidth: number;
  defaultHeight: number;
}

export const STICKERS: StickerDefinition[] = [
  { id: 'washi-pink', label: 'Pink Washi Tape', category: 'tape', defaultWidth: 160, defaultHeight: 36 },
  { id: 'washi-blue', label: 'Blue Washi Tape', category: 'tape', defaultWidth: 160, defaultHeight: 36 },
  { id: 'washi-lavender', label: 'Lavender Washi Tape', category: 'tape', defaultWidth: 160, defaultHeight: 36 },
  { id: 'washi-mint', label: 'Mint Washi Tape', category: 'tape', defaultWidth: 160, defaultHeight: 36 },
  { id: 'sticky-yellow', label: 'Sticky Note', category: 'notes', defaultWidth: 140, defaultHeight: 140 },
  { id: 'sticky-pink', label: 'Pink Memo Tab', category: 'notes', defaultWidth: 140, defaultHeight: 140 },
  { id: 'bookmark-ribbon', label: 'Pastel Bookmark', category: 'notes', defaultWidth: 64, defaultHeight: 110 },
  { id: 'star-pastel', label: 'Gold Star', category: 'shapes', defaultWidth: 72, defaultHeight: 72 },
  { id: 'heart-pink', label: 'Blush Heart', category: 'shapes', defaultWidth: 72, defaultHeight: 72 },
  { id: 'moon-lavender', label: 'Crescent Moon', category: 'shapes', defaultWidth: 76, defaultHeight: 76 },
  { id: 'leaf-mint', label: 'Botanical Sprig', category: 'shapes', defaultWidth: 84, defaultHeight: 96 },
  { id: 'cloud-blue', label: 'Soft Cloud', category: 'shapes', defaultWidth: 108, defaultHeight: 68 },
  { id: 'check-badge', label: 'Done Stamp', category: 'study', defaultWidth: 88, defaultHeight: 88 },
  { id: 'important-flag', label: 'Important Tag', category: 'study', defaultWidth: 118, defaultHeight: 46 },
  { id: 'bulb-idea', label: 'Key Idea', category: 'study', defaultWidth: 78, defaultHeight: 88 },
  { id: 'arrow-curved', label: 'Curved Arrow', category: 'study', defaultWidth: 96, defaultHeight: 64 },
];
