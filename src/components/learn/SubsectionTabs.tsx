import type { MouseEvent } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import type { PageSummary, StageKey } from '../../content/types';
import { useAdmin } from '../../admin/AdminContext';
import { appConfirm } from '../ui/siteDialog';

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
export default function SubsectionTabs({ stage, pages, slug }: { stage: StageKey; pages: PageSummary[] | null; slug: string }) {
  const { hasUnsavedChanges } = useAdmin();
  const navigate = useNavigate();
  const tabs = subsectionPages(pages, slug);
  if (tabs.length < 2) return null;
  const guard = (e: MouseEvent<HTMLAnchorElement>) => {
    if (!hasUnsavedChanges) return;
    e.preventDefault();
    const href = e.currentTarget.getAttribute('href') || '/';
    appConfirm('You have unsaved changes on this page. Leave without saving?', { title: 'Unsaved changes', confirmLabel: 'Leave without saving', cancelLabel: 'Stay' }).then((ok) => ok && navigate(href));
  };
  return (
    <nav aria-label={`Pages in ${tabs[0].subsection}`} className="mb-5 flex flex-wrap gap-1.5">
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
    </nav>
  );
}
