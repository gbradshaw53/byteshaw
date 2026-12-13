import { useCallback, useEffect, useState } from 'react';
import { groupBySection, groupBySubsection, type PageSummary, type StageKey } from '../../content/types';
import { apiFetch } from '../../lib/api';

/** A sub-section saved before it has pages (server/routes/sectionRoutes.ts). */
export interface SavedSubsection {
  section: string;
  name: string;
}

/** "Shown to" chosen for a heading: a school id, or '' for everyone. */
interface HeadingAudience {
  section: string;
  subsection: string;
  audience: string;
}

export interface Saved {
  sections: string[];
  subsections: SavedSubsection[];
  audiences?: HeadingAudience[];
}

/** Who a heading's pages are shown to: the choice made for it, else what all its pages share; `mixed` when its pages differ. */
export interface Shown {
  audience?: string;
  mixed: boolean;
}

export interface SubGroup {
  subsection: string;
  pages: PageSummary[];
  shown: Shown;
}

export interface SectionGroup {
  section: string;
  pages: PageSummary[];
  /** The section's pages by sub-section (subsection '' = pages with none), saved empty ones last. */
  subs: SubGroup[];
  shown: Shown;
}

function shownFor(pages: PageSummary[], chosen: string | undefined, fallback?: Shown): Shown {
  const kinds = new Set(pages.map((p) => p.audience || ''));
  if (chosen !== undefined) return { audience: chosen || undefined, mixed: kinds.size > 1 || (kinds.size === 1 && !kinds.has(chosen)) };
  if (kinds.size === 1) return { audience: [...kinds][0] || undefined, mixed: false };
  if (!kinds.size) return fallback ?? { mixed: false };
  return { mixed: true };
}

/** A stage's sections (with their sub-sections) from its pages, plus empty ones saved on the server. */
export function buildGroups(pages: PageSummary[], saved: Saved): SectionGroup[] {
  const chosen = (section: string, subsection: string) => saved.audiences?.find((a) => a.section === section && a.subsection === subsection)?.audience;
  return [
    ...groupBySection(pages),
    ...saved.sections.filter((s) => !pages.some((p) => p.section === s)).map((section) => ({ section, pages: [] as PageSummary[] })),
  ].map((g) => {
    const shown = shownFor(g.pages, g.section ? chosen(g.section, '') : undefined);
    const subs = groupBySubsection(g.pages).map((x) => ({ ...x, shown: shownFor(x.pages, x.subsection ? chosen(g.section, x.subsection) : undefined, shown) }));
    const emptySubs = g.section
      ? saved.subsections
          .filter((s) => s.section === g.section && !subs.some((x) => x.subsection === s.name))
          .map((s) => ({ subsection: s.name, pages: [] as PageSummary[], shown: shownFor([], chosen(g.section, s.name), shown) }))
      : [];
    return { ...g, shown, subs: [...subs, ...emptySubs] };
  });
}

/**
 * The stage's sections and sub-sections for the page manager: those that
 * pages use, plus empty ones saved on the server, and the calls that change them.
 */
export function useStageSections(stage: StageKey, pages: PageSummary[]) {
  const [saved, setSaved] = useState<Saved>({ sections: [], subsections: [], audiences: [] });
  const reload = useCallback(
    () => apiFetch<Saved>(`/api/stages/${stage}/sections`).then(setSaved).catch(() => undefined),
    [stage],
  );
  useEffect(() => {
    reload();
  }, [reload]);

  const groups = buildGroups(pages, saved);
  const sections = groups.map((g) => g.section).filter(Boolean);
  const subsectionsOf = (section: string) => groups.find((g) => g.section === section)?.subs.map((s) => s.subsection).filter(Boolean) ?? [];

  const base = `/api/stages/${stage}`;
  const api = {
    addSection: async (name: string) => setSaved(await apiFetch<Saved>(`${base}/sections`, { method: 'POST', body: { name } })),
    renameSection: async (from: string, to: string) => {
      await apiFetch(`${base}/sections/rename`, { method: 'PUT', body: { from, to } });
      await reload();
    },
    /** Removes a section; its pages move to `moveTo` ('' = no section). */
    removeSection: async (name: string, moveTo = '') =>
      setSaved(await apiFetch<Saved>(`${base}/sections?name=${encodeURIComponent(name)}&moveTo=${encodeURIComponent(moveTo)}`, { method: 'DELETE' })),
    addSubsection: async (section: string, name: string) => setSaved(await apiFetch<Saved>(`${base}/subsections`, { method: 'POST', body: { section, name } })),
    renameSubsection: async (section: string, from: string, to: string) => {
      await apiFetch(`${base}/subsections/rename`, { method: 'PUT', body: { section, from, to } });
      await reload();
    },
    setAudience: async (section: string, subsection: string, audience: string | undefined) =>
      setSaved(await apiFetch<Saved>(`${base}/sections/audience`, { method: 'PUT', body: { section, subsection, audience: audience ?? '' } })),
    removeSubsection: async (section: string, name: string) =>
      setSaved(await apiFetch<Saved>(`${base}/subsections?section=${encodeURIComponent(section)}&name=${encodeURIComponent(name)}`, { method: 'DELETE' })),
  };

  return { groups, sections, subsectionsOf, api };
}

/**
 * The stage's page order with `pageId` placed at the end of its section and
 * sub-section (pages with no sub-section go before the section's sub-sections),
 * so headings stay together. `pageId` may be a new page not in `pages` yet.
 */
export function placePage(pages: PageSummary[], pageId: string, section: string, subsection: string): string[] {
  const others = pages.filter((x) => x.id !== pageId);
  const ids = others.map((x) => x.id);
  const inSection = others.filter((x) => (x.section || '') === section);
  const sameSub = inSection.filter((x) => (x.subsection || '') === subsection);
  let at = ids.length;
  if (sameSub.length) at = ids.indexOf(sameSub[sameSub.length - 1].id) + 1;
  else if (inSection.length && !subsection) at = ids.indexOf(inSection[0].id);
  else if (inSection.length) at = ids.indexOf(inSection[inSection.length - 1].id) + 1;
  ids.splice(at, 0, pageId);
  return ids;
}
