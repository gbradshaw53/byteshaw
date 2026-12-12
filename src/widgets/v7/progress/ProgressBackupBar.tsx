import { useRef, useState } from 'react';
import { Download, HardDrive, Upload } from 'lucide-react';
import { downloadProgress, readProgressFile, restoreProgress } from './progressBackup';
import { appConfirm } from '../../../components/ui/siteDialog';

/**
 * Tells pupils where their progress is kept and lets them save it to a file
 * and load it again (another computer, or after the browser was cleared).
 * Sits inside the apps' light/dark wrapper, so it uses dark: colours.
 */
export default function ProgressBackupBar() {
  const input = useRef<HTMLInputElement>(null);
  const [message, setMessage] = useState<{ text: string; ok: boolean } | null>(null);

  const save = () => {
    try {
      const n = downloadProgress();
      setMessage(
        n
          ? { ok: true, text: 'Saved. Keep the file somewhere safe, such as your school OneDrive or Google Drive.' }
          : { ok: false, text: 'Nothing to save yet: there’s no progress in this browser.' },
      );
    } catch {
      setMessage({ ok: false, text: 'Your progress couldn’t be saved in this browser.' });
    }
  };

  const load = async (file: File | undefined) => {
    if (!file) return;
    try {
      const data = await readProgressFile(file);
      const count = Object.keys(data.items).length;
      if (!count) return setMessage({ ok: false, text: 'That file has no progress in it.' });
      const when = data.savedAt ? ` saved on ${new Date(data.savedAt).toLocaleString('en-GB', { dateStyle: 'medium', timeStyle: 'short' })}` : '';
      if (!(await appConfirm(`Load the progress${when}?\n\nWork in that file replaces the same work in this browser.`, { title: 'Load progress', confirmLabel: 'Load' }))) return;
      restoreProgress(data);
      window.location.reload();
    } catch (err) {
      setMessage({ ok: false, text: err instanceof Error ? err.message : 'That file couldn’t be loaded.' });
    } finally {
      if (input.current) input.current.value = '';
    }
  };

  const button =
    'inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs font-bold text-slate-700 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-amber-500 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800';

  return (
    <div className="mb-3 rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-700 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-300">
      <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
        <p className="m-0 flex min-w-[220px] flex-1 items-center gap-2">
          <HardDrive size={16} className="shrink-0" aria-hidden />
          <span>
            <strong>Your progress is saved in this browser on this computer only.</strong> Save it to a file to carry on somewhere else.
          </span>
        </p>
        <div className="flex flex-wrap gap-2">
          <button type="button" className={button} onClick={save}>
            <Download size={14} aria-hidden /> Save my progress
          </button>
          <button type="button" className={button} onClick={() => input.current?.click()}>
            <Upload size={14} aria-hidden /> Load my progress
          </button>
          <input ref={input} type="file" accept=".json,application/json" hidden onChange={(e) => load(e.target.files?.[0])} />
        </div>
      </div>
      {message && (
        <p role="status" className={`mt-2 mb-0 text-xs font-semibold ${message.ok ? 'text-emerald-700 dark:text-emerald-400' : 'text-rose-700 dark:text-rose-400'}`}>
          {message.text}
        </p>
      )}
    </div>
  );
}
