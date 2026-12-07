/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CurriculumBlock, WeeklyPlannerWeek, WeeklyPlannerItem, WeeklyPlannerTerm, WeeklyPlannerTopic, SectionConfig, SchemeOfWorkLesson, SchemeOfWorkUnit } from '../../../../types';
import { getNormalizedLinks } from '../scheme-of-work/sowExportHelpers';
import { getWeekTopics, buildYearPlannerMap, getTopicSowChain, flattenSowChainLessons } from '../year-planner/yearPlannerUtils';
import { getSchoolCalendarData } from '../year-planner/yearPlannerDateUtils';
import { getSchoolYearGroupConfigs } from '../../../../utils/yearGroupUtils';

export interface ResolvedSowLink {
  isLinked: boolean;
  /** True only when sowLink is set but the SOW block/unit/lesson it
   * points at can no longer be found (deleted, or the SOW was removed) —
   * the week falls back to its own cached title/objectives/items in this
   * case, same as an unlinked week, but callers can use this to show a
   * "link is broken" notice rather than pretending nothing's wrong. */
  isBroken: boolean;
  sowBlockTitle?: string;
}

export interface SowLinkRef {
  sowBlockId: string;
  unitId: string;
  lessonId: string;
}

/** Single source of truth for "which SOW lesson(s) feed this week" — same
 * single/plural fallback pattern as getWeekTopics (yearPlannerUtils.ts):
 * sowLinks is the ordered, possibly-multi-topic list (a week taught across
 * more than one lesson a week covering different topics needs one link per
 * topic), sowLink is the older single-link field every earlier read/write
 * site still uses for the common one-topic case, and always mirrors
 * sowLinks[0] once a plural list exists. */
export function getWeekSowLinks(week: { sowLink?: SowLinkRef; sowLinks?: SowLinkRef[] } | null | undefined): SowLinkRef[] {
  if (!week) return [];
  if (week.sowLinks && week.sowLinks.length > 0) return week.sowLinks;
  return week.sowLink ? [week.sowLink] : [];
}

// AI-assisted Scheme of Work generation can leave inline citation markers
// like "[cite: 4]" or "[cite: 4, 7]" baked into a lesson's stored title/
// objectives text — harmless in the SOW's own editor (where a teacher
// reads past them) but jarring once every lesson's text is pulled
// straight into a week's title/objectives here. Stripped only where SOW
// content is resolved for the Weekly Planner; the SOW's own stored text
// is untouched.
export function stripCitationMarkers(text: string): string {
  return text.replace(/\s*\[cite:?\s*\d+(?:\s*,\s*\d+)*\]/gi, '').trim();
}

/**
 * Builds daily lesson items and guided activity phase items with full
 * descriptions, teacher/student tasks, CFUs, and associated widgets for a
 * Weekly Planner week from a Scheme of Work lesson and Lesson Plan block.
 */
export function buildItemsFromLessonAndPlan(
  lesson: SchemeOfWorkLesson,
  lessonPlanBlock: CurriculumBlock | undefined,
  allBlocks: CurriculumBlock[],
  sowItemPrefix: string,
  existingOtherItems: WeeklyPlannerItem[] = []
): WeeklyPlannerItem[] {
  const sowItems: WeeklyPlannerItem[] = [];

  // Extract all widgets and resources from SOW lesson
  const rawLessonWidgets = getNormalizedLinks(lesson, allBlocks);

  // Extract assessment links from SOW lesson
  const assessmentLinks = (lesson.assessmentLinks || []).map((link: any, aIdx: number) => ({
    id: `${sowItemPrefix}assess-${aIdx}`,
    type: link.type as 'widget' | 'external',
    title: link.title || 'Lesson Assessment',
    linkToBlockId: link.type === 'widget' ? link.linkToBlockId : undefined,
    externalUrl: link.type === 'external' ? link.externalUrl : undefined,
  }));

  // Extract widget links and phase summary from linked Lesson Plan
  const lpPhaseLinks: { id: string; type: 'widget' | 'external'; title: string; linkToBlockId?: string; externalUrl?: string }[] = [];
  let phaseSummary = '';
  if (lessonPlanBlock?.lessonPlannerData) {
    const lpData = lessonPlanBlock.lessonPlannerData;
    if (lpData.phases && lpData.phases.length > 0) {
      const phaseNames = lpData.phases.map((p: any) => p.phaseName || p.phaseDescription).filter(Boolean);
      if (phaseNames.length > 0) {
        phaseSummary = phaseNames.join(' → ');
      }
      lpData.phases.forEach((p: any, pIdx: number) => {
        if (p.linkToBlockId && p.linkToBlockId !== lessonPlanBlock.id) {
          const b = allBlocks.find(x => x.id === p.linkToBlockId);
          lpPhaseLinks.push({
            id: `${sowItemPrefix}p-link-${pIdx}`,
            type: 'widget',
            title: p.phaseName ? `${p.phaseName}: ${b?.title || 'Widget'}` : (b?.title || 'Interactive Widget'),
            linkToBlockId: p.linkToBlockId,
          });
        }
        if (p.links) {
          p.links.forEach((l: any, lIdx: number) => {
            if (l.linkToBlockId && l.linkToBlockId !== lessonPlanBlock.id) {
              const b = allBlocks.find(x => x.id === l.linkToBlockId);
              lpPhaseLinks.push({
                id: `${sowItemPrefix}p-link-${pIdx}-${lIdx}`,
                type: l.type as 'widget' | 'external',
                title: l.title || b?.title || 'Phase Resource',
                linkToBlockId: l.linkToBlockId,
                externalUrl: l.externalUrl,
              });
            } else if (l.type === 'external' && l.externalUrl) {
              lpPhaseLinks.push({
                id: `${sowItemPrefix}p-ext-${pIdx}-${lIdx}`,
                type: 'external',
                title: l.title || 'Phase Link',
                externalUrl: l.externalUrl,
              });
            }
          });
        }
      });
    }
  }

  // Combine and deduplicate all widget/resource links
  const allWidgetLinks: { id: string; type: 'widget' | 'external'; title: string; linkToBlockId?: string; externalUrl?: string }[] = [];
  const seenBlockIds = new Set<string>();
  const seenUrls = new Set<string>();

  // The Lesson Plan itself is a teacher planning document, not an
  // interactive widget for students to click into — pre-seeding it here
  // keeps it out of allWidgetLinks entirely (rather than just deduping a
  // second occurrence of it), so it never shows up in the resources list.
  if (lessonPlanBlock) {
    seenBlockIds.add(lessonPlanBlock.id);
  }

  [...rawLessonWidgets, ...assessmentLinks, ...lpPhaseLinks].forEach((l, idx) => {
    if (l.type === 'widget' && l.linkToBlockId) {
      if (!seenBlockIds.has(l.linkToBlockId)) {
        seenBlockIds.add(l.linkToBlockId);
        allWidgetLinks.push({
          id: `${sowItemPrefix}w-${idx}`,
          type: 'widget',
          title: l.title || 'Interactive Widget',
          linkToBlockId: l.linkToBlockId,
        });
      }
    } else if (l.type === 'external' && l.externalUrl) {
      if (!seenUrls.has(l.externalUrl)) {
        seenUrls.add(l.externalUrl);
        allWidgetLinks.push({
          id: `${sowItemPrefix}ext-${idx}`,
          type: 'external',
          title: l.title || 'Resource Link',
          externalUrl: l.externalUrl,
        });
      }
    }
  });

  // Build lesson description. The label and its content are deliberately
  // put on separate lines (not "🎯 Objectives: <text>" on one line) —
  // suggestedActivities/objectives/assessment often already contain their
  // OWN markdown headings (e.g. "### Starter (10 mins)"), and a heading
  // marker only parses as a heading when it starts its own line
  // (RichTextRenderer/formatRenderer.tsx checks line-by-line). Gluing the
  // emoji label onto the front of that first line broke just that one
  // heading — it rendered as literal "### Starter (10 mins)" text right
  // next to other headings further down the same block that DID parse
  // correctly, since those happened to already start on their own line.
  const descParts: string[] = [];
  if (lesson.objectives)              descParts.push(`🎯 **Objectives:**\n\n${stripCitationMarkers(lesson.objectives)}`);
  if (lesson.suggestedActivities)     descParts.push(`🛠️ **Activities:**\n\n${stripCitationMarkers(lesson.suggestedActivities)}`);
  if (phaseSummary)                   descParts.push(`📋 **Lesson Plan Phases:** ${phaseSummary}`);
  if (lesson.assessment)              descParts.push(`🏆 **Assessment:**\n\n${stripCitationMarkers(lesson.assessment)}`);

  const dayLabel = lesson.lessonNumber
    ? (String(lesson.lessonNumber).toLowerCase().startsWith('lesson') ? String(lesson.lessonNumber) : `Lesson ${lesson.lessonNumber}`)
    : 'Lesson 1';

  // Primary link: the first genuine interactive widget (the Lesson Plan is
  // deliberately excluded from allWidgetLinks above, so it's never chosen
  // here or listed among the secondary links below).
  const primaryBlockId = allWidgetLinks.find(l => l.type === 'widget')?.linkToBlockId;
  const secondaryLinks = allWidgetLinks.filter(l => l.linkToBlockId !== primaryBlockId);

  sowItems.push({
    id: `${sowItemPrefix}lesson-${lesson.id || 'main'}`,
    day: dayLabel,
    title: stripCitationMarkers(lesson.title || 'Daily Lesson'),
    description: descParts.join('\n\n'),
    linkToBlockId: primaryBlockId,
    links: secondaryLinks.length > 0 ? secondaryLinks : undefined,
  });

  return [...sowItems, ...existingOtherItems];
}

/**
 * Resolves a week's real title/objectives/items — for a week with no
 * sowLink (or a broken one), that's just the week's own fields, unchanged.
 * For a linked week, it's read fresh from the live Scheme of Work lesson
 * every time this runs, so an edit made in the SOW (retitled lesson,
 * rewritten objectives, a different linked resource) shows up here
 * immediately with no re-import needed — the whole point of linking
 * instead of copying. The week's own title/objectives fields are left
 * untouched by this (they're just a fallback cache — see
 * WeeklyPlannerWeek's own doc comment); nothing here mutates the week.
 */
export function resolveWeekContent(
  week: WeeklyPlannerWeek,
  allBlocks: CurriculumBlock[]
): { title: string; objectives: string; items: WeeklyPlannerItem[] } & ResolvedSowLink {
  const links = getWeekSowLinks(week);
  if (links.length === 0) {
    return { title: week.title, objectives: week.objectives, items: week.items, isLinked: false, isBroken: false };
  }

  const sowItemPrefixBase = `pl-sow-${week.id}-`;
  const otherItems = week.items.filter(i => !i.id.startsWith(sowItemPrefixBase));

  // One resolved entry per link (one per topic for a week taught across
  // more than one lesson a week covering different topics) — a link whose
  // SOW/unit/lesson can no longer be found (deleted) is skipped rather
  // than failing the whole week, so the others still show live content.
  const resolved: { title: string; objectives: string; items: WeeklyPlannerItem[]; sowBlockTitle?: string }[] = [];
  let anyBroken = false;
  let firstSowBlockTitle: string | undefined;

  links.forEach((link, idx) => {
    const sowBlock = allBlocks.find(b => b.id === link.sowBlockId);
    const unit = sowBlock?.schemeOfWorkData?.units.find(u => u.id === link.unitId);
    const lesson = unit?.lessons.find(l => l.id === link.lessonId);
    if (idx === 0) firstSowBlockTitle = sowBlock?.title;

    if (!lesson) {
      anyBroken = true;
      return;
    }

    // Find linked Lesson Plan block if any
    let lessonPlanBlock: CurriculumBlock | undefined;
    if (lesson.linkToBlockId) {
      const b = allBlocks.find(x => x.id === lesson.linkToBlockId);
      if (b?.type === 'lesson_planner') lessonPlanBlock = b;
    }
    if (!lessonPlanBlock && lesson.links) {
      const link2 = lesson.links.find((l: any) => {
        if (l.type === 'widget' && l.linkToBlockId) {
          const b = allBlocks.find(x => x.id === l.linkToBlockId);
          return b?.type === 'lesson_planner';
        }
        return false;
      });
      if (link2?.linkToBlockId) {
        lessonPlanBlock = allBlocks.find(x => x.id === link2.linkToBlockId);
      }
    }

    // otherItems (manually-added extras unrelated to any SOW link) land at
    // the very end of the merged list — only passed to the last link's
    // build call, same place they'd end up with a single link.
    const sowItemPrefix = `${sowItemPrefixBase}${idx}-`;
    const items = buildItemsFromLessonAndPlan(lesson, lessonPlanBlock, allBlocks, sowItemPrefix, idx === links.length - 1 ? otherItems : []);

    let resolvedObjectives = lesson.objectives || '';
    if (lessonPlanBlock?.lessonPlannerData?.learningObjective) {
      resolvedObjectives = lessonPlanBlock.lessonPlannerData.learningObjective;
    }
    if (!resolvedObjectives && lesson.suggestedActivities) {
      resolvedObjectives = lesson.suggestedActivities;
    }

    resolved.push({
      title: stripCitationMarkers(lesson.title || `${unit!.unitTitle} — Lesson ${lesson.lessonNumber}`),
      objectives: stripCitationMarkers(resolvedObjectives),
      items,
      sowBlockTitle: sowBlock?.title,
    });
  });

  if (resolved.length === 0) {
    return { title: week.title, objectives: week.objectives, items: week.items, isLinked: true, isBroken: true, sowBlockTitle: firstSowBlockTitle };
  }

  // Single link (the overwhelming common case) resolves exactly as before
  // this feature existed. More than one link — a genuinely multi-topic
  // week — combines each topic's own title/objectives rather than only
  // ever showing the first and silently dropping the rest.
  if (resolved.length === 1) {
    return { ...resolved[0], isLinked: true, isBroken: anyBroken };
  }

  return {
    title: resolved.map(r => r.title).join(' + '),
    objectives: resolved.map(r => r.objectives).filter(Boolean).join('\n\n---\n\n'),
    items: resolved.flatMap(r => r.items),
    isLinked: true,
    isBroken: anyBroken,
    sowBlockTitle: resolved[0].sowBlockTitle,
  };
}

/** Same resolution applied across a whole week list — the shape every
 * display surface (student view, Year View, exports) actually renders,
 * so none of them need to know sowLink/sowLinks exists at all. */
export function resolveWeeks(weeks: WeeklyPlannerWeek[], allBlocks: CurriculumBlock[]): WeeklyPlannerWeek[] {
  return weeks.map(w => {
    if (getWeekSowLinks(w).length === 0) return w;
    const resolved = resolveWeekContent(w, allBlocks);
    return { ...w, title: resolved.title, objectives: resolved.objectives, items: resolved.items };
  });
}

export function normaliseYearKey(raw: string): string {
  if (!raw) return '';
  const m = raw.match(/\d+/);
  return m ? m[0] : '';
}

/** Matches a `getBlockPathInfo`-style path string ("[Year 10 > Computing]")
 * against school settings year groups to find which one it names — same
 * matching rules (longest name first, then a bare digit fallback) used both
 * for the Weekly Planner's own path and, below, for filtering candidate
 * SOW/Lesson Plan blocks down to only the ones that actually live in the
 * target year group, instead of matching by topic-title text alone across
 * every year group's blocks. */
export function resolveYearKeyFromPath(pathInfo: string, schoolYearGroupConfigs: ReturnType<typeof getSchoolYearGroupConfigs>): string {
  if (!pathInfo) return '';
  const pathLower = pathInfo.replace(/^\[|\]$/g, '').toLowerCase().trim();

  const sortedConfigs = [...schoolYearGroupConfigs].sort(
    (a, b) => Math.max(
      (b.customName?.length || 0), (b.defaultName?.length || 0), (b.shortName?.length || 0)
    ) - Math.max(
      (a.customName?.length || 0), (a.defaultName?.length || 0), (a.shortName?.length || 0)
    )
  );

  for (const yg of sortedConfigs) {
    const custom = (yg.customName  || '').toLowerCase().trim();
    const def    = (yg.defaultName || '').toLowerCase().trim();
    const short  = (yg.shortName   || '').toLowerCase().trim();
    if (
      (custom && pathLower.includes(custom)) ||
      (def    && pathLower.includes(def))    ||
      (short  && pathLower.includes(short))
    ) {
      return String(yg.key);
    }
  }

  const digitMatch = pathLower.match(/(?:year|y)\s*(\d{1,2})/) || pathLower.match(/\b(7|8|9|10|11|12|13)\b/);
  return digitMatch?.[1] || '';
}

// syncWeeksFromYearPlannerAndSow (and its WeeklyPlannerSyncDiagnostics type)
// moved to weeklyPlannerSowSync.ts to keep this file under the 500-line
// limit — re-exported here so existing imports keep working.
export { syncWeeksFromYearPlannerAndSow, type WeeklyPlannerSyncDiagnostics } from './weeklyPlannerSowSync';
