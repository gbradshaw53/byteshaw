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

/** A name that V7's picker won't split into folders (it nests on " / ", " > " and "❯"). */
const plain = (name: string) => name.replace(/\s+\/\s+/g, '/').replace(/\s+>\s+/g, ' › ').replace(/❯/g, '›').trim();

/**
 * Every widget on the site, as V7's `allPages` (folder → widgets) for the link
 * pickers in Schemes of Work and lesson plans: Key Stage 3 → Year 7: Digital
 * Citizens → the page → its widgets.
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
        const section = plain(w.page.section) || 'Other pages';
        const page = plain(w.page.title) || 'Untitled page';
        // V7's picker opens one level at a time: stage, then section, then page ("❯" nests folders).
        (pages[stage] ??= []).push({ id: w.id, type: w.type, title: w.title || w.type, content: '', subSection: `${section} ❯ ${page}` } as CurriculumBlock);
        paths.set(w.id, `${stage} › ${section} › ${page}`);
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
