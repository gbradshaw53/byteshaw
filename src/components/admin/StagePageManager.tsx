import { useCallback, useEffect, useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowDown, ArrowUp, ChevronDown, FolderInput, FolderPlus, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { groupBySection, type Page, type PageSummary, type StageKey } from '../../content/types';
import { apiFetch } from '../../lib/api';
import { IconButton, inputClass } from '../../widgets/shared/fields';
import { appChoose, appConfirm, appPrompt } from '../ui/siteDialog';

interface Props {
  stage: StageKey;
  pages: PageSummary[];
  onChanged: () => void;
}

/**
 * Admin tools on a stage page: pages grouped by section (each folds away),
 * with search, add, move, change section and delete. Pages opened from
 * lesson cards are tucked away in each section until asked for.
 */
export default function StagePageManager({ stage, pages, onChanged }: Props) {
  const navigate = useNavigate();
  const [title, setTitle] = useState('');
  const [section, setSection] = useState('');
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<Set<string>>(new Set());
  const [showLessons, setShowLessons] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const titleRef = useRef<HTMLInputElement>(null);
  // Sections with no pages yet are saved on the server (server/routes/sectionRoutes.ts).
  const [saved, setSaved] = useState<string[]>([]);
  const loadSaved = useCallback(
    () => apiFetch<{ sections: string[] }>(`/api/stages/${stage}/sections`).then((r) => setSaved(r.sections)).catch(() => undefined),
    [stage],
  );
  useEffect(() => {
    loadSaved();
  }, [loadSaved]);
  const pageSections = [...new Set(pages.map((p) => p.section).filter(Boolean))] as string[];
  const emptySections = saved.filter((s) => !pageSections.includes(s));
  const sections = [...pageSections, ...emptySections];

  const run = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    setError('');
    try {
      await fn();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  const create = (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;
    run(async () => {
      const page = await apiFetch<Page>('/api/pages', { method: 'POST', body: { stage, title: title.trim(), section: section.trim() } });
      // New pages go to the end of the stage: put this one after the last page of its section instead.
      const last = [...pages].reverse().find((x) => (x.section || '') === section.trim());
      if (last && last.id !== pages[pages.length - 1]?.id) {
        const ids = pages.map((x) => x.id);
        ids.splice(ids.indexOf(last.id) + 1, 0, page.id);
        await apiFetch(`/api/stages/${stage}/order`, { method: 'PUT', body: { ids } });
      }
      setTitle('');
      navigate(`/learn/${stage}/${page.slug}`);
    });
  };

  /** Moves a page before/after another (its visible neighbour), keeping every other page's place. */
  const moveNextTo = (page: PageSummary, neighbour: PageSummary, dir: -1 | 1) =>
    run(async () => {
      const ids = pages.map((p) => p.id).filter((id) => id !== page.id);
      const at = ids.indexOf(neighbour.id) + (dir === 1 ? 1 : 0);
      ids.splice(at, 0, page.id);
      await apiFetch(`/api/stages/${stage}/order`, { method: 'PUT', body: { ids } });
      onChanged();
    });

  /** Puts a page under another heading and moves it to the end of that section (or the end of the stage for a new one), so sections stay together. */
  const changeSection = async (p: PageSummary) => {
    const raw = await appChoose(`Move “${p.title}” to:`, p.section || '', {
      title: 'Change section',
      choices: [...sections.map((s) => ({ value: s, label: s })), { value: '', label: 'No section' }],
      newLabel: 'New section…',
      newPlaceholder: 'Name of the new section, e.g. Year 8: Networks',
      confirmLabel: 'Move page',
    });
    if (raw === null) return;
    const next = raw.trim();
    if (next === (p.section || '')) return;
    run(async () => {
      await apiFetch(`/api/pages/${p.id}`, { method: 'PATCH', body: { section: next } });
      const ids = pages.map((x) => x.id).filter((id) => id !== p.id);
      const lastInSection = [...pages].reverse().find((x) => x.id !== p.id && (x.section || '') === next);
      ids.splice(lastInSection ? ids.indexOf(lastInSection.id) + 1 : ids.length, 0, p.id);
      await apiFetch(`/api/stages/${stage}/order`, { method: 'PUT', body: { ids } });
      onChanged();
    });
  };

  const renameSection = async (from: string) => {
    const raw = await appPrompt(`New name for the section “${from}”:`, from, { title: 'Rename section', confirmLabel: 'Rename' });
    if (raw === null || !raw.trim() || raw.trim() === from) return;
    run(async () => {
      await apiFetch(`/api/stages/${stage}/sections/rename`, { method: 'PUT', body: { from, to: raw.trim() } });
      await loadSaved();
      onChanged();
    });
  };

  /** Saves a new (empty) section: it shows here and in "Change section" straight away; visitors see it once it has pages. */
  const newSection = async () => {
    const raw = await appPrompt('Name of the new section. Visitors see it once it has a page; you can add pages or move pages into it now.', '', { title: 'New section', placeholder: 'e.g. Year 8: Networks', confirmLabel: 'Add section' });
    const name = raw?.trim();
    if (!name) return;
    if (sections.includes(name)) return setOpen((o) => new Set(o).add(name));
    run(async () => {
      const r = await apiFetch<{ sections: string[] }>(`/api/stages/${stage}/sections`, { method: 'POST', body: { name } });
      setSaved(r.sections);
      setOpen((o) => new Set(o).add(name));
    });
  };

  const removeEmptySection = async (name: string) => {
    if (!(await appConfirm(`Remove the empty section “${name}”?`, { title: 'Remove section', confirmLabel: 'Remove' }))) return;
    run(async () => {
      const r = await apiFetch<{ sections: string[] }>(`/api/stages/${stage}/sections?name=${encodeURIComponent(name)}`, { method: 'DELETE' });
      setSaved(r.sections);
    });
  };

  const remove = async (p: PageSummary) => {
    if (!(await appConfirm(`Delete the page “${p.title}” and all its widgets? This can’t be undone.`, { title: 'Delete page', confirmLabel: 'Delete' }))) return;
    run(async () => {
      await apiFetch(`/api/pages/${p.id}`, { method: 'DELETE' });
      onChanged();
    });
  };

  const toggle = (set: Set<string>, key: string) => {
    const next = new Set(set);
    if (!next.delete(key)) next.add(key);
    return next;
  };

  const addHere = (s: string) => {
    setSection(s);
    titleRef.current?.focus();
    titleRef.current?.scrollIntoView({ block: 'center', behavior: 'smooth' });
  };

  const q = query.trim().toLowerCase();
  const groups = [...groupBySection(pages), ...emptySections.map((s) => ({ section: s, pages: [] as PageSummary[] }))];

  return (
    <div className="mb-6 rounded-2xl border-2 border-amber bg-card p-4">
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <h2 className="m-0 flex-1 text-lg">Admin: manage pages</h2>
        <button type="button" className="btn btn-outline min-h-9" disabled={busy} onClick={newSection}>
          <FolderPlus size={16} /> New section
        </button>
        <label className="relative">
          <Search size={15} className="pointer-events-none absolute top-1/2 left-2.5 -translate-y-1/2 text-muted" aria-hidden="true" />
          <input className={`${inputClass} min-h-9 w-[220px] py-1.5 pl-8`} placeholder="Find a page…" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Find a page" />
        </label>
      </div>

      <form onSubmit={create} className="mb-4 flex flex-wrap gap-2">
        <input ref={titleRef} className={`${inputClass} min-w-[220px] flex-[2]`} placeholder="New page title, e.g. Binary & hexadecimal" value={title} onChange={(e) => setTitle(e.target.value)} aria-label="New page title" />
        <input className={`${inputClass} min-w-[180px] flex-1`} placeholder="Section (optional)" value={section} onChange={(e) => setSection(e.target.value)} aria-label="Section for the new page" list="stage-sections" />
        <datalist id="stage-sections">{sections.map((s) => <option key={s} value={s} />)}</datalist>
        <button type="submit" className="btn btn-teal min-h-11" disabled={busy || !title.trim()}>
          <Plus size={16} /> Add page
        </button>
      </form>
      {section.trim() && !sections.includes(section.trim()) && (
        <p className="-mt-2 mb-4 text-sm text-muted">“{section.trim()}” is a new section: adding this page creates it.</p>
      )}

      <div className="grid gap-2">
        {groups.map((g) => {
          const key = g.section || '-';
          const lessons = g.pages.filter((p) => p.unlisted);
          const lessonsShown = showLessons.has(key) || !!q;
          const rows = g.pages.filter((p) => (lessonsShown || !p.unlisted) && (!q || p.title.toLowerCase().includes(q)));
          if (q && !rows.length) return null;
          const empty = !g.pages.length;
          const expanded = open.has(key) || !!q;
          return (
            <section key={key} className="rounded-xl border border-line">
              <div className="flex items-center gap-2 px-3 py-2">
                <button type="button" onClick={() => setOpen((o) => toggle(o, key))} aria-expanded={expanded} className="flex min-w-0 flex-1 items-center gap-2 text-left font-extrabold">
                  <ChevronDown size={16} aria-hidden="true" className={`shrink-0 transition-transform ${expanded ? '' : '-rotate-90'}`} />
                  <span className="truncate">{g.section || 'No section'}</span>
                  <span className="shrink-0 text-xs font-semibold text-muted">
                    {g.pages.length - lessons.length} page{g.pages.length - lessons.length === 1 ? '' : 's'}
                    {lessons.length > 0 && ` + ${lessons.length} lesson page${lessons.length === 1 ? '' : 's'}`}
                  </span>
                </button>
                {g.section && <IconButton label={`Rename the section ${g.section}`} disabled={busy} onClick={() => renameSection(g.section)}><Pencil size={15} /></IconButton>}
                {empty && <IconButton label={`Remove the empty section ${g.section}`} disabled={busy} onClick={() => removeEmptySection(g.section)}><Trash2 size={15} /></IconButton>}
                <IconButton label={`Add a page to ${g.section || 'no section'}`} disabled={busy} onClick={() => addHere(g.section)}><Plus size={15} /></IconButton>
              </div>
              {expanded && (
                <div className="border-t border-line px-2 py-2">
                  {empty && <p className="m-0 px-2.5 py-1 text-sm text-muted">No pages yet. Use + to add one, or the folder button on any page to move it here.</p>}
                  <ol className="m-0 grid list-none gap-1 p-0">
                    {rows.map((p, i) => (
                      <li key={p.id} className={`flex items-center gap-2 rounded-lg px-2.5 py-1 ${p.unlisted ? 'bg-surface/60' : 'bg-surface'}`}>
                        <Link to={`/learn/${stage}/${p.slug}`} className="min-w-0 flex-1 truncate font-semibold hover:text-teal">
                          {p.title}
                        </Link>
                        {p.unlisted && <span className="shrink-0 text-xs font-bold text-amber-ink">lesson card</span>}
                        <IconButton label="Change section" disabled={busy} onClick={() => changeSection(p)}><FolderInput size={15} /></IconButton>
                        <IconButton label="Move up" disabled={busy || i === 0} onClick={() => moveNextTo(p, rows[i - 1], -1)}><ArrowUp size={15} /></IconButton>
                        <IconButton label="Move down" disabled={busy || i === rows.length - 1} onClick={() => moveNextTo(p, rows[i + 1], 1)}><ArrowDown size={15} /></IconButton>
                        <IconButton label="Delete page" disabled={busy} onClick={() => remove(p)}><Trash2 size={15} /></IconButton>
                      </li>
                    ))}
                  </ol>
                  {lessons.length > 0 && !q && (
                    <button type="button" onClick={() => setShowLessons((s) => toggle(s, key))} className="mt-1.5 ml-1 text-[13px] font-bold text-teal hover:underline">
                      {lessonsShown ? 'Hide' : 'Show'} the {lessons.length} page{lessons.length === 1 ? '' : 's'} opened from lesson cards
                    </button>
                  )}
                </div>
              )}
            </section>
          );
        })}
      </div>
      {error && <p className="mt-3 mb-0 font-semibold text-coral" role="alert">{error}</p>}
    </div>
  );
}
