/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// syncWeeksFromYearPlannerAndSow was split out of weeklyPlannerSowLink.ts
// (which was over the project's 500-line convention) purely to keep that
// file a manageable size -- it's the one large "rebuild every week from the
// Year Planner + Scheme of Work" operation, versus weeklyPlannerSowLink.ts's
// smaller per-week resolution helpers it imports from below.

import { CurriculumBlock, WeeklyPlannerWeek, WeeklyPlannerItem, WeeklyPlannerTerm, WeeklyPlannerTopic, SectionConfig, SchemeOfWorkLesson, SchemeOfWorkUnit } from '../../../../types';
import { getWeekTopics, buildYearPlannerMap, getTopicSowChain, flattenSowChainLessons } from '../year-planner/yearPlannerUtils';
import { getSchoolCalendarData } from '../year-planner/yearPlannerDateUtils';
import { getSchoolYearGroupConfigs } from '../../../../utils/yearGroupUtils';
import { stripCitationMarkers, buildItemsFromLessonAndPlan, normaliseYearKey, resolveYearKeyFromPath } from './weeklyPlannerSowLink';
import { matchTopicLessons } from './weeklyPlannerSowMatcher';

/** What actually happened during a sync — surfaced in the confirmation UI
 * so "0 items" has a concrete, visible reason instead of silently looking
 * like the sync did nothing. Without this, a topic-name mismatch between
 * the Year Planner ("Computational Thinking") and the Scheme of Work's own
 * unit title ("Computing Fundamentals", say) fails matching silently — the
 * button still says "Synced N Weeks!" and the underlying cause is
 * invisible until someone opens a week and finds it empty. */
export interface WeeklyPlannerSyncDiagnostics {
  totalWeeks: number;
  linkedToSow: number;
  linkedToLessonPlanOnly: number;
  /** Distinct topic names (as spelled in the Year Planner) that matched
   * neither a Scheme of Work unit/lesson nor a standalone Lesson Plan by
   * title, across every week that named that topic. */
  unmatchedTopics: string[];
  /** No scheme_of_work block exists anywhere in allBlocks at all — the
   * simplest possible explanation for zero matches. */
  noSowBlocksExist: boolean;
  /** No lesson_planner block exists anywhere in allBlocks at all. */
  noLessonPlanBlocksExist: boolean;
}

export function syncWeeksFromYearPlannerAndSow(
  block: CurriculumBlock,
  allBlocks: CurriculumBlock[],
  sections?: SectionConfig[],
  blockPathInfo?: string,
  selectedSowId?: string,
  overrideYearKey?: string,
  getBlockPathInfo?: (targetBlockId: string) => string
): { block: CurriculumBlock; diagnostics: WeeklyPlannerSyncDiagnostics } {
  const abortDiagnostics: WeeklyPlannerSyncDiagnostics = {
    totalWeeks: 0, linkedToSow: 0, linkedToLessonPlanOnly: 0, unmatchedTopics: [],
    noSowBlocksExist: !allBlocks.some(b => b.type === 'scheme_of_work' && b.schemeOfWorkData?.units?.length),
    noLessonPlanBlocksExist: !allBlocks.some(b => b.type === 'lesson_planner' && b.lessonPlannerData),
  };

  if (!block.weeklyPlannerData) return { block, diagnostics: abortDiagnostics };

  // 1. Find the Year Planner block
  const yearPlannerBlock = allBlocks.find(b => b.type === 'year_planner');
  if (!yearPlannerBlock?.yearPlannerData) return { block, diagnostics: abortDiagnostics };

  const rawMap: Record<string, any> = (yearPlannerBlock.yearPlannerData as any).yearPlanners || {};

  // 2. Year group configs from school settings (numeric keys: '7', '8', '10', etc.)
  const schoolYearGroupConfigs = getSchoolYearGroupConfigs();
  const { schoolTermDates } = getSchoolCalendarData(sections || []);

  // 3. Build the year planner map
  const yearPlannerMap = buildYearPlannerMap(rawMap, schoolYearGroupConfigs, schoolTermDates);

  // 4. Resolve year key from school settings year groups — the year planner
  //    map is keyed by YearGroupDefinition.key ('7', '8', '9', '10', ...),
  //    so detect by matching the block path against customName/defaultName/shortName.
  let yearKey = normaliseYearKey(overrideYearKey || '');

  if (!yearKey && blockPathInfo) {
    yearKey = resolveYearKeyFromPath(blockPathInfo, schoolYearGroupConfigs);
  }

  if (!yearKey) yearKey = String(schoolYearGroupConfigs[0]?.key ?? '7');

  if (!yearPlannerMap[yearKey]) {
    console.warn(`[WeeklyPlanner Sync] No Year Planner data for year group '${yearKey}'. Available:`, Object.keys(yearPlannerMap));
    return { block, diagnostics: abortDiagnostics };
  }

  const currentYearData = yearPlannerMap[yearKey];

  // 5. Build terms array
  const terms: WeeklyPlannerTerm[] = currentYearData.terms.map((t: any) => ({
    id: t.id,
    title: t.name,
    startDate: t.startDate || schoolTermDates.find((sd: any) => sd.id === t.id)?.startDate || undefined,
    endDate: t.endDate || schoolTermDates.find((sd: any) => sd.id === t.id)?.endDate || undefined,
  }));

  // 6. Build topics array
  const topicsList: WeeklyPlannerTopic[] = (currentYearData.topics || []).map((t: any, idx: number) => {
    const topicTitle = typeof t === 'string' ? t : t.title;
    return {
      id: `topic-${idx + 1}`,
      title: topicTitle,
      description: `Syllabus topic: ${topicTitle}`,
    };
  });

  // 7. Gather all weeks across all terms, preserving term order then week order within each term.
  //    IMPORTANT: weekNumber resets to 1 at the start of each term, so sorting globally by
  //    weekNumber alone scrambles Spring/Summer weeks back before later Autumn ones.
  //    We sort by (termIndex, weekNumber) to get the true chronological sequence.
  const allYpWeeksWithTerm: { ypWeek: any; termId: string; termIdx: number }[] = [];
  currentYearData.terms.forEach((term: any, termIdx: number) => {
    (term.weeks || []).forEach((ypWeek: any) => {
      allYpWeeksWithTerm.push({ ypWeek, termId: term.id, termIdx });
    });
  });

  allYpWeeksWithTerm.sort((a, b) => {
    if (a.termIdx !== b.termIdx) return a.termIdx - b.termIdx;
    return (a.ypWeek.weekNumber ?? 0) - (b.ypWeek.weekNumber ?? 0);
  });

  const newWeeks: WeeklyPlannerWeek[] = [];

  // Track how many weeks of each topic have been processed.
  // This gives the lesson index (0-based) so that:
  //   1st week of "Computational Thinking" → lesson[0] (Lesson 1)
  //   2nd week of "Computational Thinking" → lesson[1] (Lesson 2)
  //   1st week of "Python Programming"     → lesson[0] (Lesson 1)
  const topicWeekCounter: Record<string, number> = {};

  // Diagnostic tallies — see WeeklyPlannerSyncDiagnostics.
  let linkedToSow = 0;
  let linkedToLessonPlanOnly = 0;
  const unmatchedTopicsSet = new Set<string>();

  // Resolves ONE topic's current lesson (or, failing that, a standalone
  // Lesson Plan match) for a single Year Planner week — pulled out so a
  // week assigned MORE THAN ONE topic (getWeekTopics — e.g. a GCSE class
  // taught 2 lessons a week, each on a different topic) can call this once
  // per topic below instead of only ever resolving weekTopics[0] and
  // silently dropping every other topic assigned to that week. Everything
  // inside is otherwise unchanged from the single-topic resolution this
  // app has always used — topicWeekCounter is keyed by topic string, so
  // each topic keeps advancing through its own lessons independently
  // regardless of how many other topics share the same week.
  const resolveTopicForWeek = (
    topic: string,
    ypWeek: any,
    sowItemPrefix: string
  ): { sowLink?: { sowBlockId: string; unitId: string; lessonId: string }; items: WeeklyPlannerItem[]; objectives: string; matched: 'sow' | 'lessonPlanOnly' | 'none' } => {
    const topicLower = topic.toLowerCase().trim();

    // 1. Find SOW block & unit (via topicSowMap or topic title match across scheme_of_work blocks)
    let sowBlock: CurriculumBlock | undefined = undefined;
    let unit: SchemeOfWorkUnit | undefined = undefined;
    let lesson: SchemeOfWorkLesson | undefined = undefined;

    if (topicLower) {
      const matchResult = matchTopicLessons(
        topic,
        currentYearData,
        allBlocks,
        selectedSowId,
        yearKey,
        getBlockPathInfo
      );

      if (matchResult.lessons.length > 0) {
        const lessonIdx = topicWeekCounter[topicLower] ?? 0;
        const chosen = matchResult.lessons[lessonIdx % matchResult.lessons.length];
        sowBlock = chosen.sowBlock;
        unit = chosen.unit;
        lesson = chosen.lesson;
      }
    }

    // Increment topic occurrence counter AFTER reading the lesson index
    if (topicLower) {
      topicWeekCounter[topicLower] = (topicWeekCounter[topicLower] ?? 0) + 1;
    }

    // 2. Find Lesson Plan Block (direct link, SOW link, or title match)
    let lessonPlanBlock: CurriculumBlock | undefined = undefined;

    if (lesson) {
      if (lesson.linkToBlockId) {
        const b = allBlocks.find(x => x.id === lesson.linkToBlockId && x.type === 'lesson_planner');
        if (b) lessonPlanBlock = b;
      }
      if (!lessonPlanBlock && lesson.links) {
        const link = lesson.links.find((l: any) => {
          if (l.type === 'widget' && l.linkToBlockId) {
            const b = allBlocks.find(x => x.id === l.linkToBlockId);
            return b?.type === 'lesson_planner';
          }
          return false;
        });
        if (link?.linkToBlockId) {
          lessonPlanBlock = allBlocks.find(x => x.id === link.linkToBlockId);
        }
      }
    }

    if (!lessonPlanBlock && topicLower) {
      // Search for matching lesson_planner block by topic/title — same
      // cross-year risk as the SOW search above (a "Python Basics" Lesson
      // Plan can exist in more than one year group), so prefer the target
      // year group first wherever getBlockPathInfo can place blocks, but
      // fall back to searching every lesson_planner block if that same-year
      // search finds nothing — never worse than the old unfiltered match.
      const cleanWeekTitle = (ypWeek.title || '').toLowerCase().trim();
      const findLpMatch = (blocks: CurriculumBlock[]): CurriculumBlock | undefined => {
        for (const b of blocks) {
          const stLower = (b.lessonPlannerData?.subjectTopic || '').toLowerCase().trim();
          const bTitleLower = (b.title || '').toLowerCase().trim();
          if (stLower && (stLower === topicLower || stLower === cleanWeekTitle || topicLower.includes(stLower) || stLower.includes(topicLower))) {
            return b;
          }
          if (bTitleLower && (bTitleLower === topicLower || bTitleLower === cleanWeekTitle || topicLower.includes(bTitleLower) || bTitleLower.includes(topicLower))) {
            return b;
          }
        }
        return undefined;
      };

      const allLpBlocks = allBlocks.filter(b => b.type === 'lesson_planner' && b.lessonPlannerData);
      if (getBlockPathInfo) {
        const withYearKey = allLpBlocks.map(b => ({ b, k: resolveYearKeyFromPath(getBlockPathInfo(b.id), schoolYearGroupConfigs) }));
        if (withYearKey.some(x => x.k)) {
          lessonPlanBlock = findLpMatch(withYearKey.filter(x => x.k === yearKey).map(x => x.b));
        }
      }
      if (!lessonPlanBlock) lessonPlanBlock = findLpMatch(allLpBlocks);
    }

    if (lesson && sowBlock && unit) {
      const items = buildItemsFromLessonAndPlan(lesson, lessonPlanBlock, allBlocks, sowItemPrefix);
      let objectives = '';
      if (lessonPlanBlock?.lessonPlannerData?.learningObjective) {
        objectives = lessonPlanBlock.lessonPlannerData.learningObjective;
      } else if (lesson.objectives || lesson.suggestedActivities) {
        objectives = lesson.objectives || lesson.suggestedActivities || '';
      }
      return {
        sowLink: { sowBlockId: sowBlock.id, unitId: unit.id, lessonId: lesson.id },
        items,
        objectives,
        matched: 'sow',
      };
    }

    if (lessonPlanBlock) {
      // Standalone Lesson Plan matched without SOW
      const lpData = lessonPlanBlock.lessonPlannerData;
      const lpTitle = lessonPlanBlock.title || lpData.subjectTopic || 'Lesson Plan';
      const phaseNames = lpData.phases ? lpData.phases.map((p: any) => p.phaseName || p.phaseDescription).filter(Boolean) : [];
      const phaseSummary = phaseNames.length > 0 ? phaseNames.join(' → ') : '';

      return {
        items: [{
          id: `${sowItemPrefix}lp-${lessonPlanBlock.id}`,
          day: 'Lesson Plan',
          title: `📋 ${lpTitle}`,
          description: phaseSummary
            ? `Phase Sequence: ${phaseSummary}`
            : (lpData.learningObjective ? `Objective: ${stripCitationMarkers(lpData.learningObjective)}` : 'Interactive Lesson Plan'),
          linkToBlockId: lessonPlanBlock.id,
        }],
        objectives: lpData.learningObjective || '',
        matched: 'lessonPlanOnly',
      };
    }

    return { items: [], objectives: '', matched: 'none' };
  };

  allYpWeeksWithTerm.forEach(({ ypWeek, termId }, weekIdx) => {
    const weekTopics = getWeekTopics(ypWeek).map((t) => t.trim()).filter(Boolean);
    const primaryTopic = weekTopics[0] || '';

    // Preserve Year Planner's explicit weekNumber (1, 2, 3... 32)
    const weekNum = ypWeek.weekNumber ?? (weekIdx + 1);

    const weekId = `wp-w-yp-${Date.now()}-${termId}-${weekIdx}`;

    // Look up every assigned topic's id in topicsList — topicId (singular)
    // stays the week's primary/filing topic, same as before this feature;
    // topicIds (plural) carries the rest for display only (see
    // weeklyPlannerTopicUtils.ts's getWeekTopicIds), matching how a
    // multi-topic week's badge already works.
    const topicIds = weekTopics
      .map((t) => topicsList.find((to) => to.title.toLowerCase() === t.toLowerCase())?.id)
      .filter((id): id is string => !!id);
    const topicId = topicIds[0];

    // Resolve each assigned topic independently — one lesson per topic,
    // not just weekTopics[0] — then merge into this one week below.
    const perTopicResults = weekTopics.map((topic, tIdx) => ({
      topic,
      result: resolveTopicForWeek(topic, ypWeek, `pl-sow-${weekId}-t${tIdx}-`),
    }));

    perTopicResults.forEach(({ topic, result }) => {
      if (result.matched === 'sow') linkedToSow++;
      else if (result.matched === 'lessonPlanOnly') linkedToLessonPlanOnly++;
      else if (topic) unmatchedTopicsSet.add(topic);
    });

    const sowLinks = perTopicResults.map(({ result }) => result.sowLink).filter((l): l is { sowBlockId: string; unitId: string; lessonId: string } => !!l);

    // When more than one topic is on the same week, label them directly as Lesson 1 and Lesson 2
    let matchedItems: WeeklyPlannerItem[];
    if (perTopicResults.length > 1) {
      matchedItems = perTopicResults.flatMap(({ topic, result }, tIdx) => {
        const lessonDay = `Lesson ${tIdx + 1}`;
        if (result.items.length === 0) {
          return [{
            id: `pl-sow-${weekId}-t${tIdx}-default`,
            day: lessonDay,
            title: `Lesson ${tIdx + 1}: ${topic}`,
            description: result.objectives || `Core focus for ${topic}`,
          }];
        }
        return result.items.map((item, itemIdx) => ({
          ...item,
          day: itemIdx === 0 ? lessonDay : (item.day && item.day !== 'Monday' && item.day !== 'Lesson 1' ? item.day : lessonDay),
          title: item.title.startsWith('Lesson') ? item.title : `Lesson ${tIdx + 1} (${topic}) - ${item.title}`
        }));
      });
    } else {
      matchedItems = perTopicResults.flatMap(({ result }) => result.items);
    }

    // A single topic (the overwhelming common case) keeps the exact
    // objectives fallback this app has always used. More than one topic —
    // a week taught across several lessons covering different topics —
    // combines each topic's own objectives under its own heading rather
    // than only ever showing the first and discarding the rest.
    let objectives: string;
    if (perTopicResults.length <= 1) {
      objectives = perTopicResults[0]?.result.objectives || ypWeek.objectives || '';
    } else {
      objectives = perTopicResults
        .filter(({ result }) => result.objectives)
        .map(({ topic, result }, tIdx) => `**Lesson ${tIdx + 1} (${topic}):**\n\n${result.objectives}`)
        .join('\n\n---\n\n') || ypWeek.objectives || '';
    }

    const cleanTitle = (ypWeek.title || '').replace(/^(?:Week|Wk|W)\s*\d+\s*[-:–]?\s*/i, '').trim();

    newWeeks.push({
      id: weekId,
      weekNumber: weekNum,
      title: cleanTitle || ypWeek.title || primaryTopic || `Week ${weekNum}`,
      objectives: objectives || ypWeek.objectives || '',
      items: matchedItems,
      termId,
      topicId,
      topicIds: topicIds.length > 1 ? topicIds : undefined,
      sowLink: sowLinks[0],
      sowLinks: sowLinks.length > 1 ? sowLinks : undefined,
    });
  });

  return {
    block: {
      ...block,
      weeklyPlannerData: {
        ...block.weeklyPlannerData,
        useTerms: terms.length > 0,
        terms: terms.length > 0 ? terms : undefined,
        useTopics: topicsList.length > 0,
        topics: topicsList.length > 0 ? topicsList : undefined,
        weeks: newWeeks,
      },
    },
    diagnostics: {
      totalWeeks: newWeeks.length,
      linkedToSow,
      linkedToLessonPlanOnly,
      unmatchedTopics: [...unmatchedTopicsSet],
      noSowBlocksExist: !allBlocks.some(b => b.type === 'scheme_of_work' && b.schemeOfWorkData?.units?.length),
      noLessonPlanBlocksExist: !allBlocks.some(b => b.type === 'lesson_planner' && b.lessonPlannerData),
    },
  };
}
