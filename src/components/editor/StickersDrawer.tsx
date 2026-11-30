import React, { useState } from 'react';
import { X } from 'lucide-react';
import { STICKERS, StickerDefinition } from '../../constants/notebookPresets';
import { StickerGraphic } from '../common/StickerGraphic';

interface StickersDrawerProps {
  open: boolean;
  onSelectSticker: (sticker: StickerDefinition) => void;
  onClose: () => void;
}

const CATEGORIES: { id: 'all' | StickerDefinition['category']; label: string }[] = [
  { id: 'all', label: 'All' },
  { id: 'tape', label: 'Washi Tape' },
  { id: 'notes', label: 'Memos' },
  { id: 'shapes', label: 'Motifs' },
  { id: 'study', label: 'Study' },
];

export const StickersDrawer: React.FC<StickersDrawerProps> = ({
  open,
  onSelectSticker,
  onClose,
}) => {
  const [category, setCategory] = useState<'all' | StickerDefinition['category']>('all');

  if (!open) return null;

  const filtered =
    category === 'all' ? STICKERS : STICKERS.filter((s) => s.category === category);

  return (
    <div className="w-72 shrink-0 border-l border-slate-200 dark:border-slate-800 bg-white dark:bg-[#191622] flex flex-col h-full">
      <div className="flex items-center justify-between border-b border-slate-200/80 dark:border-slate-800 px-4 py-3">
        <div>
          <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100">
            Stickers &amp; Accents
          </h3>
          <p className="text-[11px] text-slate-500 dark:text-slate-400">
            Click any sticker to place on page
          </p>
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close stickers"
          className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
        >
          <X className="h-4 w-4" />
        </button>
      </div>

      <div className="flex items-center gap-1 border-b border-slate-100 dark:border-slate-800 px-3 py-2 overflow-x-auto">
        {CATEGORIES.map((c) => (
          <button
            key={c.id}
            type="button"
            onClick={() => setCategory(c.id)}
            className={`rounded-md px-2.5 py-1 text-xs font-medium whitespace-nowrap transition-colors ${
              category === c.id
                ? 'bg-violet-100 text-violet-800 dark:bg-violet-900/60 dark:text-violet-200'
                : 'text-slate-600 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-slate-800'
            }`}
          >
            {c.label}
          </button>
        ))}
      </div>

      <div className="flex-1 overflow-y-auto p-3 grid grid-cols-2 gap-2.5 content-start">
        {filtered.map((st) => (
          <button
            key={st.id}
            type="button"
            onClick={() => onSelectSticker(st)}
            className="flex flex-col items-center justify-center gap-2 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/70 dark:bg-slate-900/40 p-3 hover:border-violet-300 hover:bg-violet-50/50 dark:hover:border-violet-700 dark:hover:bg-violet-950/30 transition-colors"
          >
            <div className="flex h-14 w-full items-center justify-center">
              <StickerGraphic stickerId={st.id} className="max-h-14 max-w-full" />
            </div>
            <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300 truncate w-full text-center">
              {st.label}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};
