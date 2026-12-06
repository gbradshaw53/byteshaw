/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Copy, Check } from 'lucide-react';

const esc = (s: string) => s.replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]!));

/** Puts the pupil's code on the clipboard to paste elsewhere (e.g. OneNote).
 *  Copies a monospaced HTML version too, so OneNote/Word keep the
 *  indentation and look like code, plus plain text for everything else. */
async function copyCode(code: string): Promise<boolean> {
  const html = `<pre style="font-family:Consolas,'Courier New',monospace;font-size:11pt;white-space:pre">${esc(code)}</pre>`;
  try {
    if (navigator.clipboard && typeof ClipboardItem !== 'undefined') {
      await navigator.clipboard.write([new ClipboardItem({
        'text/plain': new Blob([code], { type: 'text/plain' }),
        'text/html': new Blob([html], { type: 'text/html' }),
      })]);
      return true;
    }
  } catch { /* fall through to plain text */ }
  try { await navigator.clipboard.writeText(code); return true; } catch { /* older browsers */ }
  try {
    const ta = document.createElement('textarea');
    ta.value = code; ta.style.position = 'fixed'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  } catch { return false; }
}

export default function PyBasicsCopyCode({ code, themeMode }: { code: string; themeMode?: string }) {
  const [state, setState] = React.useState<'idle' | 'done' | 'failed'>('idle');
  const light = themeMode === 'light';
  const onClick = async () => {
    setState((await copyCode(code)) ? 'done' : 'failed');
    setTimeout(() => setState('idle'), 2500);
  };
  return (
    <div className={`px-4 py-2 border-t flex items-center justify-end gap-2 ${light ? 'bg-slate-50 border-slate-300' : 'bg-slate-900 border-slate-800'}`}>
      {state === 'failed' && <span className="text-[11px] font-bold text-rose-500">Couldn't copy — select your code and press Ctrl+C</span>}
      <button
        type="button"
        onClick={onClick}
        disabled={!code.trim()}
        title="Copy your code to paste into OneNote or anywhere else"
        className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border transition cursor-pointer disabled:opacity-40 ${
          state === 'done'
            ? 'bg-emerald-600 border-emerald-600 text-white'
            : light ? 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100' : 'bg-slate-800 border-slate-700 text-slate-200 hover:bg-slate-700'
        }`}
      >
        {state === 'done' ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
        {state === 'done' ? 'Copied! Now paste it (Ctrl+V)' : 'Copy code'}
      </button>
    </div>
  );
}
