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
