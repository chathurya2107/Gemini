import { toPng } from 'html-to-image';
import { jsPDF } from 'jspdf';
import React from 'react';
import { createRoot } from 'react-dom/client';
import { NotebookCoverArt } from '../components/common/NotebookCoverArt';
import { StaticPageView } from '../components/editor/StaticPageView';
import { getCanonicalPageSize } from '../constants/notebookPresets';
import { Notebook } from '../types/notebook';

async function waitForNodeImages(container: HTMLElement): Promise<void> {
  const imgs = Array.from(container.querySelectorAll('img'));
  await Promise.all(
    imgs.map(
      (img) =>
        new Promise<void>((resolve) => {
          if (img.complete) {
            resolve();
            return;
          }
          img.onload = () => resolve();
          img.onerror = () => resolve();
        })
    )
  );
  // Allow one animation frame for SVG/font layout
  await new Promise((r) => requestAnimationFrame(() => r(undefined)));
}

async function renderReactNodeToPng(
  node: React.ReactElement,
  width: number,
  height: number
): Promise<string> {
  const host = document.createElement('div');
  host.style.position = 'fixed';
  host.style.left = '-99999px';
  host.style.top = '0';
  host.style.width = `${width}px`;
  host.style.height = `${height}px`;
  host.style.pointerEvents = 'none';
  host.style.zIndex = '-1';
  host.style.background = '#FFFFFF';
  document.body.appendChild(host);

  const root = createRoot(host);
  root.render(node);

  try {
    // Wait for React render + fonts + images
    await new Promise((r) => setTimeout(r, 80));
    if (document.fonts?.ready) {
      await document.fonts.ready;
    }
    await waitForNodeImages(host);

    const dataUrl = await toPng(host, {
      width,
      height,
      pixelRatio: 2,
      cacheBust: true,
      backgroundColor: '#FFFFFF',
    });
    return dataUrl;
  } finally {
    root.unmount();
    host.remove();
  }
}

export function sanitizeFilename(name: string): string {
  return (name || 'notebook')
    .trim()
    .replace(/[^a-zA-Z0-9-_ ]/g, '')
    .replace(/\s+/g, '_')
    .slice(0, 64) || 'notebook';
}

export async function exportNotebookToPdf(
  notebook: Notebook,
  options: { includeCover: boolean; onProgress?: (current: number, total: number) => void }
): Promise<void> {
  const { pxWidth, pxHeight, mmWidth, mmHeight } = getCanonicalPageSize(
    notebook.pageSize,
    notebook.orientation
  );

  const totalSteps = notebook.pages.length + (options.includeCover ? 1 : 0);
  let step = 0;

  const pdf = new jsPDF({
    orientation: notebook.orientation,
    unit: 'mm',
    format: [mmWidth, mmHeight],
    compress: true,
  });

  let addedFirstPage = false;

  if (options.includeCover) {
    step += 1;
    options.onProgress?.(step, totalSteps);
    const coverPng = await renderReactNodeToPng(
      React.createElement(
        'div',
        { style: { width: `${pxWidth}px`, height: `${pxHeight}px` } },
        React.createElement(NotebookCoverArt, {
          title: notebook.title,
          subject: notebook.subject,
          cover: notebook.cover,
          className: 'w-full h-full rounded-none border-0',
        })
      ),
      pxWidth,
      pxHeight
    );
    pdf.addImage(coverPng, 'PNG', 0, 0, mmWidth, mmHeight, undefined, 'FAST');
    addedFirstPage = true;
  }

  for (let i = 0; i < notebook.pages.length; i++) {
    step += 1;
    options.onProgress?.(step, totalSteps);

    const pagePng = await renderReactNodeToPng(
      React.createElement(StaticPageView, {
        notebook,
        page: notebook.pages[i],
        pageNumber: i + 1,
        totalPages: notebook.pages.length,
        idPrefix: `pdf-${i}`,
      }),
      pxWidth,
      pxHeight
    );

    if (addedFirstPage) {
      pdf.addPage([mmWidth, mmHeight], notebook.orientation);
    }
    pdf.addImage(pagePng, 'PNG', 0, 0, mmWidth, mmHeight, undefined, 'FAST');
    addedFirstPage = true;
  }

  pdf.save(`${sanitizeFilename(notebook.title)}.pdf`);
}

export async function exportSinglePageToPdf(notebook: Notebook, pageIndex: number): Promise<void> {
  const page = notebook.pages[pageIndex];
  if (!page) return;
  const { pxWidth, pxHeight, mmWidth, mmHeight } = getCanonicalPageSize(
    notebook.pageSize,
    notebook.orientation
  );

  const pagePng = await renderReactNodeToPng(
    React.createElement(StaticPageView, {
      notebook,
      page,
      pageNumber: pageIndex + 1,
      totalPages: notebook.pages.length,
      idPrefix: `single-pdf-${pageIndex}`,
    }),
    pxWidth,
    pxHeight
  );

  const pdf = new jsPDF({
    orientation: notebook.orientation,
    unit: 'mm',
    format: [mmWidth, mmHeight],
    compress: true,
  });

  pdf.addImage(pagePng, 'PNG', 0, 0, mmWidth, mmHeight, undefined, 'FAST');
  pdf.save(`${sanitizeFilename(notebook.title)}_page_${pageIndex + 1}.pdf`);
}

export async function exportSinglePageToPng(notebook: Notebook, pageIndex: number): Promise<void> {
  const page = notebook.pages[pageIndex];
  if (!page) return;
  const { pxWidth, pxHeight } = getCanonicalPageSize(notebook.pageSize, notebook.orientation);

  const dataUrl = await renderReactNodeToPng(
    React.createElement(StaticPageView, {
      notebook,
      page,
      pageNumber: pageIndex + 1,
      totalPages: notebook.pages.length,
      idPrefix: `single-png-${pageIndex}`,
    }),
    pxWidth,
    pxHeight
  );

  const link = document.createElement('a');
  link.href = dataUrl;
  link.download = `${sanitizeFilename(notebook.title)}_page_${pageIndex + 1}.png`;
  link.click();
}

export function exportBackupJson(notebooks: Notebook[], filename: string): void {
  const payload = {
    app: 'PastelPages',
    version: 1,
    exportedAt: new Date().toISOString(),
    notebooks,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function parseBackupFile(file: File): Promise<Notebook[]> {
  const text = await file.text();
  const parsed = JSON.parse(text);
  const rawList: unknown[] = Array.isArray(parsed)
    ? parsed
    : Array.isArray(parsed?.notebooks)
    ? parsed.notebooks
    : parsed?.id && parsed?.pages
    ? [parsed]
    : [];

  if (rawList.length === 0) {
    throw new Error('No valid notebooks found in backup file.');
  }

  const now = Date.now();
  return rawList.map((item, idx) => {
    const nb = item as Partial<Notebook>;
    return {
      id: `imported-${now}-${idx}-${Math.random().toString(36).slice(2, 6)}`,
      title: typeof nb.title === 'string' && nb.title.trim() ? nb.title : 'Imported Notebook',
      subject: typeof nb.subject === 'string' && nb.subject.trim() ? nb.subject : 'Personal',
      cover: nb.cover || {
        type: 'pattern',
        color: '#FCE4EC',
        accentColor: '#E598B2',
        pattern: 'solid',
        labelStyle: 'classic',
      },
      pageSize: nb.pageSize || 'A4',
      orientation: nb.orientation || 'portrait',
      defaultPaperStyle: nb.defaultPaperStyle || 'ruled',
      defaultPaperColor: nb.defaultPaperColor || '#FFFFFF',
      pages:
        Array.isArray(nb.pages) && nb.pages.length > 0
          ? nb.pages.map((p, pIdx) => ({
              id: `imp-page-${now}-${idx}-${pIdx}`,
              paperStyle: p.paperStyle || nb.defaultPaperStyle || 'ruled',
              paperColor: p.paperColor || nb.defaultPaperColor || '#FFFFFF',
              contentHtml: p.contentHtml || '',
              cornellCueHtml: p.cornellCueHtml || '',
              cornellSummaryHtml: p.cornellSummaryHtml || '',
              strokes: Array.isArray(p.strokes) ? p.strokes : [],
              elements: Array.isArray(p.elements) ? p.elements : [],
              showPageNumber: p.showPageNumber !== false,
              updatedAt: p.updatedAt || now,
            }))
          : [
              {
                id: `imp-page-${now}-${idx}-0`,
                paperStyle: 'ruled',
                paperColor: '#FFFFFF',
                contentHtml: '',
                strokes: [],
                elements: [],
                showPageNumber: true,
                updatedAt: now,
              },
            ],
      createdAt: nb.createdAt || now,
      updatedAt: now,
      lastOpenedAt: now,
    };
  });
}
