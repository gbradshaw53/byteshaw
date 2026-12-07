/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { highlight as prismHighlight, languages } from 'prismjs';
import 'prismjs/components/prism-python';
import 'prismjs/themes/prism-tomorrow.css';
import { Copy, Check, WrapText } from 'lucide-react';

const FONT = { fontFamily: '"Fira Code", "JetBrains Mono", Consolas, monospace', fontSize: 13, lineHeight: '1.65' };

/** Splits Prism's HTML into one string per line. A token that spans lines
 *  (e.g. a triple-quoted string) is closed at each line end and reopened
 *  on the next, so every line is valid HTML on its own. */
function splitHighlighted(html: string): string[] {
  const out: string[] = [];
  const open: string[] = [];
  for (const raw of html.split('\n')) {
    let line = open.join('') + raw;
    for (const m of raw.matchAll(/<span[^>]*>|<\/span>/g)) {
      if (m[0] === '</span>') open.pop(); else open.push(m[0]);
    }
    line += '</span>'.repeat(open.length);
    out.push(line || ' ');
  }
  return out;
}

/** Turns a line's leading spaces (after any reopened span tags) into
 *  non-breaking spaces, so the indentation can never be collapsed by a
 *  page style. */
function keepIndent(line: string): string {
  return line.replace(/^((?:<span[^>]*>)*)( +)/, (_, tags: string, sp: string) => tags + '&nbsp;'.repeat(sp.length));
}

/** Read-only, syntax-highlighted code with line numbers, the indentation
 *  kept exactly as typed (tabs shown as 4 spaces), a copy button and an
 *  optional wrap toggle. Prism escapes the code before colouring it, so the
 *  HTML it returns is safe to render. */
export function PrepCodeView({ code, label = 'Python' }: { code: string; label?: string }) {
  const [wrap, setWrap] = useState(false);
  const [copied, setCopied] = useState(false);
  const clean = useMemo(() => code.replace(/\r\n?/g, '\n').replace(/\t/g, '    ').replace(/\s+$/, ''), [code]);
  const lines = useMemo(() => splitHighlighted(prismHighlight(clean, languages.python, 'python')), [clean]);

  const copy = async () => {
    try { await navigator.clipboard.writeText(clean); setCopied(true); setTimeout(() => setCopied(false), 1500); } catch { /* clipboard blocked */ }
  };

  return (
    <div className="rounded-xl overflow-hidden border border-slate-800 bg-[#1d1f21] shadow-inner">
      <div className="flex items-center justify-between gap-2 px-3 py-1.5 bg-slate-900 border-b border-slate-800">
        <div className="flex items-center gap-2">
          <span className="flex gap-1"><i className="w-2.5 h-2.5 rounded-full bg-rose-400/80" /><i className="w-2.5 h-2.5 rounded-full bg-amber-400/80" /><i className="w-2.5 h-2.5 rounded-full bg-emerald-400/80" /></span>
          <span className="text-[11px] font-semibold text-slate-400">{label} · {lines.length} line{lines.length === 1 ? '' : 's'}</span>
        </div>
        <div className="flex items-center gap-1">
          <button type="button" onClick={() => setWrap((w) => !w)} className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold cursor-pointer ${wrap ? 'bg-slate-700 text-white' : 'text-slate-400 hover:text-white hover:bg-slate-800'}`} title="Wrap long lines"><WrapText className="w-3.5 h-3.5" /> Wrap</button>
          <button type="button" onClick={copy} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[11px] font-semibold text-slate-400 hover:text-white hover:bg-slate-800 cursor-pointer" title="Copy code">{copied ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />} {copied ? 'Copied' : 'Copy'}</button>
        </div>
      </div>
      <div className="overflow-x-auto max-h-[480px] overflow-y-auto">
        <table className="border-collapse w-full" style={FONT}>
          <tbody>
            {lines.map((html, i) => (
              <tr key={i} className="hover:bg-white/[0.03]">
                <td className="select-none text-right align-top pl-3 pr-3 text-slate-600 border-r border-slate-800 w-px">{i + 1}</td>
                <td className={`pl-4 pr-4 align-top text-slate-100 ${wrap ? 'whitespace-pre-wrap break-words' : 'whitespace-pre'}`}>
                  <code className="language-python" style={{ background: 'none', textShadow: 'none', padding: 0, whiteSpace: wrap ? 'pre-wrap' : 'pre', ...FONT }} dangerouslySetInnerHTML={{ __html: keepIndent(html) }} />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

/** A student's photo, or their initials in a coloured circle. */
export function StudentFace({ name, photoUrl, size = 36 }: { name: string; photoUrl?: string | null; size?: number }) {
  const [broken, setBroken] = useState(false);
  const initials = name.split(/[\s,]+/).filter(Boolean).map((p) => p[0]).slice(0, 2).join('').toUpperCase();
  const hue = [...name].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 0);
  const style = { width: size, height: size, fontSize: Math.round(size * 0.36) };
  if (photoUrl && !broken) {
    return <img src={photoUrl} alt="" onError={() => setBroken(true)} className="shrink-0 rounded-full object-cover ring-2 ring-white dark:ring-slate-800 shadow-sm" style={style} />;
  }
  return <span className="shrink-0 rounded-full flex items-center justify-center font-bold text-white ring-2 ring-white dark:ring-slate-800 shadow-sm" style={{ ...style, background: `hsl(${hue} 55% 50%)` }}>{initials || '?'}</span>;
}
