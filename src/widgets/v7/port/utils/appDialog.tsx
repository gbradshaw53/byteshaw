/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { AlertTriangle, Info, CheckCircle2 } from 'lucide-react';

type Tone = 'info' | 'error' | 'success' | 'warning';

interface DialogOptions {
  title?: string;
  tone?: Tone;
  confirmLabel?: string;
  cancelLabel?: string;
}

const TONES: Record<Tone, { icon: React.ElementType; ring: string; button: string }> = {
  info: { icon: Info, ring: 'bg-indigo-100 text-indigo-600', button: 'bg-indigo-600 hover:bg-indigo-500' },
  success: { icon: CheckCircle2, ring: 'bg-emerald-100 text-emerald-600', button: 'bg-emerald-600 hover:bg-emerald-500' },
  warning: { icon: AlertTriangle, ring: 'bg-amber-100 text-amber-600', button: 'bg-amber-600 hover:bg-amber-500' },
  error: { icon: AlertTriangle, ring: 'bg-rose-100 text-rose-600', button: 'bg-rose-600 hover:bg-rose-500' },
};

// A message that doesn't name its tone picks one from its wording, so the
// many plain "Failed to…" / "✅ Saved" alerts read as errors and successes.
function guessTone(message: string, isConfirm: boolean): Tone {
  if (isConfirm) return 'warning';
  if (/^\s*(❌|⚠️)|\b(fail(ed|ure)?|error|could ?n[o']t|cannot|can't|invalid|not (allowed|permitted|found)|denied|forbidden)\b/i.test(message)) return 'error';
  if (/^\s*(✅|🎉)|\b(success(fully)?|saved|imported|copied|done)\b/i.test(message)) return 'success';
  return 'info';
}

function Dialog({ message, opts, isConfirm, input, onDone }: { message: string; opts: DialogOptions; isConfirm: boolean; input?: { value: string; placeholder?: string }; onDone: (ok: boolean, value?: string) => void }) {
  const tone = TONES[opts.tone || guessTone(message, isConfirm)];
  const Icon = tone.icon;
  const okRef = useRef<HTMLButtonElement | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);
  const finish = (ok: boolean) => onDone(ok, inputRef.current?.value);
  useEffect(() => {
    if (inputRef.current) inputRef.current.select();
    else okRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') finish(false);
      if (e.key === 'Enter') { e.preventDefault(); finish(true); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [onDone]);

  return (
    <div className="fixed inset-0 z-[100050] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div className="max-w-md w-full bg-white dark:bg-slate-900 rounded-2xl shadow-2xl p-5 text-left space-y-4 border border-slate-200 dark:border-slate-700">
        <div className="flex items-start gap-3">
          <div className={`shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${tone.ring}`}><Icon className="w-5 h-5" /></div>
          <div className="min-w-0">
            {opts.title && <h3 className="text-base font-black text-slate-900 dark:text-slate-100 mb-1">{opts.title}</h3>}
            <p className="text-sm text-slate-700 dark:text-slate-300 whitespace-pre-line leading-relaxed">{message}</p>
            {input && (
              <input ref={inputRef} defaultValue={input.value} placeholder={input.placeholder} className="mt-3 w-full px-3 py-2 rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 text-sm text-slate-900 dark:text-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500" />
            )}
          </div>
        </div>
        <div className="flex justify-end gap-2">
          {isConfirm && (
            <button type="button" onClick={() => finish(false)} className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-sm font-bold text-slate-700 dark:text-slate-200 cursor-pointer">
              {opts.cancelLabel || 'Cancel'}
            </button>
          )}
          <button ref={okRef} type="button" onClick={() => finish(true)} className={`px-4 py-2 rounded-xl text-sm font-bold text-white cursor-pointer ${tone.button}`}>
            {opts.confirmLabel || 'OK'}
          </button>
        </div>
      </div>
    </div>
  );
}

function show(message: string, opts: DialogOptions, isConfirm: boolean, input?: { value: string; placeholder?: string }): Promise<{ ok: boolean; value?: string }> {
  return new Promise((resolve) => {
    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = createRoot(host);
    const done = (ok: boolean, value?: string) => {
      root.unmount();
      host.remove();
      resolve({ ok, value });
    };
    root.render(<Dialog message={String(message ?? '')} opts={opts} isConfirm={isConfirm} input={input} onDone={done} />);
  });
}

/** The app's own message box (instead of the browser's alert()). */
export function appAlert(message: unknown, opts: DialogOptions = {}): Promise<void> {
  return show(String(message ?? ""), opts, false).then(() => undefined);
}

/** The app's own yes/no box (instead of window.confirm) — resolves true on confirm. */
export function appConfirm(message: string, opts: DialogOptions = {}): Promise<boolean> {
  return show(message, opts, true).then((r) => r.ok);
}

/** The app's own text box (instead of window.prompt) — resolves the typed
 *  text, or null when cancelled, exactly like prompt(). */
export function appPrompt(message: string, defaultValue = '', opts: DialogOptions & { placeholder?: string } = {}): Promise<string | null> {
  return show(message, { tone: 'info', ...opts }, true, { value: defaultValue, placeholder: opts.placeholder }).then((r) => (r.ok ? r.value ?? '' : null));
}

/** An error message in the app's own box. */
export function appError(message: string): Promise<void> {
  return appAlert(message, { tone: 'error', title: 'Something went wrong' });
}
