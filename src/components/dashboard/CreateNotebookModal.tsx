import React, { useEffect, useRef, useState } from 'react';
import { ImagePlus, X } from 'lucide-react';
import {
  COVER_PRESETS,
  COVER_SWATCHES,
  DEFAULT_SUBJECTS,
  PAGE_DIMENSIONS,
  PAPER_COLOR_PRESETS,
  PAPER_STYLE_OPTIONS,
} from '../../constants/notebookPresets';
import {
  CoverPattern,
  Notebook,
  NotebookCover,
  PageOrientation,
  PageSize,
  PaperStyle,
} from '../../types/notebook';
import { NotebookCoverArt } from '../common/NotebookCoverArt';

interface CreateNotebookModalProps {
  open: boolean;
  mode: 'create' | 'edit';
  initialNotebook?: Notebook | null;
  availableSubjects: string[];
  onSave: (data: {
    title: string;
    subject: string;
    cover: NotebookCover;
    pageSize: PageSize;
    orientation: PageOrientation;
    defaultPaperStyle: PaperStyle;
    defaultPaperColor: string;
  }) => void;
  onClose: () => void;
}

const PATTERNS: { id: CoverPattern; label: string }[] = [
  { id: 'solid', label: 'Solid' },
  { id: 'gingham', label: 'Gingham' },
  { id: 'dots', label: 'Dots' },
  { id: 'stripes', label: 'Stripes' },
  { id: 'grid', label: 'Grid' },
];

export const CreateNotebookModal: React.FC<CreateNotebookModalProps> = ({
  open,
  mode,
  initialNotebook,
  availableSubjects,
  onSave,
  onClose,
}) => {
  const [title, setTitle] = useState('');
  const [subject, setSubject] = useState('Personal');
  const [customSubject, setCustomSubject] = useState('');
  const [cover, setCover] = useState<NotebookCover>({ ...COVER_PRESETS[0].cover });
  const [pageSize, setPageSize] = useState<PageSize>('A4');
  const [orientation, setOrientation] = useState<PageOrientation>('portrait');
  const [paperStyle, setPaperStyle] = useState<PaperStyle>('ruled');
  const [paperColor, setPaperColor] = useState('#FFFFFF');
  const [coverTab, setCoverTab] = useState<'presets' | 'custom'>('presets');
  const fileRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (!open) return;
    if (mode === 'edit' && initialNotebook) {
      setTitle(initialNotebook.title);
      setSubject(initialNotebook.subject);
      setCustomSubject('');
      setCover({ ...initialNotebook.cover });
      setPageSize(initialNotebook.pageSize);
      setOrientation(initialNotebook.orientation);
      setPaperStyle(initialNotebook.defaultPaperStyle);
      setPaperColor(initialNotebook.defaultPaperColor);
      setCoverTab(initialNotebook.cover.customImageDataUrl ? 'custom' : 'presets');
    } else {
      setTitle('');
      setSubject('Personal');
      setCustomSubject('');
      setCover({ ...COVER_PRESETS[0].cover });
      setPageSize('A4');
      setOrientation('portrait');
      setPaperStyle('ruled');
      setPaperColor('#FFFFFF');
      setCoverTab('presets');
    }
  }, [open, mode, initialNotebook]);

  if (!open) return null;

  const subjectOptions = Array.from(new Set([...DEFAULT_SUBJECTS, ...availableSubjects]));

  const handleUploadCoverImage = (file: File) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxW = 720;
        let w = img.width;
        let h = img.height;
        if (w > maxW) {
          h = Math.round((h * maxW) / w);
          w = maxW;
        }
        const canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, w, h);
        const compressed = canvas.toDataURL('image/jpeg', 0.86);
        setCover((prev) => ({
          ...prev,
          type: 'image',
          presetId: undefined,
          imageUrl: undefined,
          customImageDataUrl: compressed,
        }));
      };
      img.src = reader.result as string;
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalSubject = customSubject.trim() || subject;
    onSave({
      title: title.trim() || 'Untitled Notebook',
      subject: finalSubject,
      cover,
      pageSize,
      orientation,
      defaultPaperStyle: paperStyle,
      defaultPaperColor: paperColor,
    });
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 backdrop-blur-[2px] p-4"
      onClick={onClose}
    >
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="flex max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-[#1E1B29] shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 px-6 py-4">
          <div>
            <h2 className="font-display text-xl font-semibold text-slate-900 dark:text-slate-100">
              {mode === 'create' ? 'Create New Notebook' : 'Notebook Settings'}
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Customize your cover, page dimensions, and default paper layout
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Left: Live Cover Preview */}
            <div className="lg:col-span-4 flex flex-col items-center">
              <div className="w-48 sm:w-56 aspect-[3/4]">
                <NotebookCoverArt
                  title={title.trim() || 'My Study Notebook'}
                  subject={customSubject.trim() || subject}
                  cover={cover}
                  compact
                  className="h-full w-full shadow-md"
                />
              </div>
              <p className="mt-3 text-xs text-slate-500 dark:text-slate-400 text-center">
                {pageSize} · {orientation === 'portrait' ? 'Portrait' : 'Landscape'} ·{' '}
                {PAPER_STYLE_OPTIONS.find((p) => p.id === paperStyle)?.label}
              </p>
            </div>

            {/* Right: Configuration Fields */}
            <div className="lg:col-span-8 space-y-6">
              {/* Name & Subject */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Notebook Name
                  </label>
                  <input
                    type="text"
                    required
                    value={title}
                    onChange={(e) => setTitle(e.target.value)}
                    placeholder="e.g. Calculus II Notes"
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:border-violet-400 focus:bg-white dark:focus:bg-slate-900 focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Subject / Category
                  </label>
                  <select
                    value={subjectOptions.includes(subject) ? subject : '__custom__'}
                    onChange={(e) => {
                      if (e.target.value === '__custom__') {
                        setSubject('');
                      } else {
                        setSubject(e.target.value);
                        setCustomSubject('');
                      }
                    }}
                    className="w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900 px-3.5 py-2.5 text-sm text-slate-900 dark:text-slate-100 focus:border-violet-400 focus:outline-none"
                  >
                    {subjectOptions.map((s) => (
                      <option key={s} value={s}>
                        {s}
                      </option>
                    ))}
                    <option value="__custom__">+ Custom subject...</option>
                  </select>
                  {(!subjectOptions.includes(subject) || customSubject !== '') && (
                    <input
                      type="text"
                      value={customSubject}
                      onChange={(e) => setCustomSubject(e.target.value)}
                      placeholder="Enter custom subject"
                      className="mt-2 w-full rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50/70 dark:bg-slate-900 px-3.5 py-2 text-sm text-slate-900 dark:text-slate-100 focus:border-violet-400 focus:outline-none"
                    />
                  )}
                </div>
              </div>

              {/* Cover Picker */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-semibold text-slate-700 dark:text-slate-300">
                    Notebook Cover
                  </label>
                  <div className="flex items-center gap-1 rounded-lg bg-slate-100 dark:bg-slate-800 p-0.5">
                    <button
                      type="button"
                      onClick={() => setCoverTab('presets')}
                      className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                        coverTab === 'presets'
                          ? 'bg-white text-slate-900 shadow-xs dark:bg-[#2A2538] dark:text-white'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      Pastel Presets
                    </button>
                    <button
                      type="button"
                      onClick={() => setCoverTab('custom')}
                      className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                        coverTab === 'custom'
                          ? 'bg-white text-slate-900 shadow-xs dark:bg-[#2A2538] dark:text-white'
                          : 'text-slate-600 dark:text-slate-300'
                      }`}
                    >
                      Custom Cover
                    </button>
                  </div>
                </div>

                {coverTab === 'presets' ? (
                  <div className="grid grid-cols-4 sm:grid-cols-8 gap-2.5">
                    {COVER_PRESETS.map((preset) => {
                      const active = cover.presetId === preset.id && !cover.customImageDataUrl;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          title={preset.name}
                          onClick={() => setCover({ ...preset.cover })}
                          className={`group relative aspect-[3/4] overflow-hidden rounded-lg transition-all ${
                            active
                              ? 'ring-2 ring-violet-600 ring-offset-2 dark:ring-offset-[#1E1B29]'
                              : 'hover:opacity-90'
                          }`}
                        >
                          <NotebookCoverArt
                            title=""
                            cover={preset.cover}
                            compact
                            className="h-full w-full"
                          />
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div className="rounded-xl border border-slate-200 dark:border-slate-700 p-4 space-y-4 bg-slate-50/50 dark:bg-slate-900/40">
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <div className="flex flex-wrap items-center gap-2">
                        {COVER_SWATCHES.map((sw) => (
                          <button
                            key={sw.name}
                            type="button"
                            title={sw.name}
                            onClick={() =>
                              setCover((prev) => ({
                                ...prev,
                                type: 'pattern',
                                presetId: undefined,
                                imageUrl: undefined,
                                customImageDataUrl: undefined,
                                color: sw.color,
                                accentColor: sw.accent,
                              }))
                            }
                            className={`h-7 w-7 rounded-full border transition-transform ${
                              !cover.customImageDataUrl && cover.color === sw.color
                                ? 'scale-110 ring-2 ring-violet-500 ring-offset-1 border-white'
                                : 'border-slate-300'
                            }`}
                            style={{ backgroundColor: sw.color }}
                          />
                        ))}
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => fileRef.current?.click()}
                          className="flex items-center gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-800 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100"
                        >
                          <ImagePlus className="h-3.5 w-3.5" />
                          Upload Cover Photo
                        </button>
                        {cover.customImageDataUrl && (
                          <button
                            type="button"
                            onClick={() =>
                              setCover((prev) => ({
                                ...prev,
                                type: 'pattern',
                                customImageDataUrl: undefined,
                              }))
                            }
                            className="text-xs text-rose-500 hover:underline"
                          >
                            Remove photo
                          </button>
                        )}
                        <input
                          ref={fileRef}
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const f = e.target.files?.[0];
                            if (f) handleUploadCoverImage(f);
                          }}
                        />
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-4">
                      {!cover.customImageDataUrl && (
                        <div className="flex items-center gap-1.5">
                          <span className="text-xs text-slate-500 dark:text-slate-400 mr-1">
                            Pattern:
                          </span>
                          {PATTERNS.map((pt) => (
                            <button
                              key={pt.id}
                              type="button"
                              onClick={() =>
                                setCover((prev) => ({
                                  ...prev,
                                  type: 'pattern',
                                  presetId: undefined,
                                  imageUrl: undefined,
                                  pattern: pt.id,
                                }))
                              }
                              className={`rounded-md px-2 py-1 text-xs font-medium transition-colors ${
                                (cover.pattern || 'solid') === pt.id
                                  ? 'bg-violet-100 text-violet-800 dark:bg-violet-900/60 dark:text-violet-200'
                                  : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                              }`}
                            >
                              {pt.label}
                            </button>
                          ))}
                        </div>
                      )}

                      <div className="flex items-center gap-1.5">
                        <span className="text-xs text-slate-500 dark:text-slate-400 mr-1">
                          Label:
                        </span>
                        {(['classic', 'framed', 'minimal'] as const).map((ls) => (
                          <button
                            key={ls}
                            type="button"
                            onClick={() => setCover((prev) => ({ ...prev, labelStyle: ls }))}
                            className={`rounded-md px-2 py-1 text-xs font-medium capitalize transition-colors ${
                              (cover.labelStyle || 'classic') === ls
                                ? 'bg-pink-100 text-pink-800 dark:bg-pink-900/60 dark:text-pink-200'
                                : 'bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300'
                            }`}
                          >
                            {ls}
                          </button>
                        ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Page Size & Orientation */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Page Size
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {(['A4', 'A5', 'Letter'] as PageSize[]).map((sz) => (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => setPageSize(sz)}
                        title={PAGE_DIMENSIONS[sz].label}
                        className={`rounded-xl border px-3 py-2 text-xs font-semibold transition-colors ${
                          pageSize === sz
                            ? 'border-violet-500 bg-violet-50 text-violet-800 dark:bg-violet-950/60 dark:text-violet-200'
                            : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        {sz}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Orientation
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {(['portrait', 'landscape'] as PageOrientation[]).map((ori) => (
                      <button
                        key={ori}
                        type="button"
                        onClick={() => setOrientation(ori)}
                        className={`rounded-xl border px-3 py-2 text-xs font-semibold capitalize transition-colors ${
                          orientation === ori
                            ? 'border-violet-500 bg-violet-50 text-violet-800 dark:bg-violet-950/60 dark:text-violet-200'
                            : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        {ori}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              {/* Paper Style & Color */}
              <div className="grid grid-cols-1 sm:grid-cols-12 gap-4">
                <div className="sm:col-span-7">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Default Page Style
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {PAPER_STYLE_OPTIONS.map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setPaperStyle(opt.id)}
                        className={`rounded-xl border px-3 py-2 text-left text-xs font-medium transition-colors ${
                          paperStyle === opt.id
                            ? 'border-violet-500 bg-violet-50 text-violet-800 dark:bg-violet-950/60 dark:text-violet-200'
                            : 'border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-800'
                        }`}
                      >
                        {opt.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="sm:col-span-5">
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1.5">
                    Default Paper Color
                  </label>
                  <div className="flex flex-wrap items-center gap-2 rounded-xl border border-slate-200 dark:border-slate-700 p-2.5">
                    {PAPER_COLOR_PRESETS.map((c) => (
                      <button
                        key={c.hex}
                        type="button"
                        title={c.name}
                        onClick={() => setPaperColor(c.hex)}
                        className={`h-7 w-7 rounded-full border transition-transform ${
                          paperColor.toLowerCase() === c.hex.toLowerCase()
                            ? 'scale-110 ring-2 ring-violet-500 ring-offset-1 border-slate-400'
                            : 'border-slate-300 dark:border-slate-600'
                        }`}
                        style={{ backgroundColor: c.hex }}
                      />
                    ))}
                    <input
                      type="color"
                      value={paperColor}
                      onChange={(e) => setPaperColor(e.target.value)}
                      title="Custom paper color"
                      className="h-7 w-7 cursor-pointer rounded border border-slate-200 p-0"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="flex items-center justify-end gap-3 border-t border-slate-100 dark:border-slate-800 px-6 py-4">
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-slate-200 dark:border-slate-700 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="rounded-lg bg-violet-600 px-5 py-2 text-sm font-medium text-white hover:bg-violet-700 transition-colors"
          >
            {mode === 'create' ? 'Create Notebook' : 'Save Changes'}
          </button>
        </div>
      </form>
    </div>
  );
};
