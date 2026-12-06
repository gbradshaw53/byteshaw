/**
 * Finds where an element clicked in the live preview is written in
 * index.html (the matching logic of CompshawV7's useHtmlAppElementLocator):
 * by its text first, then its id, then which <tag> it is in order.
 */
import type { InspectorClick } from './inspectorScript';

export interface LocatedElement {
  tag: string;
  id: string;
  className: string;
  line: number;
  start: number;
  end: number;
}

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

function findStart(code: string, el: InspectorClick): number {
  const { tag } = el;
  const text = el.directText.length >= 3 ? el.directText : el.fullText.length >= 3 ? el.fullText : '';

  if (text) {
    // The element's opening tag followed (possibly after markup) by its text.
    try {
      const pattern = new RegExp(`<${escapeRe(tag)}\\b[^>]*>[\\s\\S]*?${escapeRe(text.slice(0, 45))}`, 'gi');
      const first = pattern.exec(code);
      if (first) return first.index;
    } catch {
      /* fall through */
    }
    const at = code.indexOf(text.slice(0, 35));
    if (at !== -1) {
      const tagBefore = code.toLowerCase().lastIndexOf(`<${tag}`, at);
      return tagBefore !== -1 && at - tagBefore < 400 ? tagBefore : at;
    }
  }

  if (el.id) {
    const m = new RegExp(`id\\s*=\\s*["']${escapeRe(el.id)}["']`, 'i').exec(code);
    if (m) {
      const tagBefore = code.lastIndexOf('<', m.index);
      return tagBefore !== -1 ? tagBefore : m.index;
    }
  }

  if (el.tagIndex >= 0) {
    const pattern = new RegExp(`<${escapeRe(tag)}\\b`, 'gi');
    let m: RegExpExecArray | null;
    let n = 0;
    while ((m = pattern.exec(code)) !== null) {
      if (n === el.tagIndex) return m.index;
      n++;
    }
  }
  return -1;
}

export function locateElement(code: string, el: InspectorClick): LocatedElement | null {
  const found = findStart(code, el);
  if (found === -1) return null;
  const start = code.lastIndexOf('<', found) === found ? found : Math.max(0, code.lastIndexOf('<', found));
  const close = code.indexOf('>', start);
  const end = close !== -1 ? close + 1 : Math.min(code.length, start + 20);
  return {
    tag: el.tag,
    id: el.id,
    className: el.className,
    line: code.slice(0, start).split('\n').length,
    start,
    end,
  };
}
