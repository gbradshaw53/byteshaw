/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';

/** Inline Markdown: **bold**, *italic*, `code` and [links](https://…) —
 * built as React elements (never innerHTML), so typed or imported text
 * can't inject anything into the page. */
function inline(text: string, keyBase: string): React.ReactNode[] {
  const out: React.ReactNode[] = [];
  const re = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\(https?:\/\/[^)\s]+\)|\*[^*\s][^*]*\*|_[^_\s][^_]*_)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const t = m[0];
    const k = `${keyBase}-${i++}`;
    if (t.startsWith('**')) out.push(<strong key={k} className="font-extrabold">{t.slice(2, -2)}</strong>);
    else if (t.startsWith('`')) out.push(<code key={k} className="px-1.5 py-0.5 rounded-md bg-slate-100 dark:bg-slate-800 text-pink-600 dark:text-pink-300 font-mono text-[0.9em]">{t.slice(1, -1)}</code>);
    else if (t.startsWith('[')) {
      const label = t.slice(1, t.indexOf(']'));
      const href = t.slice(t.indexOf('(') + 1, -1);
      out.push(<a key={k} href={href} target="_blank" rel="noopener noreferrer" className="font-bold text-sky-600 dark:text-sky-400 underline underline-offset-2">{label}</a>);
    } else out.push(<em key={k}>{t.slice(1, -1)}</em>);
    last = m.index + t.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

/** Enough Markdown for coding tasks: # headings, - / 1. lists, > notes,
 * ``` code blocks, paragraphs and the inline styles above. */
export function PrepMarkdown({ text, className = '' }: { text: string; className?: string }) {
  if (!text?.trim()) return null;
  const parts = text.replace(/\r\n/g, '\n').split(/```[^\n]*\n?/);
  const nodes: React.ReactNode[] = [];
  parts.forEach((part, pi) => {
    if (pi % 2 === 1) {
      nodes.push(
        <pre key={`c${pi}`} className="bg-slate-950 text-emerald-300 text-xs font-mono rounded-xl p-3 overflow-x-auto border border-slate-800 shadow-inner">{part.replace(/\n$/, '')}</pre>
      );
      return;
    }
    const lines = part.split('\n');
    let list: { ordered: boolean; items: string[] } | null = null;
    let para: string[] = [];
    const flushPara = () => {
      if (para.length) nodes.push(<p key={`p${pi}-${nodes.length}`} className="leading-relaxed">{inline(para.join(' '), `p${pi}-${nodes.length}`)}</p>);
      para = [];
    };
    const flushList = () => {
      if (!list) return;
      const Tag = list.ordered ? 'ol' : 'ul';
      nodes.push(
        <Tag key={`l${pi}-${nodes.length}`} className={`${list.ordered ? 'list-decimal' : 'list-disc'} pl-6 space-y-1 marker:text-slate-400 marker:font-bold`}>
          {list.items.map((it, ii) => <li key={ii}>{inline(it, `l${pi}-${nodes.length}-${ii}`)}</li>)}
        </Tag>
      );
      list = null;
    };
    for (const raw of lines) {
      const line = raw.trimEnd();
      const h = /^(#{1,3})\s+(.*)$/.exec(line);
      const ul = /^\s*[-*]\s+(.*)$/.exec(line);
      const ol = /^\s*\d+[.)]\s+(.*)$/.exec(line);
      const quote = /^>\s?(.*)$/.exec(line);
      if (!line.trim()) { flushPara(); flushList(); continue; }
      if (h) {
        flushPara(); flushList();
        const size = h[1].length === 1 ? 'text-lg' : h[1].length === 2 ? 'text-base' : 'text-sm uppercase tracking-wide';
        nodes.push(<div key={`h${pi}-${nodes.length}`} className={`${size} font-black text-slate-900 dark:text-white`}>{inline(h[2], `h${pi}-${nodes.length}`)}</div>);
      } else if (ul || ol) {
        flushPara();
        const ordered = !!ol;
        if (!list || list.ordered !== ordered) { flushList(); list = { ordered, items: [] }; }
        list.items.push((ul || ol)![1]);
      } else if (quote) {
        flushPara(); flushList();
        nodes.push(<div key={`q${pi}-${nodes.length}`} className="border-l-4 border-sky-400 bg-sky-50 dark:bg-sky-950/30 rounded-r-lg px-3 py-2 text-sky-900 dark:text-sky-200">{inline(quote[1], `q${pi}-${nodes.length}`)}</div>);
      } else {
        flushList();
        para.push(line.trim());
      }
    }
    flushPara(); flushList();
  });
  return <div className={`space-y-2.5 ${className}`}>{nodes}</div>;
}
