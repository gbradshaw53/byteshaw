import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ChevronDown, FolderInput, Loader2, Search, X } from 'lucide-react';
import { groupBySection, groupBySubsection, type CurriculumBlock, type PageSummary, type StageKey } from '../../content/types';
import { STAGES } from '../../data/stages';
import { apiFetch } from '../../lib/api';
import { getWidget } from '../../widgets/registry';
import { appConfirm } from '../ui/siteDialog';
import { headingLabel } from './moveToHeading';

interface Props {
  block: CurriculumBlock;
  pageId: string;
  /** Unsaved edits on this page would be lost by the reload after a move. */
  dirty: boolean;
  onClose: () => void;
  /** After the move: reload this page from the server. */
  onMoved: () => void;
}

/** One page to move the widget to: a compact row. */
function PageRow({ page, busy, onPick, path }: { page: PageSummary; busy: boolean; onPick: (p: PageSummary) => void; path?: string }) {
  return (
    <li>
      <button type="button" disabled={busy} onClick={() => onPick(page)} className="flex min-h-0 w-full items-center gap-2 rounded-lg px-3 py-1.5 text-left text-[14.5px] hover:bg-surface disabled:opacity-50">
        <span className="min-w-0 flex-1">
          <span className="block truncate font-semibold">{page.title}</span>
          {path && <span className="block truncate text-xs text-muted">{path}</span>}
        </span>
        {page.unlisted && <span className="shrink-0 text-[11px] font-bold text-amber-ink">lesson card</span>}
        {page.audience && <span className="chip shrink-0 bg-amber-soft px-2 py-0.5 text-[11px]">school only</span>}
      </button>
    </li>
  );
}

/**
 * Admins: move a widget to another page, in any stage or section. Pick a stage,
 * open a section (sub-sections show inside), or search everything. The server
 * takes the widget off this page and adds it at the end of the chosen one.
 */
export default function MoveWidgetDialog({ block, pageId, dirty, onClose, onMoved }: Props) {
  const [pages, setPages] = useState<PageSummary[] | null>(null);
  const [stage, setStage] = useState<StageKey | null>(null);
  const [open, setOpen] = useState<string | null>(null);
  const [withLessons, setWithLessons] = useState(false);
  const [query, setQuery] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [moved, setMoved] = useState<{ stage: string; slug: string; title: string } | null>(null);
  const label = getWidget(block.type)?.label ?? 'widget';

  useEffect(() => {
    Promise.all(STAGES.map((s) => apiFetch<PageSummary[]>(`/api/pages?stage=${s.id}`)))
      .then((lists) => {
        const all = lists.flat();
        setPages(all);
        const here = all.find((p) => p.id === pageId);
        setStage(here?.stage ?? STAGES[0].id);
        setOpen(here?.section ?? null);
      })
      .catch((e: Error) => setError(e.message));
  }, [pageId]);
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [onClose]);

  const q = query.trim().toLowerCase();
  const targets = useMemo(() => (pages ?? []).filter((p) => p.id !== pageId && (withLessons || !p.unlisted || !!q)), [pages, pageId, withLessons, q]);
  const found = q ? targets.filter((p) => `${p.title} ${p.section ?? ''} ${p.subsection ?? ''}`.toLowerCase().includes(q)) : [];
  const sections = groupBySection(targets.filter((p) => p.stage === stage));
  const lessonCount = (pages ?? []).filter((p) => p.unlisted && p.stage === stage && p.id !== pageId).length;

  const move = async (to: PageSummary) => {
    if (!(await appConfirm(`Move “${block.title || label}” to “${to.title}”? It goes at the end of that page.`, { title: 'Move widget', confirmLabel: 'Move' }))) return;
    setBusy(true);
    setError('');
    try {
      const r = await apiFetch<{ to: { stage: string; slug: string; title: string } }>(`/api/pages/${pageId}/move-widget`, { method: 'POST', body: { widgetId: block.id, toPageId: to.id } });
      setMoved(r.to);
      onMoved();
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center bg-navy/55 p-4 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label={`Move ${label}`} onClick={onClose}>
      <div className="flex max-h-[min(720px,calc(100vh-48px))] w-full max-w-[640px] flex-col overflow-hidden rounded-2xl border-2 border-line bg-card text-ink shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex shrink-0 items-center gap-2 border-b border-line px-4 py-3">
          <FolderInput size={18} className="shrink-0 text-teal" />
          <strong className="min-w-0 flex-1 truncate">Move “{block.title || label}” to another page</strong>
          {busy && <Loader2 size={16} className="animate-spin text-teal" />}
          <button type="button" onClick={onClose} aria-label="Close" className="grid min-h-9 w-9 place-items-center rounded-lg text-muted hover:bg-surface hover:text-ink"><X size={18} /></button>
        </div>
        {moved ? (
          <div className="p-5">
            <p className="mt-0 font-semibold">Moved to “{moved.title}”.</p>
            <div className="flex gap-2">
              <Link to={`/learn/${moved.stage}/${moved.slug}`} onClick={onClose} className="btn btn-teal min-h-10 px-4 text-sm">Open that page</Link>
              <button type="button" onClick={onClose} className="btn btn-outline min-h-10 px-4 text-sm">Stay here</button>
            </div>
          </div>
        ) : dirty ? (
          <p className="m-0 p-5 font-semibold text-amber-ink">Save (or discard) this page’s changes first, then move the widget.</p>
        ) : (
          <>
            <div className="shrink-0 space-y-2 border-b border-line p-3">
              <label className="flex items-center gap-2 rounded-xl border border-line bg-page px-3 py-1.5">
                <Search size={16} className="text-muted" />
                <input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search all pages and sections" aria-label="Search pages" className="min-h-0 w-full bg-transparent py-1 outline-none" />
              </label>
              {!q && (
                <div className="flex flex-wrap items-center gap-1.5" role="tablist" aria-label="Stage">
                  {STAGES.map((s) => (
                    <button key={s.id} type="button" role="tab" aria-selected={stage === s.id} onClick={() => { setStage(s.id); setOpen(null); }}
                      className={`min-h-0 rounded-full border px-3 py-1 text-sm font-bold ${stage === s.id ? 'border-teal bg-teal text-white' : 'border-line bg-card hover:border-teal'}`}>
                      {s.tabLabel}
                    </button>
                  ))}
                  {lessonCount > 0 && (
                    <label className="ml-auto flex items-center gap-1.5 text-xs font-semibold text-muted">
                      <input type="checkbox" checked={withLessons} onChange={(e) => setWithLessons(e.target.checked)} />
                      Lesson-card pages ({lessonCount})
                    </label>
                  )}
                </div>
              )}
            </div>
            {error && <p className="mx-4 mb-0 font-semibold text-coral" role="alert">{error}</p>}
            <div className="min-h-0 flex-1 overflow-y-auto p-2">
              {!pages && !error && <p className="m-2 text-muted">Loading pages…</p>}
              {q ? (
                found.length ? (
                  <ul className="m-0 grid list-none gap-0.5 p-0">
                    {found.map((p) => <PageRow key={p.id} page={p} busy={busy} onPick={move} path={`${STAGES.find((s) => s.id === p.stage)?.tabLabel} · ${headingLabel(p)}`} />)}
                  </ul>
                ) : <p className="m-2 text-muted">No pages match “{query.trim()}”.</p>
              ) : (
                sections.map((g) => {
                  const key = g.section || '-';
                  const expanded = open === key || (!g.section && sections.length === 1);
                  return (
                    <div key={key} className="mb-1 rounded-xl border border-line">
                      <button type="button" onClick={() => setOpen(expanded ? null : key)} aria-expanded={expanded} className="flex min-h-0 w-full items-center gap-2 px-3 py-2 text-left font-extrabold hover:bg-surface">
                        <ChevronDown size={16} aria-hidden="true" className={`shrink-0 transition-transform ${expanded ? '' : '-rotate-90'}`} />
                        <span className="min-w-0 flex-1 truncate">{g.section || 'No section'}</span>
                        <span className="shrink-0 text-xs font-semibold text-muted">{g.pages.length}</span>
                      </button>
                      {expanded && (
                        <div className="border-t border-line p-1.5">
                          {groupBySubsection(g.pages).map((sub) => (
                            <div key={sub.subsection || '-'}>
                              {sub.subsection && <div className="mt-1 px-3 text-[11.5px] font-extrabold tracking-wide text-muted uppercase">{sub.subsection}</div>}
                              <ul className="m-0 grid list-none gap-0.5 p-0">
                                {sub.pages.map((p) => <PageRow key={p.id} page={p} busy={busy} onPick={move} />)}
                              </ul>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
