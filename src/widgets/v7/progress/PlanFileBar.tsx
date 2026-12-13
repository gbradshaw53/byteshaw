import { useRef, useState } from 'react';
import { Download, HardDrive, Upload } from 'lucide-react';
import { appConfirm } from '../../../components/ui/siteDialog';

/** A plan saved to a file by "Save my plan". */
interface PlanFile<T> {
  byteshawPlan: string;
  widgetId: string;
  title: string;
  savedAt: string;
  plan: T;
}

interface Props<T> {
  /** What sort of plan, e.g. "revision-planner" (a file of another sort is refused). */
  kind: string;
  widgetId: string;
  title: string;
  /** The plan as it is now, or null when there's nothing to save yet. */
  getPlan: () => T | null;
  /** Puts a loaded plan in place (and saves it in this browser). */
  onLoad: (plan: T) => void;
  /** There is a plan here already (loading replaces it, so ask first). */
  hasPlan: boolean;
}

/**
 * For planners whose plan is kept in this browser: says so, and saves the plan
 * to a file / loads it from one (another computer, or after the browser was cleared).
 */
export default function PlanFileBar<T>({ kind, widgetId, title, getPlan, onLoad, hasPlan }: Props<T>) {
  const input = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null);

  const save = () => {
    const plan = getPlan();
    if (!plan) return setMessage({ ok: false, text: 'Nothing to save yet: build or add to your plan first.' });
    const file: PlanFile<T> = { byteshawPlan: kind, widgetId, title, savedAt: new Date().toISOString(), plan };
    const url = URL.createObjectURL(new Blob([JSON.stringify(file, null, 2)], { type: 'application/json' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(title || 'plan').replace(/[^\w -]+/g, '').trim().replace(/\s+/g, '-').toLowerCase() || 'plan'}-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMessage({ ok: true, text: 'Saved. Keep the file somewhere safe, such as your school OneDrive or Google Drive.' });
  };

  const load = async (picked: File | undefined) => {
    if (!picked) return;
    try {
      let file: PlanFile<T>;
      try {
        file = JSON.parse(await picked.text());
      } catch {
        throw new Error('That file isn’t a saved plan.');
      }
      if (!file || file.byteshawPlan !== kind || !file.plan) throw new Error('That file isn’t a saved plan from this kind of planner.');
      if (file.widgetId !== widgetId && !(await appConfirm(`That plan was saved from a different planner (“${file.title || 'untitled'}”). Its topics may not match this one. Load it anyway?`, { title: 'Load plan', confirmLabel: 'Load anyway' }))) return;
      const when = file.savedAt ? ` saved on ${new Date(file.savedAt).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}` : '';
      if (hasPlan && !(await appConfirm(`Load the plan${when}? It replaces the plan in this browser.`, { title: 'Load plan', confirmLabel: 'Load' }))) return;
      onLoad(file.plan);
      setMessage({ ok: true, text: `Plan loaded${when}.` });
    } catch (err) {
      setMessage({ ok: false, text: err instanceof Error ? err.message : 'That file couldn’t be loaded.' });
    } finally {
      if (input.current) input.current.value = '';
    }
  };

  const button =
    'inline-flex min-h-0 items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800';

  return (
    <div className="mb-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-700 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <p className="m-0 flex min-w-[220px] flex-1 items-center gap-2">
          <HardDrive size={16} className="shrink-0" aria-hidden />
          <span>
            <strong>Your plan is saved in this browser on this computer only.</strong> Save it to a file to carry on somewhere else.
          </span>
        </p>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={button} onClick={save}>
            <Download size={14} aria-hidden /> Save my plan
          </button>
          <button type="button" className={button} onClick={() => input.current?.click()}>
            <Upload size={14} aria-hidden /> Load a plan
          </button>
          <input ref={input} type="file" accept=".json,application/json" className="hidden" onChange={(e) => load(e.target.files?.[0])} />
        </div>
      </div>
      {message && <p className={`mt-2 mb-0 text-xs font-semibold ${message.ok ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}`} role="status">{message.text}</p>}
    </div>
  );
}
