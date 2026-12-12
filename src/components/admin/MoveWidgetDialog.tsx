import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FolderInput, Loader2, Search, X } from 'lucide-react';
import { groupBySection, type CurriculumBlock, type PageSummary } from '../../content/types';
import { STAGES } from '../../data/stages';
import { apiFetch } from '../../lib/api';
import { getWidget } from '../../widgets/registry';
import { appConfirm } from '../ui/siteDialog';

interface Props {
  block: CurriculumBlock;
  pageId: string;
  /** Unsaved edits on this page would be lost by the reload after a move. */
  dirty: boolean;
  onClose: () => void;
  /** After the move: reload this page from the server. */
  onMoved: () => void;
}

/**
 * Admins: move a widget to another page, in any stage or section. The
 * server takes it off this page and adds it at the end of the chosen one.
 */
export default function MoveWidgetDialog({ block, pageId, dirty, onClose, onMoved }: Props) {
  const [pages, setPages] = useState<PageSummary[] | null>(null);
  const [query, setQuery] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [moved, setMoved] = useState<{ stage: string; slug: string; title: string } | null>(null);
  const label = getWidget(block.type)?.label ?? 'widget';

  useEffect(() => {
    Promise.all(STAGES.map((s) => apiFetch<PageSummary[]>(`/api/pages?stage=${s.id}`)))
      .then((lists) => setPages(lists.flat()))
      .catch((e: Error) => setError(e.message));
  }, []);
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [onClose]);

  const groups = useMemo(() => {
    const q = query.trim().toLowerCase();
    const shown = (pages ?? []).filter((p) => p.id !== pageId && (!q || `${p.title} ${p.section ?? ''}`.toLowerCase().includes(q)));
    return STAGES.map((s) => ({ stage: s, sections: groupBySection(shown.filter((p) => p.stage === s.id)) })).filter((g) => g.sections.length);
  }, [pages, pageId, query]);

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
    <div className="fixed inset-0 z-[90] flex items-center justify-center bg-black/45 p-4" role="dialog" aria-modal="true" aria-label={`Move ${label}`} onClick={onClose}>
      <div className="flex max-h-[85vh] w-full max-w-[720px] flex-col rounded-2xl border border-line bg-card shadow-2xl" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-2 border-b border-line px-4 py-3">
          <FolderInput size={18} className="text-teal" />
          <strong className="flex-1 truncate">Move “{block.title || label}” to another page</strong>
          <button type="button" onClick={onClose} aria-label="Close" className="rounded-lg p-1.5 text-muted hover:text-ink"><X size={18} /></button>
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
            <label className="m-3 flex items-center gap-2 rounded-xl border border-line bg-surface px-3 py-2">
              <Search size={16} className="text-muted" />
              <input autoFocus value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Find a page or section" className="w-full bg-transparent outline-none" />
            </label>
            {error && <p className="mx-4 mt-0 font-semibold text-coral" role="alert">{error}</p>}
            <div className="min-h-0 flex-1 overflow-y-auto px-3 pb-3">
              {!pages && !error && <p className="text-muted">Loading pages…</p>}
              {groups.map(({ stage, sections }) => (
                <div key={stage.id} className="mb-3">
                  <h3 className="my-2 text-base">{stage.tabLabel}</h3>
                  {sections.map((g) => (
                    <div key={g.section || '-'} className="mb-2">
                      {g.section && <div className="mb-1 text-xs font-extrabold tracking-wide text-muted uppercase">{g.section}</div>}
                      <ul className="m-0 grid list-none gap-1 p-0">
                        {g.pages.map((p) => (
                          <li key={p.id}>
                            <button type="button" disabled={busy} onClick={() => move(p)} className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left hover:bg-surface disabled:opacity-50">
                              <span className="flex-1 font-semibold">{p.title}</span>
                              {p.audience && <span className="chip bg-amber-soft px-2 py-0.5 text-[11px]">school only</span>}
                              {busy && <Loader2 size={14} className="animate-spin" />}
                            </button>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
