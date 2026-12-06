import { useRef, useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowDown, ArrowUp, ChevronDown, FolderInput, Plus, Search, Trash2 } from 'lucide-react';
import { groupBySection, type Page, type PageSummary, type StageKey } from '../../content/types';
import { apiFetch } from '../../lib/api';
import { IconButton, inputClass } from '../../widgets/shared/fields';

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
  const sections = [...new Set(pages.map((p) => p.section).filter(Boolean))] as string[];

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

  const changeSection = (p: PageSummary) => {
    const next = window.prompt(`Section heading for “${p.title}” (leave empty for none):`, p.section || '');
    if (next === null) return;
    run(async () => {
      await apiFetch(`/api/pages/${p.id}`, { method: 'PATCH', body: { section: next.trim() } });
      onChanged();
    });
  };

  const remove = (p: PageSummary) => {
    if (!window.confirm(`Delete the page “${p.title}” and all its widgets? This can’t be undone.`)) return;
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
  const groups = groupBySection(pages);

  return (
    <div className="mb-6 rounded-2xl border-2 border-amber bg-card p-4">
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <h2 className="m-0 flex-1 text-lg">Admin: manage pages</h2>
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

      <div className="grid gap-2">
        {groups.map((g) => {
          const key = g.section || '-';
          const lessons = g.pages.filter((p) => p.unlisted);
          const lessonsShown = showLessons.has(key) || !!q;
          const rows = g.pages.filter((p) => (lessonsShown || !p.unlisted) && (!q || p.title.toLowerCase().includes(q)));
          if (q && !rows.length) return null;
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
                <IconButton label={`Add a page to ${g.section || 'no section'}`} disabled={busy} onClick={() => addHere(g.section)}><Plus size={15} /></IconButton>
              </div>
              {expanded && (
                <div className="border-t border-line px-2 py-2">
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
