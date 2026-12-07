/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CurriculumBlock, SectionConfig, SchemeOfWorkUnit, SchemeOfWorkLesson } from '../../../../types';
import { getSchoolYearGroupConfigs } from '../../../../utils/yearGroupUtils';
import { getSchoolCalendarData, findCurrentWeekForDate } from '../year-planner/yearPlannerDateUtils';
import { buildYearPlannerMap, getWeekTopics, getTopicSowChain, flattenSowChainLessons } from '../year-planner/yearPlannerUtils';
import { matchTopicLessons } from '../weekly-planner-parts/weeklyPlannerSowMatcher';
import { buildLessonPlanFromSow } from '../scheme-of-work/sowToLessonPlan';

export interface WhatNowLessonNode {
  /** The SOW lesson this node represents — always present, even for a
   * lesson with no linked plan yet, so "+ New Lesson Plan" has something
   * to build from. */
  unit: SchemeOfWorkUnit;
  lesson: SchemeOfWorkLesson;
  /** Already-linked lesson-plan (or other) widgets, resolved from the SOW
   * lesson's own `links`, for display and to open. */
  linkedBlocks: CurriculumBlock[];
}

export interface WhatNowTopicNode {
  topic: string;
  /** The Scheme of Work backing this topic, if the topic has one linked —
   * matches exactly how the Year Planner itself resolves a topic's SOW
   * (topicSowMap first, then the topic's own sowWidgetId, then a real
   * scheme_of_work block, then an embedded-only stub). */
  sowBlock: CurriculumBlock | null;
  /** The one lesson matching the picked date's position within this
   * topic's run of weeks — empty array (not the whole SOW) when nothing
   * maps, so the UI never shows every lesson in the topic regardless of
   * date. */
  lessons: WhatNowLessonNode[];
  /** Where that single lesson sits in the SOW's own lesson order, for
   * display ("Lesson 3 of 6") — null when the topic has no SOW/lessons at
   * all. isPastEnd is true when the topic has run longer than the SOW has
   * lessons written for, so the UI can say this is the last one on
   * record rather than implying it's really scheduled for this week. */
  lessonPosition: { index: number; total: number; isPastEnd: boolean } | null;
}

export interface WhatNowYearNode {
  yearGroup: SectionConfig;
  /** The standard year-planner key ('7', '10', ...) this node's data came
   * from. A combined page (e.g. GCSE covering Years 10 and 11 on one
   * section) produces one node per key sharing the same yearGroup, since
   * each year's actual topic/SOW can genuinely differ even though they
   * live on the same page — dedupe-to-one-page would silently drop
   * whichever year lost the tie-break. */
  yearKey: string;
  /** Only set (and shown) when this yearGroup's own standardYear spans
   * more than one key, so a combined page's rows read "GCSE — Year 10" /
   * "GCSE — Year 11" instead of two identically-labelled "GCSE" rows. */
  yearKeyLabel: string | null;
  yearPlannerBlock: CurriculumBlock | null;
  termName: string | null;
  weekLabel: string | null;
  /** True once the picked date runs past every planned week — still shows
   * the last known topic(s), flagged so the UI can say "beyond planned
   * weeks" instead of implying this is really what's scheduled. */
  isBeyondPlannedWeeks: boolean;
  topics: WhatNowTopicNode[];
}

/**
 * Matches a standard year-planner key ('7', '10', ...) to a real
 * SectionConfig page. Deliberately lenient — the default template data
 * has a clean standardYear/id (id 'year7', standardYear '7'), but a
 * school-created section can have neither set exactly like that:
 *  - standardYear is optional and a school may never have set it at all,
 *    so falling back to id ('year7' for key '7') is required, not just a
 *    nicety.
 *  - a combined page (GCSE = Years 10-11, A-Level = 12-13 — extremely
 *    common in UK secondaries) has standardYear '10-11', which never
 *    equals the single key '10' or '11' under a strict === check, so
 *    Year 10 and Year 11 would never resolve to that page at all under
 *    a strict match — silently excluding every combined year group from
 *    the whole tree.
 *  - this app's own shipped default data ids a combined page 'year10_11'
 *    / 'year12_13' (see src/data/yearGroupsData.json), which doesn't
 *    match 'year' + a single key either, and can't be relied on to also
 *    have standardYear set — a school built from (or resembling) that
 *    template but missing standardYear would fail BOTH the standardYear
 *    check above and a plain id === 'year10' check, silently dropping
 *    GCSE and A-Level specifically (they're always the combined ones)
 *    while Years 7-9 matched fine.
 * Extracting every digit-run out of id the same way standardYear already
 * is handles 'year10_11' (-> ['10','11']), 'year7' (-> ['7']), and a
 * plain numeric id ('10') all with one rule, without needing
 * standardYear to be set at all.
 */
/** Every digit-run found in a SectionConfig's id and standardYear
 * combined ('year10_11' + '10-11' -> ['10','11']) — the set of standard
 * keys this page could plausibly cover, used both to match it to a key
 * and to tell whether it covers more than one. */
function yearGroupKeyTokens(yg: SectionConfig): string[] {
  const idParts = yg.id.split(/[^0-9]+/).filter(Boolean);
  const stdParts = (yg.standardYear || '').split(/[^0-9]+/).filter(Boolean);
  return Array.from(new Set([...idParts, ...stdParts]));
}

function findRealYearGroup(sections: SectionConfig[], key: string): SectionConfig | undefined {
  return sections.find((yg) => yg.id === key || yearGroupKeyTokens(yg).includes(key));
}

/** True once a standard key's slice of a Year Planner has any teaching
 * week actually assigned a topic — used to prefer a Year Planner widget
 * that's really been filled in for a given year over an empty one. */
function yearDataHasContent(yearData: any): boolean {
  return !!(yearData?.terms || []).some((t: any) => (t.weeks || []).some((w: any) => getWeekTopics(w).length > 0));
}

/**
 * Builds the "What Now?" tree for every year group: which topic(s) are
 * current as of the given date, their linked Scheme of Work, and each SOW
 * lesson's already-linked lesson plans — everything the widget displays
 * and the "+ New Lesson Plan" action needs.
 */
export function buildWhatNowTree(
  targetDateIso: string,
  sections: SectionConfig[],
  allBlocks: CurriculumBlock[]
): WhatNowYearNode[] {
  const schoolYearGroupConfigs = getSchoolYearGroupConfigs();
  const { schoolTermDates } = getSchoolCalendarData(sections);

  // A single Year Planner widget covers every year group through its own
  // internal year-tab switcher (see YearPlannerEditor's selectedYearKey) —
  // a school adds ONE such widget somewhere (its own page, a shared
  // planning/admin section, or a specific year's page), not one per year
  // group. Looking only at the matched year group's OWN page (as if each
  // year group had its own dedicated Year Planner) missed every real site
  // where the widget actually lives elsewhere, or serves several year
  // groups from one place — which is exactly what showed as "no Year
  // Planner widget" for every year group at once. Search every Year
  // Planner widget site-wide instead, and for each standard key use
  // whichever one actually has real content for it.
  const allYearPlannerBlocks = allBlocks.filter((b) => b.type === 'year_planner' && b.yearPlannerData);

  const nodes: WhatNowYearNode[] = [];

  schoolYearGroupConfigs.forEach((ygDef) => {
    // String(): findRealYearGroup/yearGroupKeyTokens compare against string
    // id/standardYear tokens (ygDef.key is numeric — see yearGroupUtils.ts).
    const ygKey = String(ygDef.key);
    const yearGroup = findRealYearGroup(sections, ygKey);
    if (!yearGroup) return; // This standard year isn't actually a page on this site.

    // Only shown when this page covers more than one key (e.g. GCSE's
    // standardYear '10-11') — a single-year page's key is already exactly
    // what its own title says, so labelling it again would be noise.
    const isCombinedPage = yearGroupKeyTokens(yearGroup).length > 1;
    const yearKeyLabel = isCombinedPage ? (ygDef.customName || ygDef.defaultName) : null;

    let yearPlannerBlock: CurriculumBlock | null = null;
    let yearData: any = null;
    for (const candidate of allYearPlannerBlocks) {
      const map = buildYearPlannerMap(candidate.yearPlannerData!.yearPlanners || {}, schoolYearGroupConfigs, schoolTermDates);
      const candidateData = map[ygKey];
      const hasContent = yearDataHasContent(candidateData);
      if (!yearPlannerBlock || hasContent) {
        yearPlannerBlock = candidate;
        yearData = candidateData;
      }
      if (hasContent) break; // good enough — a filled-in match beats searching further
    }

    if (!yearPlannerBlock) {
      nodes.push({ yearGroup, yearKey: ygKey, yearKeyLabel, yearPlannerBlock: null, termName: null, weekLabel: null, isBeyondPlannedWeeks: false, topics: [] });
      return;
    }

    const plannerData = yearPlannerBlock.yearPlannerData!;
    const terms: { id: string; name: string; weeks: any[] }[] = yearData?.terms || [];

    const found = findCurrentWeekForDate(terms, targetDateIso, plannerData, sections);
    if (!found) {
      nodes.push({ yearGroup, yearKey: ygKey, yearKeyLabel, yearPlannerBlock, termName: null, weekLabel: null, isBeyondPlannedWeeks: false, topics: [] });
      return;
    }

    const term = terms[found.termIndex];
    const week = term?.weeks?.[found.weekIndex];
    // The picked date landed on the LAST planned week but is itself more
    // than a week past that week's own start — nothing further has been
    // planned that far out, so this is really "last thing on record",
    // not "what's actually scheduled" for the picked date.
    const isLastWeek = found.weekIndex === (term?.weeks?.length || 0) - 1;
    const isBeyondPlannedWeeks = isLastWeek && found.daysSinceWeekStart > 6;
    const topicNames = getWeekTopics(week);
    const allWeeks = term?.weeks || [];

    const topics: WhatNowTopicNode[] = topicNames.map((topic) => {
      const topicObj = (yearData?.topics || []).find((t: any) =>
        (typeof t === 'object' && (t.id === topic || t.title === topic)) ||
        (typeof t === 'string' && t === topic)
      );
      const topicTitle = (typeof topicObj === 'object' && topicObj?.title) ? topicObj.title : topic;

      const sowId: string | undefined = yearData?.topicSowMap?.[topic]
        || yearData?.topicSowMap?.[topicTitle]
        || (typeof topicObj === 'object' ? topicObj?.sowWidgetId : undefined);

      let sowBlock: CurriculumBlock | null = null;
      if (sowId) {
        sowBlock = allBlocks.find((b) => b.id === sowId && b.type === 'scheme_of_work') || null;
      }
      if (!sowBlock && plannerData.embeddedSowBlocks?.[topic]) {
        sowBlock = plannerData.embeddedSowBlocks[topic] as CurriculumBlock;
      }
      if (!sowBlock && plannerData.embeddedSowBlocks?.[topicTitle]) {
        sowBlock = plannerData.embeddedSowBlocks[topicTitle] as CurriculumBlock;
      }
      if (!sowBlock) {
        sowBlock = allBlocks.find(b =>
          b.type === 'scheme_of_work' &&
          b.schemeOfWorkData?.units?.some(u =>
            (u.topicName && (u.topicName.toLowerCase() === topic.toLowerCase() || u.topicName.toLowerCase() === topicTitle.toLowerCase())) ||
            (u.unitTitle && (u.unitTitle.toLowerCase() === topic.toLowerCase() || u.unitTitle.toLowerCase() === topicTitle.toLowerCase()))
          )
        ) || null;
      }

      let positionInTopic = 0;
      for (let i = found.weekIndex - 1; i >= 0; i--) {
        if (getWeekTopics(allWeeks[i]).includes(topic)) positionInTopic++;
        else break;
      }

      // A topic explicitly linked to more than one Scheme of Work (Topic
      // Manager's "Link SOW" list) flattens lessons across the whole
      // chain in order, walking every row/unit each SOW contains — same
      // rule the Weekly Planner sync uses (see weeklyPlannerSowLink.ts) —
      // so this widget shows the same lesson a sync would pull in, once a
      // topic goes past its first SOW's lessons. Falls back to just the
      // single sowBlock resolved above for a topic with 0-1 configured
      // SOWs, unchanged from before this feature existed.
      // Chain resolution handled by matchTopicLessons
      const allLessons = matchTopicLessons(topic, yearData, allBlocks).lessons;

      const clampedIndex = allLessons.length > 0 ? Math.min(positionInTopic, allLessons.length - 1) : -1;
      const current = clampedIndex >= 0 ? allLessons[clampedIndex] : null;

      const resolvedLinkedBlocks: CurriculumBlock[] = [];
      const seenBlockIds = new Set<string>();

      const addBlockById = (blockId?: string) => {
        if (!blockId || seenBlockIds.has(blockId)) return;
        const b = allBlocks.find(blk => blk.id === blockId);
        if (b && !seenBlockIds.has(b.id)) {
          resolvedLinkedBlocks.push(b);
          seenBlockIds.add(b.id);

          // If this block is a lesson_planner, also pull in all widgets linked in its phases
          if (b.type === 'lesson_planner' && b.lessonPlannerData?.phases) {
            b.lessonPlannerData.phases.forEach(phase => {
              if (phase.linkToBlockId) {
                addBlockById(phase.linkToBlockId);
              }
              (phase.links || []).forEach(pl => {
                if (pl.type === 'widget' && pl.linkToBlockId) {
                  addBlockById(pl.linkToBlockId);
                }
              });
            });
          }
        }
      };

      // 1. Add links from the Scheme of Work lesson (and recursively through lesson plans)
      if (current?.lesson.linkToBlockId) {
        addBlockById(current.lesson.linkToBlockId);
      }

      (current?.lesson.links || []).forEach(l => {
        if (l.type === 'widget' && l.linkToBlockId) {
          addBlockById(l.linkToBlockId);
        }
      });

      const lessons: WhatNowLessonNode[] = current ? [{
        unit: current.unit,
        lesson: current.lesson,
        linkedBlocks: resolvedLinkedBlocks,
      }] : [];

      const displayTopic = topicTitle || topic;

      return {
        topic: displayTopic,
        // The current lesson's own SOW when it came from a chain (a later
        // lesson can belong to a different SOW than the one resolved
        // above) — falls back to the single resolved sowBlock otherwise,
        // and to null only when neither found anything for this topic.
        sowBlock: current?.sowBlock || sowBlock,
        lessons,
        lessonPosition: allLessons.length > 0 ? { index: clampedIndex, total: allLessons.length, isPastEnd: positionInTopic >= allLessons.length } : null,
      };
    });

    nodes.push({
      yearGroup,
      yearKey: ygKey,
      yearKeyLabel,
      yearPlannerBlock,
      termName: term?.name || null,
      weekLabel: `Week ${found.weekIndex + 1}`,
      isBeyondPlannedWeeks,
      topics,
    });
  });

  return nodes;
}

/**
 * Creates a brand-new, standalone Lesson Plan widget for a SOW lesson —
 * "unique to them (another copy)", not a shared/edited template — seeded
 * with real content pulled from that lesson/unit (objectives, prior
 * knowledge, vocabulary, suggested activities, assessment) via the exact
 * same buildLessonPlanFromSow used by the Scheme of Work widget's own
 * "New Lesson Plan" action, so both entry points produce identical
 * starting content.
 */
export function buildAdHocLessonBlock(topic: string, unit: SchemeOfWorkUnit, lesson: SchemeOfWorkLesson, subSection?: string): CurriculumBlock {
  const newBlockId = `lesson_planner-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
  return {
    id: newBlockId,
    type: 'lesson_planner',
    title: lesson.title || 'Structured Lesson Plan',
    content: `Ad-hoc lesson plan created from What Now? — "${topic}" (${unit.unitTitle}).`,
    subSection,
    displayMode: 'card',
    lessonPlannerData: buildLessonPlanFromSow(unit, lesson),
  };
}

/** Links a newly-created ad-hoc lesson plan back into its source SOW
 * lesson's own `links` — same bookkeeping useCreateLessonPlanFromSow does
 * for the Scheme of Work widget's own "New Lesson Plan" button, so a
 * lesson plan created from "What Now?" shows up back on the SOW too. */
export function linkLessonPlanIntoSow(sowBlock: CurriculumBlock, unitId: string, lessonId: string, newLessonBlockId: string, newLessonTitle: string): CurriculumBlock {
  if (!sowBlock.schemeOfWorkData) return sowBlock;
  const newLink = { id: `link-${Date.now()}`, type: 'widget' as const, title: newLessonTitle, linkToBlockId: newLessonBlockId };
  const units = sowBlock.schemeOfWorkData.units.map((u) => {
    if (u.id !== unitId) return u;
    return {
      ...u,
      lessons: u.lessons.map((l) => l.id === lessonId ? { ...l, links: [...(l.links || []), newLink] } : l),
    };
  });
  return { ...sowBlock, schemeOfWorkData: { ...sowBlock.schemeOfWorkData, units } };
}
