import { groupBySection, groupBySubsection, type PageSummary } from '../../content/types';

/** Working out a stage's page order when pages or headings move (no network calls, so scripts can use it too). */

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

/**
 * The stage's page order with a whole section (subsection null) or one sub-section inside it moved one
 * place up (-1) or down (1), all its pages together; null when it's already first or last.
 */
export function moveHeading(pages: PageSummary[], section: string, subsection: string | null, dir: -1 | 1): string[] | null {
  const groups = groupBySection(pages).map((g) => ({ section: g.section, subs: groupBySubsection(g.pages) }));
  const swap = <T,>(list: T[], i: number) => {
    const j = i + dir;
    if (i < 0 || j < 0 || j >= list.length) return false;
    [list[i], list[j]] = [list[j], list[i]];
    return true;
  };
  if (subsection === null) {
    if (!swap(groups, groups.findIndex((g) => g.section === section))) return null;
  } else {
    const g = groups.find((x) => x.section === section);
    if (!g || !swap(g.subs, g.subs.findIndex((s) => s.subsection === subsection))) return null;
  }
  return groups.flatMap((g) => g.subs.flatMap((s) => s.pages.map((p) => p.id)));
}

/**
 * The stage's page order with one page swapped with its neighbour in the same section and sub-section
 * (listed pages only: lesson-card pages keep their places); null when it's already first or last.
 */
export function movePage(pages: PageSummary[], pageId: string, dir: -1 | 1): string[] | null {
  const page = pages.find((p) => p.id === pageId);
  if (!page) return null;
  const same = (p: PageSummary) => !p.unlisted && (p.section || '') === (page.section || '') && (p.subsection || '') === (page.subsection || '');
  const siblings = pages.filter(same);
  const neighbour = siblings[siblings.indexOf(page) + dir];
  if (!neighbour) return null;
  const ids = pages.map((p) => p.id).filter((id) => id !== pageId);
  ids.splice(ids.indexOf(neighbour.id) + (dir === 1 ? 1 : 0), 0, pageId);
  return ids;
}

/** One step in a section's order: a whole sub-section, or a page with no sub-section. */
export interface SectionEntry {
  /** `sub:<name>` or `page:<id>`. */
  key: string;
  pages: PageSummary[];
  /** False when it holds only pages opened from lesson cards (not listed, so not counted when moving). */
  listed: boolean;
}

export const subKey = (name: string) => `sub:${name}`;
export const pageKey = (id: string) => `page:${id}`;

/** A section's steps in order: each sub-section once (all its pages), and each page with no sub-section. */
export function sectionEntries(pages: PageSummary[], section: string): SectionEntry[] {
  const inSection = pages.filter((p) => (p.section || '') === section);
  return groupBySubsection(inSection).flatMap((sub) =>
    sub.subsection
      ? [{ key: subKey(sub.subsection), pages: sub.pages, listed: sub.pages.some((p) => !p.unlisted) }]
      : sub.pages.map((p) => ({ key: pageKey(p.id), pages: [p], listed: !p.unlisted })),
  );
}

/** Whether an entry has a listed neighbour above / below it (for enabling its arrows). */
export function entryPlace(entries: SectionEntry[], key: string): { first: boolean; last: boolean } {
  const i = entries.findIndex((e) => e.key === key);
  return { first: !entries.slice(0, Math.max(i, 0)).some((e) => e.listed), last: !entries.slice(i + 1).some((e) => e.listed) };
}

/**
 * The stage's page order with one entry of a section (a sub-section with all its pages, or a page with
 * no sub-section) moved past its next listed neighbour up (-1) or down (1); null when there's none.
 */
export function moveEntry(pages: PageSummary[], section: string, key: string, dir: -1 | 1): string[] | null {
  const entries = sectionEntries(pages, section);
  const i = entries.findIndex((e) => e.key === key);
  if (i < 0) return null;
  let j = i + dir;
  while (j >= 0 && j < entries.length && !entries[j].listed) j += dir;
  if (j < 0 || j >= entries.length) return null;
  const neighbour = entries[j];
  const rest = entries.filter((_, k) => k !== i);
  rest.splice(rest.indexOf(neighbour) + (dir === 1 ? 1 : 0), 0, entries[i]);
  const moved = rest.flatMap((e) => e.pages.map((p) => p.id));
  // The section's pages take the places its pages had; other sections are unchanged.
  const out = pages.map((p) => p.id);
  const slots = pages.map((p, k) => ((p.section || '') === section ? k : -1)).filter((k) => k >= 0);
  slots.forEach((slot, n) => (out[slot] = moved[n]));
  return out;
}
