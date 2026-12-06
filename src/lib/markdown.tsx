import type { ReactNode } from 'react';

/**
 * A small, safe Markdown renderer for text widgets. Builds React elements
 * (never raw HTML), so nothing typed into a widget can run as code.
 * Supports: # ## ### headings, paragraphs, - / * bullet lists, 1. numbered
 * lists, > quotes, ``` code blocks, **bold**, *italic*, `code`, [links](url).
 */

const SAFE_URL = /^(https?:|mailto:|\/|#)/i;

function inline(text: string, keyBase: string): ReactNode[] {
  const out: ReactNode[] = [];
  const re = /(\*\*([^*]+)\*\*|\*([^*]+)\*|`([^`]+)`|\[([^\]]+)\]\(([^)\s]+)\))/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let i = 0;
  while ((m = re.exec(text))) {
    if (m.index > last) out.push(text.slice(last, m.index));
    const key = `${keyBase}-${i++}`;
    if (m[2]) out.push(<strong key={key}>{m[2]}</strong>);
    else if (m[3]) out.push(<em key={key}>{m[3]}</em>);
    else if (m[4]) out.push(<code key={key} className="rounded bg-surface2 px-1.5 py-0.5 font-mono text-[0.9em]">{m[4]}</code>);
    else if (m[5]) {
      const url = m[6];
      out.push(
        SAFE_URL.test(url) ? (
          <a key={key} href={url} className="font-semibold text-teal underline" {...(/^https?:/i.test(url) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}>
            {m[5]}
          </a>
        ) : (
          m[5]
        ),
      );
    }
    last = re.lastIndex;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

export function Markdown({ source }: { source: string }) {
  const lines = source.replace(/\r\n/g, '\n').split('\n');
  const blocks: ReactNode[] = [];
  let i = 0;
  let k = 0;
  const key = () => `md-${k++}`;

  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i++;
      continue;
    }
    if (line.startsWith('```')) {
      const code: string[] = [];
      i++;
      while (i < lines.length && !lines[i].startsWith('```')) code.push(lines[i++]);
      i++;
      blocks.push(
        <pre key={key()} className="my-3 overflow-auto rounded-xl bg-code p-4 font-mono text-[13px] text-[#e6eef8]">
          {code.join('\n')}
        </pre>,
      );
      continue;
    }
    const heading = /^(#{1,3})\s+(.*)$/.exec(line);
    if (heading) {
      const level = heading[1].length;
      const k2 = key();
      const content = inline(heading[2], k2);
      blocks.push(
        level === 1 ? <h2 key={k2} className="mt-5 mb-2 text-2xl">{content}</h2>
          : level === 2 ? <h3 key={k2} className="mt-4 mb-2 text-xl">{content}</h3>
            : <h4 key={k2} className="mt-3 mb-1.5 text-lg">{content}</h4>,
      );
      i++;
      continue;
    }
    const listMatch = /^(\s*)([-*]|\d+\.)\s+/.exec(line);
    if (listMatch) {
      const ordered = /\d/.test(listMatch[2]);
      const items: ReactNode[] = [];
      while (i < lines.length && /^\s*([-*]|\d+\.)\s+/.test(lines[i]) && /\d/.test(/^\s*([-*]|\d+\.)/.exec(lines[i])![1]) === ordered) {
        const k2 = key();
        items.push(<li key={k2}>{inline(lines[i].replace(/^\s*([-*]|\d+\.)\s+/, ''), k2)}</li>);
        i++;
      }
      blocks.push(
        ordered ? <ol key={key()} className="my-2 list-decimal pl-6">{items}</ol> : <ul key={key()} className="my-2 list-disc pl-6">{items}</ul>,
      );
      continue;
    }
    if (line.startsWith('>')) {
      const quote: string[] = [];
      while (i < lines.length && lines[i].startsWith('>')) quote.push(lines[i++].replace(/^>\s?/, ''));
      const k2 = key();
      blocks.push(<blockquote key={k2} className="my-3 border-l-4 border-teal pl-4 text-muted">{inline(quote.join(' '), k2)}</blockquote>);
      continue;
    }
    const para: string[] = [];
    while (i < lines.length && lines[i].trim() && !/^(#{1,3}\s|```|>|\s*([-*]|\d+\.)\s)/.test(lines[i])) para.push(lines[i++]);
    const k2 = key();
    blocks.push(<p key={k2} className="my-2.5">{inline(para.join(' '), k2)}</p>);
  }
  return <div className="text-[16px] leading-relaxed">{blocks}</div>;
}
