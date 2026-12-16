import { use } from 'react';
import type { CurriculumBlock } from '../../content/types';
import { apiFetch } from '../../lib/api';
import { appError } from '../../components/ui/siteDialog';

interface Scheme {
  pageId: string;
  block: CurriculumBlock;
}

let loading: Promise<Scheme[]> | null = null;
const pageOf = new Map<string, string>();

/**
 * Every Scheme of Work and year planner on the site, in full (with the admin's sign-in, so school-only ones too).
 * Weekly planners sync from the year planner, which is usually on another page.
 */
function loadSchemes(): Promise<Scheme[]> {
  const ofType = (type: string) => apiFetch<Scheme[]>(`/api/widgets/full?type=${type}`).catch(() => [] as Scheme[]);
  loading ??= Promise.all([ofType('scheme_of_work'), ofType('year_planner')])
    .then((lists) => lists.flat())
    .then((list) => {
      for (const s of list) pageOf.set(s.block.id, s.pageId);
      return list;
    })
    .catch(() => {
      loading = null;
      return [];
    });
  return loading;
}

/**
 * Year/weekly planners and lesson plans find a topic's Scheme of Work by id
 * among all widgets (V7 had every page loaded). Suspends until loaded.
 */
export function useSiteSchemes(enabled: boolean): CurriculumBlock[] {
  return enabled ? use(loadSchemes()).map((s) => s.block) : [];
}

const timers = new Map<string, number>();

/**
 * V7's curriculumActions.handleUpdateBlockAnywhere: a planner changed a Scheme
 * of Work that lives on another page. Saved to that page a moment after the
 * last change (admins only; the server checks).
 */
export function saveSchemeAnywhere(blockId: string, updated: CurriculumBlock) {
  const pageId = pageOf.get(blockId);
  if (!pageId) return;
  void loading?.then((list) => {
    const s = list.find((x) => x.block.id === blockId);
    if (s) s.block = updated;
  });
  window.clearTimeout(timers.get(blockId));
  timers.set(blockId, window.setTimeout(() => {
    timers.delete(blockId);
    apiFetch(`/api/pages/${encodeURIComponent(pageId)}/widgets/${encodeURIComponent(blockId)}`, { method: 'PUT', body: { block: updated } })
      .catch((e: Error) => void appError(`The Scheme of Work “${updated.title}” wasn’t saved: ${e.message}`));
  }, 1200));
}

/** A Scheme of Work was saved elsewhere (e.g. edited where it's shown): load them again next time. */
export function forgetSchemes() {
  loading = null;
}
