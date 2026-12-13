import { useEffect, useRef, useState, type ElementType } from 'react';
import { createRoot } from 'react-dom/client';
import { AlertTriangle, CheckCircle2, Info, Trash2 } from 'lucide-react';

/**
 * ByteShaw's own message, yes/no and text boxes in the site's colours and font,
 * used instead of the browser's alert(), confirm() and prompt() everywhere
 * (V7's appDialog and the V7 shims hand over to these too).
 * Each returns a promise, so callers `await` the answer.
 */

export type DialogTone = 'info' | 'success' | 'warning' | 'danger' | 'error';

export interface DialogOptions {
  title?: string;
  tone?: DialogTone;
  confirmLabel?: string;
  cancelLabel?: string;
}

export interface PromptOptions extends DialogOptions {
  placeholder?: string;
  /** Offered as the user types (e.g. existing section names). */
  suggestions?: string[];
}

export interface ChooseOptions extends DialogOptions {
  /** The choices, shown in a drop-down. */
  choices: { value: string; label: string }[];
  /** Adds a last choice (this label) that lets the user type a new value. */
  newLabel?: string;
  newPlaceholder?: string;
}

const TONES: Record<DialogTone, { icon: ElementType; ring: string; button: string }> = {
  info: { icon: Info, ring: 'bg-sky-soft text-sky', button: 'btn-teal' },
  success: { icon: CheckCircle2, ring: 'bg-correct text-correct-ink', button: 'btn-teal' },
  warning: { icon: AlertTriangle, ring: 'bg-amber-soft text-amber-ink', button: 'btn-teal' },
  danger: { icon: Trash2, ring: 'bg-coral-soft text-coral', button: 'btn-danger' },
  error: { icon: AlertTriangle, ring: 'bg-coral-soft text-coral', button: 'btn-teal' },
};

/** A message that doesn't name its tone gets one from its wording. */
function guessTone(message: string, kind: Kind): DialogTone {
  if (kind === 'prompt' || kind === 'choose') return 'info';
  if (kind === 'confirm') return /\b(delete|remove|clear|throw away|discard|lose|erase|reset|unsubmit)\b/i.test(message) ? 'danger' : 'warning';
  if (/^\s*(❌|⚠️)|\b(fail(ed|ure)?|error|could ?n[o'’]t|cannot|can[’']t|invalid|not (allowed|permitted|found)|denied|forbidden|isn[’']t)\b/i.test(message)) return 'error';
  if (/^\s*(✅|🎉)|\b(success(fully)?|saved|imported|copied|done)\b/i.test(message)) return 'success';
  return 'info';
}

type Kind = 'alert' | 'confirm' | 'prompt' | 'choose';
const NEW = '\u0000new';

interface Props {
  message: string;
  kind: Kind;
  opts: PromptOptions & Partial<ChooseOptions>;
  initial?: string;
  onDone: (ok: boolean, value?: string) => void;
}

function SiteDialog({ message, kind, opts, initial, onDone }: Props) {
  const tone = TONES[opts.tone || guessTone(message, kind)];
  const Icon = tone.icon;
  const okRef = useRef<HTMLButtonElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const boxRef = useRef<HTMLDivElement>(null);
  const listId = useRef(`dlg-${Math.random().toString(36).slice(2)}`).current;
  const selectRef = useRef<HTMLSelectElement>(null);
  const [picked, setPicked] = useState(initial ?? '');
  const finish = (ok: boolean) => {
    const sel = selectRef.current?.value;
    if (ok && sel === NEW && !inputRef.current?.value.trim()) return inputRef.current?.focus();
    onDone(ok, sel !== undefined && sel !== NEW ? sel : inputRef.current?.value);
  };

  useEffect(() => {
    if (inputRef.current) inputRef.current.select();
    else if (selectRef.current) selectRef.current.focus();
    else okRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); finish(false); }
      else if (e.key === 'Enter' && !(e.target instanceof HTMLButtonElement) && !(e.target instanceof HTMLSelectElement)) { e.preventDefault(); finish(true); }
      else if (e.key === 'Tab' && boxRef.current) {
        // Keep the keyboard inside the box.
        const items = [...boxRef.current.querySelectorAll<HTMLElement>('input, select, button')];
        const first = items[0], last = items[items.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div className="fixed inset-0 z-[100050] flex items-center justify-center bg-navy/55 p-4 backdrop-blur-sm" onMouseDown={(e) => e.target === e.currentTarget && kind !== 'alert' && finish(false)}>
      <div ref={boxRef} role={kind === 'alert' ? 'alertdialog' : 'dialog'} aria-modal="true" aria-labelledby={`${listId}-msg`} className="w-full max-w-md rounded-2xl border-2 border-line bg-card p-5 text-left font-sans text-ink shadow-2xl">
        <div className="flex items-start gap-3">
          <div className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${tone.ring}`}><Icon size={20} aria-hidden="true" /></div>
          <div className="min-w-0 flex-1">
            {opts.title && <h2 className="mt-0 mb-1 text-lg">{opts.title}</h2>}
            <p id={`${listId}-msg`} className="m-0 text-[15px] leading-relaxed whitespace-pre-line">{message}</p>
            {kind === 'choose' && (
              <>
                <select ref={selectRef} value={picked} onChange={(e) => { setPicked(e.target.value); if (e.target.value === NEW) setTimeout(() => inputRef.current?.focus()); }} aria-label={opts.title || message} className="mt-3 w-full rounded-lg border border-line bg-page px-3 py-2 text-[15px] text-ink">
                  {opts.choices?.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
                  {opts.newLabel && <option value={NEW}>{opts.newLabel}</option>}
                </select>
                {picked === NEW && <input ref={inputRef} placeholder={opts.newPlaceholder} aria-label={opts.newLabel} className="mt-2 w-full rounded-lg border border-line bg-page px-3 py-2 text-[15px] text-ink" />}
              </>
            )}
            {kind === 'prompt' && (
              <>
                <input ref={inputRef} defaultValue={initial} placeholder={opts.placeholder} list={opts.suggestions?.length ? listId : undefined} aria-label={opts.title || message} className="mt-3 w-full rounded-lg border border-line bg-page px-3 py-2 text-[15px] text-ink" />
                {!!opts.suggestions?.length && <datalist id={listId}>{opts.suggestions.map((s) => <option key={s} value={s} />)}</datalist>}
              </>
            )}
          </div>
        </div>
        <div className="mt-5 flex flex-wrap justify-end gap-2">
          {kind !== 'alert' && (
            <button type="button" className="btn btn-outline min-h-11 px-4 py-2" onClick={() => finish(false)}>{opts.cancelLabel || 'Cancel'}</button>
          )}
          <button ref={okRef} type="button" className={`btn ${tone.button} min-h-11 px-4 py-2`} onClick={() => finish(true)}>{opts.confirmLabel || 'OK'}</button>
        </div>
      </div>
    </div>
  );
}

function show(message: unknown, kind: Kind, opts: PromptOptions & Partial<ChooseOptions> = {}, initial?: string): Promise<{ ok: boolean; value?: string }> {
  return new Promise((resolve) => {
    const before = document.activeElement as HTMLElement | null;
    const host = document.createElement('div');
    document.body.appendChild(host);
    const root = createRoot(host);
    const done = (ok: boolean, value?: string) => {
      root.unmount();
      host.remove();
      before?.focus?.();
      resolve({ ok, value });
    };
    root.render(<SiteDialog message={String(message ?? '')} kind={kind} opts={opts} initial={initial} onDone={done} />);
  });
}

/** A message with an OK button (instead of alert()). */
export function appAlert(message: unknown, opts: DialogOptions = {}): Promise<void> {
  return show(message, 'alert', opts).then(() => undefined);
}

/** A yes/no question (instead of confirm()): true when confirmed. */
export function appConfirm(message: string, opts: DialogOptions = {}): Promise<boolean> {
  return show(message, 'confirm', opts).then((r) => r.ok);
}

/** Asks for some text (instead of prompt()): the text, or null when cancelled. */
export function appPrompt(message: string, defaultValue = '', opts: PromptOptions = {}): Promise<string | null> {
  return show(message, 'prompt', opts, defaultValue).then((r) => (r.ok ? r.value ?? '' : null));
}

/** A choice from a drop-down (with an optional "new…" entry to type one): the value, or null when cancelled. */
export function appChoose(message: string, current: string, opts: ChooseOptions): Promise<string | null> {
  return show(message, 'choose', opts, current).then((r) => (r.ok ? (r.value ?? '').trim() : null));
}

/** An error message. */
export function appError(message: string): Promise<void> {
  return appAlert(message, { tone: 'error', title: 'Something went wrong' });
}

// Same-site frames (e.g. V7's turtle page in /public) use these through window.parent.byteshawDialogs.
declare global {
  interface Window {
    byteshawDialogs?: { appAlert: typeof appAlert; appConfirm: typeof appConfirm; appPrompt: typeof appPrompt };
  }
}
if (typeof window !== 'undefined') window.byteshawDialogs = { appAlert, appConfirm, appPrompt };
