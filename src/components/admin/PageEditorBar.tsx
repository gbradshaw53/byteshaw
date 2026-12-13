import { useState } from 'react';
import { Eye, FolderInput, Loader2, Palette, Save, Undo2 } from 'lucide-react';
import AudienceSelect from './AudienceSelect';
import ThemeEditor from './ThemeEditor';
import type { PageLayout } from '../../content/types';
import type { PageDraft } from '../../hooks/usePageDraft';
import { inputClass } from '../../widgets/shared/fields';
import { appAlert, appConfirm, appError } from '../ui/siteDialog';
import { headingLabel, moveToHeading } from './moveToHeading';

/** Sticky bar for the page being edited: title, summary, widget layout, theme, Save and Discard. */
export default function PageEditorBar({ draft: d, onPreview }: { draft: PageDraft; onPreview: () => void }) {
  const [themeOpen, setThemeOpen] = useState(false);
  const [moving, setMoving] = useState(false);
  if (!d.draft) return null;
  const page = d.draft;

  /** Section / sub-section are saved straight away (not with Save), so unsaved edits must be saved first. */
  const changeHeading = async () => {
    if (d.dirty) return appAlert('Save or discard your changes first, then change the section.', { title: 'Unsaved changes' });
    setMoving(true);
    try {
      if (await moveToHeading(page.stage, page)) d.reload();
    } catch (e) {
      void appError((e as Error).message);
    } finally {
      setMoving(false);
    }
  };
  return (
    <div className="sticky top-[73px] z-40 mb-5 rounded-2xl border-2 border-amber bg-card p-3.5 shadow-lg">
      <div className="flex flex-wrap items-end gap-3">
        <label className="grid min-w-[200px] flex-[2] gap-1 text-xs font-bold text-muted">
          Page title
          <input className={`${inputClass} font-bold text-ink`} value={d.draft.title} onChange={(e) => d.setMeta({ title: e.target.value })} />
        </label>
        <label className="grid min-w-[200px] flex-[3] gap-1 text-xs font-bold text-muted">
          Summary (shown in the page list)
          <input className={`${inputClass} text-ink`} value={d.draft.summary} onChange={(e) => d.setMeta({ summary: e.target.value })} />
        </label>
        <label className="grid gap-1 text-xs font-bold text-muted">
          Widgets shown as
          <select className={`${inputClass} text-ink`} value={d.draft.layout ?? 'icons'} onChange={(e) => d.setMeta({ layout: e.target.value as PageLayout })}>
            <option value="icons">Icons (open when clicked)</option>
            <option value="full">Full size</option>
          </select>
        </label>
        <button type="button" onClick={() => setThemeOpen((o) => !o)} aria-expanded={themeOpen} className={`btn min-h-11 px-4 ${themeOpen || d.draft.theme ? 'btn-amber' : 'btn-outline'}`}>
          <Palette size={16} /> Theme
        </button>
        <div className="grid gap-1 text-xs font-bold text-muted">
          Section and sub-section
          <button type="button" onClick={changeHeading} disabled={moving} title="Move this page to another section or sub-section, or make a new one" className={`${inputClass} flex max-w-[280px] items-center gap-2 text-left text-ink hover:border-teal`}>
            {moving ? <Loader2 size={15} className="shrink-0 animate-spin" /> : <FolderInput size={15} className="shrink-0 text-teal" />}
            <span className="truncate">{headingLabel(page)}</span>
          </button>
        </div>
        <label className="grid gap-1 text-xs font-bold text-muted">
          Shown to
          <AudienceSelect value={d.draft.audience} onChange={(audience) => d.setMeta({ audience })} className={`${inputClass} text-ink`} />
        </label>
        <div className="flex items-center gap-2">
          <span className={`text-sm font-bold ${d.dirty ? 'text-amber-ink' : 'text-muted'}`} aria-live="polite">
            {d.saving ? 'Saving…' : d.dirty ? '● Unsaved changes' : 'All changes saved'}
          </span>
          <button type="button" className="btn btn-outline min-h-11 px-4" onClick={onPreview} title="See the page as readers do (your unsaved changes stay)">
            <Eye size={16} /> Preview
          </button>
          <button type="button" className="btn btn-outline min-h-11 px-4" disabled={!d.dirty || d.saving} onClick={async () => (await appConfirm('Throw away your unsaved changes?', { title: 'Discard changes', confirmLabel: 'Discard' })) && d.discard()}>
            <Undo2 size={16} /> Discard
          </button>
          <button type="button" className="btn btn-teal min-h-11 px-4 disabled:opacity-50" disabled={!d.dirty || d.saving || !d.draft.title.trim()} onClick={d.save}>
            {d.saving ? <Loader2 size={16} className="animate-spin" /> : <Save size={16} />} Save
          </button>
        </div>
      </div>
      {d.error && <p className="mt-2 mb-0 font-semibold text-coral" role="alert">{d.error}</p>}
      {themeOpen && (
        <div className="mt-3 max-h-[60vh] overflow-y-auto rounded-xl border border-line bg-page p-4">
          <ThemeEditor theme={d.draft.theme} onChange={(theme) => d.setMeta({ theme })} />
        </div>
      )}
    </div>
  );
}
