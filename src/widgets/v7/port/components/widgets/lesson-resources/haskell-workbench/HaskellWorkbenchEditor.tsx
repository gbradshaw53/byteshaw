/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useLayoutEffect, useRef } from 'react';
import { Play, Check, RotateCcw } from 'lucide-react';
import { HaskellActivity } from './haskellActivities';
import { HaskellConsoleLine } from './useHaskellWorkbenchState';

interface HaskellWorkbenchEditorProps {
  activity: HaskellActivity;
  code: string;
  onChangeCode: (value: string) => void;
  status: { kind: 'idle' | 'ok' | 'warn' | 'error'; text: string };
  consoleLines: HaskellConsoleLine[];
  onRun: () => void;
  onCheck: () => void;
  onReset: () => void;
  themeMode: 'light' | 'dark' | 'sepia';
}

// The app's global overrides.css force-sets input/textarea colors with
// !important based on ambient .dark/.sepia ancestor classes and on which
// bg-* utility class is literally present in the DOM (rules written for
// deliberately-fixed-theme panels elsewhere in the app) — those rules were
// winning over this editor's own text-slate-800/dark:text-slate-100
// Tailwind classes, most visibly making the code invisible (white-on-white)
// in light mode. Forcing the color with the DOM API's own 'important'
// priority (not achievable via React's style prop) is the only way to
// reliably win that fight — same approach this app's Flowchart canvas
// theming already uses for exactly this class of problem.
const EDITOR_COLORS: Record<'light' | 'dark' | 'sepia', { bg: string; text: string; gutterText: string; border: string }> = {
  light: { bg: '#f8fafc', text: '#1e293b', gutterText: '#94a3b8', border: '#cbd5e1' },
  dark: { bg: '#0b0e1a', text: '#e2e8f0', gutterText: '#64748b', border: '#334155' },
  sepia: { bg: '#fbf7f0', text: '#2b1b17', gutterText: '#a08a68', border: '#dfcda2' },
};

const STATUS_STYLES: Record<string, string> = {
  idle: 'bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border-slate-200 dark:border-slate-700',
  ok: 'bg-emerald-50 dark:bg-emerald-950/50 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-800',
  warn: 'bg-amber-50 dark:bg-amber-950/50 text-amber-700 dark:text-amber-300 border-amber-200 dark:border-amber-800',
  error: 'bg-rose-50 dark:bg-rose-950/50 text-rose-700 dark:text-rose-300 border-rose-200 dark:border-rose-800',
};
const CONSOLE_LINE_STYLES: Record<HaskellConsoleLine['cls'], string> = {
  info: 'text-slate-400',
  ok: 'text-emerald-400',
  warn: 'text-amber-400',
  err: 'text-rose-400 whitespace-pre-wrap',
  prompt: 'text-cyan-300',
};

/** Right panel: the code editor (with a synced line-number gutter and Tab
 * indentation), the Run/Check action bar with a status pill, and a GHCi-
 * styled output console. No state of its own beyond scroll/gutter sync —
 * everything else is driven by useHaskellWorkbenchState. */
export function HaskellWorkbenchEditor({ activity, code, onChangeCode, status, consoleLines, onRun, onCheck, onReset, themeMode }: HaskellWorkbenchEditorProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const gutterRef = useRef<HTMLDivElement>(null);
  const consoleRef = useRef<HTMLDivElement>(null);

  const lineCount = code.split('\n').length;
  const colors = EDITOR_COLORS[themeMode] || EDITOR_COLORS.light;

  useEffect(() => {
    if (consoleRef.current) consoleRef.current.scrollTop = consoleRef.current.scrollHeight;
  }, [consoleLines]);

  useLayoutEffect(() => {
    const ta = textareaRef.current, gutter = gutterRef.current;
    if (ta) {
      ta.style.setProperty('color', colors.text, 'important');
      ta.style.setProperty('background-color', colors.bg, 'important');
      ta.style.setProperty('caret-color', colors.text, 'important');
    }
    if (gutter) {
      gutter.style.setProperty('color', colors.gutterText, 'important');
      gutter.style.setProperty('background-color', colors.bg, 'important');
    }
  }, [colors]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      const el = e.currentTarget;
      const start = el.selectionStart, end = el.selectionEnd;
      const next = code.slice(0, start) + '  ' + code.slice(end);
      onChangeCode(next);
      requestAnimationFrame(() => { el.selectionStart = el.selectionEnd = start + 2; });
    } else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) {
      e.preventDefault();
      onRun();
    }
  };

  return (
    <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 space-y-4">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-black uppercase tracking-widest text-teal-700 dark:text-teal-400">
          <span className="w-1.5 h-1.5 rounded-full bg-teal-500" /> Sandbox
        </span>
        <code className="text-[11px] font-mono px-2.5 py-1 rounded-full bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-teal-700 dark:text-teal-300">{activity.badge}</code>
        <button
          type="button"
          onClick={onReset}
          className="ml-auto inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-bold border border-slate-300 dark:border-slate-700 text-slate-500 dark:text-slate-400 hover:border-rose-400 hover:text-rose-500 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" /> Reset to Starter Code
        </button>
      </div>

      <div className="flex rounded-xl overflow-hidden" style={{ border: `1px solid ${colors.border}` }}>
        <div
          ref={gutterRef}
          aria-hidden="true"
          className="shrink-0 select-none text-right px-2.5 py-3 font-mono text-[13px] leading-6 overflow-hidden"
          style={{ whiteSpace: 'pre', borderRight: `1px solid ${colors.border}` }}
        >
          {Array.from({ length: lineCount }, (_, i) => i + 1).join('\n')}
        </div>
        <textarea
          ref={textareaRef}
          id={`haskell-editor-input`}
          value={code}
          onChange={(e) => onChangeCode(e.target.value)}
          onKeyDown={handleKeyDown}
          onScroll={(e) => { if (gutterRef.current) gutterRef.current.scrollTop = e.currentTarget.scrollTop; }}
          spellCheck={false}
          autoCapitalize="off"
          autoComplete="off"
          aria-label="Haskell code editor"
          className="flex-1 min-w-0 resize-y font-mono text-[13px] leading-6 px-3.5 py-3 focus:outline-none"
          style={{ whiteSpace: 'pre', minHeight: 190 }}
        />
      </div>
      <p className="text-[11px] text-slate-400 dark:text-slate-500 -mt-2.5">
        Tip: one equation per line. Run with <kbd className="font-mono bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded px-1">Ctrl</kbd>+<kbd className="font-mono bg-slate-100 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded px-1">Enter</kbd>.
      </p>

      <div className="flex items-center gap-2.5 flex-wrap">
        <button
          type="button"
          onClick={onRun}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-[13px] font-extrabold bg-violet-600 hover:bg-violet-700 text-white cursor-pointer active:scale-95 transition-transform"
        >
          <Play className="w-3.5 h-3.5" /> Run Code
        </button>
        <button
          type="button"
          onClick={onCheck}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-[13px] font-extrabold bg-teal-600 hover:bg-teal-700 text-white cursor-pointer active:scale-95 transition-transform"
        >
          <Check className="w-3.5 h-3.5" /> Check Answer
        </button>
        <span className={`ml-auto inline-flex items-center gap-1.5 text-xs font-bold px-3 py-1.5 rounded-full border ${STATUS_STYLES[status.kind]}`}>
          <span className="w-1.5 h-1.5 rounded-full bg-current" /> {status.text}
        </span>
      </div>

      <div ref={consoleRef} role="log" aria-live="polite" className="rounded-xl bg-[#171423] px-4 py-3 font-mono text-[12.5px] leading-relaxed max-h-72 min-h-[190px] overflow-y-auto">
        {consoleLines.map((line, i) => (
          <div key={i} className={CONSOLE_LINE_STYLES[line.cls]}>
            {line.cls === 'prompt' ? <><span className="text-cyan-500">ghci&gt; </span>{line.text}</> : line.text}
          </div>
        ))}
      </div>
    </section>
  );
}
