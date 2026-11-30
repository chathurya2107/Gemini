import { NotebookPage } from '../types/notebook';

export interface TocHeadingEntry {
  id: string;
  pageIndex: number;
  pageNumber: number;
  headingIndexInField: number;
  level: 1 | 2 | 3;
  text: string;
  field: 'main' | 'cue';
}

function parseFontSizePx(el: Element): number | null {
  const inline = el.getAttribute('style') || '';
  const match = inline.match(/font-size\s*:\s*([0-9.]+)\s*px/i);
  if (match) {
    const val = Number.parseFloat(match[1]);
    return Number.isFinite(val) ? val : null;
  }
  const styledChild = el.querySelector('[style*="font-size"]');
  if (styledChild) {
    const childStyle = styledChild.getAttribute('style') || '';
    const childMatch = childStyle.match(/font-size\s*:\s*([0-9.]+)\s*px/i);
    if (childMatch) {
      const val = Number.parseFloat(childMatch[1]);
      return Number.isFinite(val) ? val : null;
    }
  }
  return null;
}

function isWholeBlockBold(el: Element, fullText: string): boolean {
  const boldEls = el.querySelectorAll('b, strong');
  if (boldEls.length === 0) return false;
  let boldLen = 0;
  boldEls.forEach((b) => {
    boldLen += (b.textContent || '').trim().length;
  });
  return boldLen >= fullText.length * 0.9;
}

export function detectHeadingLevel(el: Element): 1 | 2 | 3 | null {
  const tag = el.tagName.toLowerCase();
  const text = (el.textContent || '').replace(/\s+/g, ' ').trim();
  if (!text || text.length < 2) return null;

  if (tag === 'h1') return 1;
  if (tag === 'h2') return 2;
  if (tag === 'h3') return 3;

  if ((tag === 'p' || tag === 'div') && text.length <= 80) {
    // Avoid double-matching container divs that wrap other blocks
    if (el.querySelector('h1, h2, h3, p, ul, ol, table')) return null;

    const fs = parseFontSizePx(el);
    if (fs !== null) {
      if (fs >= 22) return 1;
      if (fs >= 18) return 2;
    }

    if (isWholeBlockBold(el, text) && !text.endsWith('.')) {
      return 3;
    }
  }

  return null;
}

export function collectHeadingsFromRoot(
  root: Element,
  pageIndex: number,
  field: 'main' | 'cue'
): { entries: TocHeadingEntry[]; elements: HTMLElement[] } {
  const candidates = Array.from(root.querySelectorAll('h1, h2, h3, p, div'));
  const entries: TocHeadingEntry[] = [];
  const elements: HTMLElement[] = [];

  let idxInField = 0;
  for (const el of candidates) {
    const level = detectHeadingLevel(el);
    if (!level) continue;
    const text = (el.textContent || '').replace(/\s+/g, ' ').trim();
    entries.push({
      id: `toc-${pageIndex}-${field}-${idxInField}`,
      pageIndex,
      pageNumber: pageIndex + 1,
      headingIndexInField: idxInField,
      level,
      text,
      field,
    });
    elements.push(el as HTMLElement);
    idxInField += 1;
  }

  return { entries, elements };
}

export function extractNotebookToc(pages: NotebookPage[]): TocHeadingEntry[] {
  if (typeof DOMParser === 'undefined') return [];
  const parser = new DOMParser();
  const result: TocHeadingEntry[] = [];

  pages.forEach((page, pageIndex) => {
    if (page.contentHtml && page.contentHtml.trim()) {
      const doc = parser.parseFromString(page.contentHtml, 'text/html');
      const { entries } = collectHeadingsFromRoot(doc.body, pageIndex, 'main');
      result.push(...entries);
    }
    if (page.paperStyle === 'cornell' && page.cornellCueHtml && page.cornellCueHtml.trim()) {
      const doc = parser.parseFromString(page.cornellCueHtml, 'text/html');
      const { entries } = collectHeadingsFromRoot(doc.body, pageIndex, 'cue');
      result.push(...entries);
    }
  });

  return result;
}
