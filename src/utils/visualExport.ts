import { toPng } from 'html-to-image';
import React from 'react';
import { createRoot } from 'react-dom/client';
import { VisualElementView } from '../components/visual/VisualElementView';
import { VisualSpec } from '../types/visual';
import { sanitizeFilename } from './exportUtils';

function serializeSvgElement(
  svg: SVGSVGElement,
  title?: string,
  fallbackW = 720,
  fallbackH = 460
): string {
  const clone = svg.cloneNode(true) as SVGSVGElement;
  if (!clone.getAttribute('xmlns')) {
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
  }

  const w = Number(clone.getAttribute('width')) || fallbackW;
  const h = Number(clone.getAttribute('height')) || fallbackH;
  if (!clone.getAttribute('viewBox')) {
    clone.setAttribute('viewBox', `0 0 ${w} ${h}`);
  }

  // Ensure standalone Recharts SVG downloads have a clean white backdrop
  if (clone.classList.contains('recharts-surface')) {
    const ns = 'http://www.w3.org/2000/svg';
    const bg = document.createElementNS(ns, 'rect');
    bg.setAttribute('x', '0');
    bg.setAttribute('y', '0');
    bg.setAttribute('width', String(w));
    bg.setAttribute('height', String(h));
    bg.setAttribute('fill', '#FFFFFF');
    clone.insertBefore(bg, clone.firstChild);

    if (title) {
      const text = document.createElementNS(ns, 'text');
      text.setAttribute('x', String(w / 2));
      text.setAttribute('y', '18');
      text.setAttribute('text-anchor', 'middle');
      text.setAttribute('font-size', '14');
      text.setAttribute('font-weight', '600');
      text.setAttribute('fill', '#1E293B');
      text.textContent = title;
      clone.appendChild(text);
    }
  }

  return new XMLSerializer().serializeToString(clone);
}

async function withMountedVisual<T>(
  spec: VisualSpec,
  caption: string | undefined,
  width: number,
  height: number,
  fn: (host: HTMLElement) => Promise<T>
): Promise<T> {
  const host = document.createElement('div');
  host.style.position = 'fixed';
  host.style.left = '-99999px';
  host.style.top = '0';
  host.style.width = `${width}px`;
  host.style.height = `${height}px`;
  host.style.background = '#FFFFFF';
  document.body.appendChild(host);

  const root = createRoot(host);
  root.render(
    React.createElement(VisualElementView, {
      spec,
      caption,
      width,
      height,
      interactive: false,
      idSuffix: `export-${Date.now()}`,
    })
  );

  try {
    await new Promise((r) => setTimeout(r, 100));
    await new Promise((r) => requestAnimationFrame(() => r(undefined)));
    return await fn(host);
  } finally {
    root.unmount();
    host.remove();
  }
}

export async function exportVisualAsSvg(
  spec: VisualSpec,
  caption?: string,
  filenameBase = 'visual',
  width = 720,
  height = 460
): Promise<void> {
  const title = 'title' in spec ? spec.title : undefined;
  const svgMarkup = await withMountedVisual(spec, caption, width, height, async (host) => {
    const svg =
      (host.querySelector('svg.recharts-surface') as SVGSVGElement | null) ||
      (host.querySelector('svg') as SVGSVGElement | null);
    if (!svg) throw new Error('No SVG found to export');
    return serializeSvgElement(svg, title, width, height);
  });

  const blob = new Blob([svgMarkup], { type: 'image/svg+xml;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${sanitizeFilename(filenameBase)}.svg`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export async function exportVisualAsPng(
  spec: VisualSpec,
  caption?: string,
  filenameBase = 'visual',
  width = 720,
  height = 460
): Promise<void> {
  const pngUrl = await withMountedVisual(spec, caption, width, height, async (host) => {
    return toPng(host, {
      width,
      height,
      pixelRatio: 2,
      cacheBust: true,
      backgroundColor: '#FFFFFF',
    });
  });

  const a = document.createElement('a');
  a.href = pngUrl;
  a.download = `${sanitizeFilename(filenameBase)}.png`;
  a.click();
}
