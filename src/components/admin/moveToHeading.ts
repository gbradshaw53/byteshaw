import type { PageSummary, StageKey } from '../../content/types';
import { apiFetch } from '../../lib/api';
import { appChoose, appPrompt } from '../ui/siteDialog';
import { buildGroups, placePage, type SectionGroup, type Saved } from './useStageSections';

/** Drop-down choices are [section, sub-section] pairs, sent through the list as JSON. */
const pick = (section: string, subsection = '') => JSON.stringify([section, subsection]);
/** Marks the "New sub-section in …" choice. */
const NEW_SUB = '\u0001new';

/** "Section › Sub-section" (or "No section") for showing where a page is. */
export function headingLabel(page: { section?: string; subsection?: string }): string {
  if (!page.section) return 'No section';
  return page.subsection ? `${page.section} › ${page.subsection}` : page.section;
}

/**
 * Asks where a page goes (any section or sub-section, or a new one) and moves it
 * there, at the end of that heading so headings stay together. The stage's pages
 * and headings are loaded when not given. Returns the new place, or null when
 * cancelled or unchanged; throws when saving fails.
 */
export async function moveToHeading(stage: StageKey, page: PageSummary, pages?: PageSummary[], groups?: SectionGroup[]): Promise<{ section: string; subsection: string } | null> {
  const list = pages ?? (await apiFetch<PageSummary[]>(`/api/pages?stage=${stage}`));
  const heads = groups ?? buildGroups(list, await apiFetch<Saved>(`/api/stages/${stage}/sections`).catch(() => ({ sections: [], subsections: [] })));

  const choices = heads.flatMap((g) =>
    g.section
      ? [
          { value: pick(g.section), label: g.section },
          ...g.subs.filter((s) => s.subsection).map((s) => ({ value: pick(g.section, s.subsection), label: `${g.section} › ${s.subsection}` })),
          { value: pick(g.section, NEW_SUB), label: `${g.section} › New sub-section…` },
        ]
      : [],
  );
  choices.push({ value: pick(''), label: 'No section' });

  const raw = await appChoose(`Move “${page.title}” to:`, pick(page.section || '', page.subsection || ''), {
    title: 'Section and sub-section',
    choices,
    newLabel: 'New section…',
    newPlaceholder: 'Name of the new section, e.g. Year 8: Networks',
    confirmLabel: 'Move page',
  });
  if (raw === null) return null;

  let [section, subsection] = [raw.trim(), ''];
  if (raw.startsWith('["')) {
    try {
      [section, subsection] = JSON.parse(raw) as [string, string];
    } catch {
      /* a typed new section name */
    }
  }
  if (subsection === NEW_SUB) {
    const name = (await appPrompt(`Name of the new sub-section in “${section}”:`, '', { title: 'New sub-section', placeholder: 'e.g. Unit 1: E-safety', confirmLabel: 'Move page there' }))?.trim();
    if (!name) return null;
    subsection = name;
  }
  if (section === (page.section || '') && subsection === (page.subsection || '')) return null;

  await apiFetch(`/api/pages/${page.id}`, { method: 'PATCH', body: { section, subsection } });
  await apiFetch(`/api/stages/${stage}/order`, { method: 'PUT', body: { ids: placePage(list, page.id, section, subsection) } });
  return { section, subsection };
}
