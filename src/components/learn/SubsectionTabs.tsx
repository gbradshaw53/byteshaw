import type { MouseEvent } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { ArrowLeft, ArrowRight } from 'lucide-react';
import type { PageSummary, StageKey } from '../../content/types';
import { useAdmin } from '../../admin/AdminContext';
import { appConfirm, appError } from '../ui/siteDialog';
import { apiFetch } from '../../lib/api';
import { movePage } from '../admin/pageOrder';

/** The other pages in the open page's sub-section (in order), or [] when it has none. */
export function subsectionPages(pages: PageSummary[] | null, slug: string): PageSummary[] {
  const here = pages?.find((p) => p.slug === slug);
  if (!pages || !here?.subsection) return [];
  return pages.filter((p) => !p.unlisted && (p.section || '') === (here.section || '') && p.subsection === here.subsection);
}

/**
 * Tabs for the pages of a sub-section (e.g. "Artificial Intelligence": Week 1 | Week 2), shown at the top
 * of each of them; the left navigation lists the sub-section once. Warns before leaving unsaved edits.
 */
export default function SubsectionTabs({ stage, pages, slug, onReordered }: { stage: StageKey; pages: PageSummary[] | null; slug: string; onReordered?: () => void }) {
  const { hasUnsavedChanges, adminMode } = useAdmin();
  const navigate = useNavigate();
  const tabs = subsectionPages(pages, slug);
  if (tabs.length < 2) return null;
  const guard = (e: MouseEvent<HTMLAnchorElement>) => {
    if (!hasUnsavedChanges) return;
    e.preventDefault();
    const href = e.currentTarget.getAttribute('href') || '/';
    appConfirm('You have unsaved changes on this page. Leave without saving?', { title: 'Unsaved changes', confirmLabel: 'Leave without saving', cancelLabel: 'Stay' }).then((ok) => ok && navigate(href));
  };
  const at = tabs.findIndex((p) => p.slug === slug);
  /** Admins: moves this page one tab left or right. */
  const move = async (dir: -1 | 1) => {
    const ids = movePage(pages ?? [], tabs[at].id, dir);
    if (!ids) return;
    try {
      await apiFetch(`/api/stages/${stage}/order`, { method: 'PUT', body: { ids } });
      onReordered?.();
    } catch (e) {
      void appError((e as Error).message);
    }
  };
  const arrow = 'grid h-8 w-8 min-h-0 place-items-center rounded-full border border-dashed border-amber text-amber-ink hover:bg-amber-soft disabled:opacity-40';
  return (
    <nav aria-label={`Pages in ${tabs[0].subsection}`} className="mb-5 flex flex-wrap items-center gap-1.5">
      {tabs.map((p) => (
        <NavLink
          key={p.id}
          to={`/learn/${stage}/${p.slug}`}
          onClick={guard}
          className={({ isActive }) =>
            `rounded-full border px-4 py-1.5 text-sm font-bold ${isActive ? 'border-teal bg-teal text-white' : 'border-line bg-card hover:border-teal hover:text-teal'}`
          }
        >
          {p.title}
        </NavLink>
      ))}
      {adminMode && at >= 0 && (
        <span className="ml-1 flex gap-1">
          <button type="button" disabled={at === 0} onClick={() => move(-1)} title="Move this page one tab left" aria-label="Move this page one tab left" className={arrow}><ArrowLeft size={15} /></button>
          <button type="button" disabled={at === tabs.length - 1} onClick={() => move(1)} title="Move this page one tab right" aria-label="Move this page one tab right" className={arrow}><ArrowRight size={15} /></button>
        </span>
      )}
    </nav>
  );
}
