import { use } from 'react';
import type { CurriculumBlock } from '../../content/types';
import { STAGES } from '../../data/stages';
import { apiFetch } from '../../lib/api';

interface SiteWidget {
  id: string;
  title: string;
  type: string;
  page: { title: string; stage: string; section: string; order: number };
}

export interface SiteWidgets {
  /** V7's allPages: folder → widgets. */
  pages: Record<string, CurriculumBlock[]>;
  /** Widget id → "Key Stage 3 › Year 7: Digital Citizens › Page title". */
  paths: Map<string, string>;
}

const EMPTY: SiteWidgets = { pages: {}, paths: new Map() };
let loading: Promise<SiteWidgets> | null = null;

/**
 * Every widget on the site, as V7's `allPages` (folder → widgets) for the link
 * pickers in Schemes of Work and lesson plans: one folder per stage and
 * section ("Key Stage 3 › Year 7: Digital Citizens"), each widget filed under
 * its page's title (V7's subSection), so the picker shows stage/section → page.
 */
function loadSiteWidgets(): Promise<SiteWidgets> {
  // With the admin's sign-in, so school-only widgets are listed on the main site too.
  loading ??= apiFetch<SiteWidget[]>('/api/widgets/all')
    .then((list) => {
      const stageAt = (id: string) => STAGES.findIndex((s) => s.id === id);
      const sorted = [...list].sort((a, b) => stageAt(a.page.stage) - stageAt(b.page.stage) || a.page.order - b.page.order);
      const pages: Record<string, CurriculumBlock[]> = {};
      const paths = new Map<string, string>();
      for (const w of sorted) {
        const stage = STAGES.find((s) => s.id === w.page.stage)?.tabLabel ?? w.page.stage;
        const folder = w.page.section ? `${stage} › ${w.page.section}` : stage;
        (pages[folder] ??= []).push({ id: w.id, type: w.type, title: w.title || w.type, content: '', subSection: w.page.title || 'Untitled page' } as CurriculumBlock);
        paths.set(w.id, `${folder} › ${w.page.title || 'Untitled page'}`);
      }
      return { pages, paths };
    })
    .catch(() => {
      loading = null;
      return EMPTY;
    });
  return loading;
}

/** Suspends until the site's widgets are loaded (only when `enabled`). */
export function useSiteWidgets(enabled: boolean): SiteWidgets {
  return enabled ? use(loadSiteWidgets()) : EMPTY;
}
