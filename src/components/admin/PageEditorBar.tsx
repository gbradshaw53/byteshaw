import { useState } from 'react';
import { GraduationCap, Loader2, Palette, Save, Undo2 } from 'lucide-react';
import ThemeEditor from './ThemeEditor';
import type { PageLayout } from '../../content/types';
import type { PageDraft } from '../../hooks/usePageDraft';
import { inputClass } from '../../widgets/shared/fields';

/** Sticky bar for the page being edited: title, summary, widget layout, theme, Save and Discard. */
export default function PageEditorBar({ draft: d }: { draft: PageDraft }) {
  const [themeOpen, setThemeOpen] = useState(false);
  if (!d.draft) return null;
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
        <button
          type="button"
          title="Only shown on downehouse.byteshaw.co.uk, hidden on the public site"
          className={`btn min-h-11 px-4 ${d.draft.audience === 'downehouse' ? 'btn-amber' : 'btn-outline'}`}
          onClick={() => d.setMeta({ audience: d.draft!.audience === 'downehouse' ? undefined : 'downehouse' })}
        >
          <GraduationCap size={16} /> Downe House only
        </button>
        <div className="flex items-center gap-2">
          <span className={`text-sm font-bold ${d.dirty ? 'text-amber-ink' : 'text-muted'}`} aria-live="polite">
            {d.saving ? 'Saving…' : d.dirty ? '● Unsaved changes' : 'All changes saved'}
          </span>
          <button type="button" className="btn btn-outline min-h-11 px-4" disabled={!d.dirty || d.saving} onClick={() => window.confirm('Throw away your unsaved changes?') && d.discard()}>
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
