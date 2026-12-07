import { YearPlannerWeek, CurriculumBlock, SchemeOfWorkUnit, SchemeOfWorkLesson } from '../../../../types';

// Single source of truth for "which topics is this week assigned to" — every
// read site should call this instead of reading week.topic or week.topics
// directly, so weeks saved before multi-topic support existed (topic only)
// and weeks with several topics assigned are both handled the same way.
export function getWeekTopics(week: { topic?: string; topics?: string[] } | null | undefined): string[] {
  if (!week) return [];
  if (week.topics && week.topics.length > 0) return week.topics;
  return week.topic ? [week.topic] : [];
}

/**
 * Maps topic name (lowercased, for case-insensitive matching) -> the index
 * it FIRST appears at scanning the terms/weeks in chronological order —
 * i.e. "the order this topic has actually been placed in the weekly
 * schedule". A topic never scheduled at all simply isn't in the map.
 */
export function getTopicScheduleOrder(terms: { weeks?: any[] }[] | null | undefined): Map<string, number> {
  const order = new Map<string, number>();
  let next = 0;
  (terms || []).forEach((term) => {
    (term.weeks || []).forEach((week) => {
      getWeekTopics(week).forEach((topic) => {
        const key = topic.trim().toLowerCase();
        if (!order.has(key)) order.set(key, next++);
      });
    });
  });
  return order;
}

/**
 * Sorts anything with a topic-identifying name field by where that topic
 * first appears in the weekly schedule (getTopicScheduleOrder above) —
 * used for both the Topics tab's palette and a Scheme of Work's unit list,
 * so both reflect the same week-by-week reality rather than whatever order
 * items happened to be created in. Items whose topic was never scheduled
 * keep their original relative order, placed after every scheduled item,
 * so a brand new/unplanned topic doesn't vanish from view for lack of a
 * schedule slot yet.
 */
export function sortByTopicScheduleOrder<T>(
  items: T[],
  getTopicName: (item: T) => string | undefined,
  scheduleOrder: Map<string, number>
): T[] {
  return items
    .map((item, idx) => ({ item, idx, order: scheduleOrder.get((getTopicName(item) || '').trim().toLowerCase()) }))
    .sort((a, b) => {
      if (a.order !== undefined && b.order !== undefined) return a.order - b.order;
      if (a.order !== undefined) return -1;
      if (b.order !== undefined) return 1;
      return a.idx - b.idx; // both unscheduled — preserve original relative order
    })
    .map((x) => x.item);
}

/**
 * Single source of truth for "which Scheme of Work(s) is this topic linked
 * to", mirroring getWeekTopics' single/plural pattern above: topicSowChain
 * is the ordered, possibly-multi-SOW list (added so a topic can pull
 * lesson 1 from one SOW and lesson 2+ from another); topicSowMap is the
 * older single-SOW field every earlier read site still checks, and always
 * mirrors chain[0] once a chain exists (see useYearPlannerSowActions.ts's
 * handleAssignTopicSowChain). Read sites that only need "the topic's SOW"
 * (a settings dropdown's current value, an "Open SOW" button) should still
 * use topicSowMap/topics[].sowWidgetId directly rather than this — this is
 * for callers that need the whole ordered chain to pull sequential lessons
 * across more than one Scheme of Work.
 */
export function getTopicSowChain(
  yearData: { topicSowMap?: Record<string, string>; topicSowChain?: Record<string, string[]> } | null | undefined,
  topic: string
): string[] {
  if (!yearData) return [];
  const topicLower = topic.trim().toLowerCase();
  const chain = yearData.topicSowChain?.[topic] || yearData.topicSowChain?.[topicLower];
  if (chain && chain.length > 0) return chain;
  const single = yearData.topicSowMap?.[topic] || yearData.topicSowMap?.[topicLower];
  return single ? [single] : [];
}

export interface ChainedSowLesson {
  sowBlock: CurriculumBlock;
  unit: SchemeOfWorkUnit;
  lesson: SchemeOfWorkLesson;
}

/**
 * Flattens every lesson across an ordered chain of Scheme of Work blocks
 * into one sequential list, in each block's own row order: index 0 is the
 * first block's first unit's first lesson, continuing down through that
 * unit, into its next unit, and so on — a topic's assigned SOW is expected
 * to be dedicated to it (see handleCreateAndOpenSow, the "New SOW" button
 * on a topic), so every row/unit it contains is fair game rather than
 * hunting for the one unit whose own title happens to match the topic
 * name. Once a block's units run out, the next block in the chain picks
 * up from its own first lesson.
 */
export function flattenSowChainLessons(sowBlocks: CurriculumBlock[]): ChainedSowLesson[] {
  const flat: ChainedSowLesson[] = [];
  sowBlocks.forEach((sowBlock) => {
    (sowBlock.schemeOfWorkData?.units || []).forEach((unit) => {
      unit.lessons.forEach((lesson) => flat.push({ sowBlock, unit, lesson }));
    });
  });
  return flat;
}

export function findExistingYearPlannerData(rawMap: Record<string, any>, key: string): any {
  if (!rawMap) return undefined;
  if (rawMap[key]) return rawMap[key];
  if (rawMap[`year${key}`]) return rawMap[`year${key}`];
  if (rawMap[`y${key}`]) return rawMap[`y${key}`];
  if (rawMap[`Year ${key}`]) return rawMap[`Year ${key}`];
  if (rawMap[`Year${key}`]) return rawMap[`Year${key}`];

  if (key === '10' || key === '11') {
    if (rawMap['gcse']) return rawMap['gcse'];
    if (rawMap['GCSE']) return rawMap['GCSE'];
  }
  if (key === '12' || key === '13') {
    if (rawMap['alevel']) return rawMap['alevel'];
    if (rawMap['A-Level']) return rawMap['A-Level'];
  }

  // Flexible case-insensitive lookup across rawMap keys
  const keyLower = key.toLowerCase().trim();
  const foundKey = Object.keys(rawMap).find(k => {
    const kLower = k.toLowerCase().trim();
    return (
      kLower === keyLower ||
      kLower === `year${keyLower}` ||
      kLower === `year ${keyLower}` ||
      kLower === `y${keyLower}` ||
      (kLower.includes(`year ${keyLower}`)) ||
      (kLower.includes(`year${keyLower}`))
    );
  });

  return foundKey ? rawMap[foundKey] : undefined;
}

export function buildYearPlannerMap(rawMap: Record<string, any>, schoolYearGroupConfigs: any[], schoolTermDates: any[]) {
  const yearPlannerMap: Record<string, any> = {};

  schoolYearGroupConfigs.forEach((yg) => {
    // String(): yg.key is numeric (YearGroupDefinition.key), but
    // findExistingYearPlannerData does string ops (.toLowerCase(), etc.)
    // and rawMap/term ids below are all string-keyed.
    const key = String(yg.key);
    const existing = findExistingYearPlannerData(rawMap, key);

    yearPlannerMap[key] = {
      ...(existing || {}),
      yearId: key,
      yearTitle: yg.customName || yg.defaultName,
      shortName: yg.shortName || `Y${key}`,
      // The Academic Term selector's whole job is naming the school's own
      // term periods — School Settings (SchoolCalendarTab, positionally:
      // 1st term = Autumn, 2nd = Spring, 3rd = Summer) is the single source
      // of truth for that name, same as year-group custom naming elsewhere.
      // Always take it from there when a term exists at that position,
      // rather than only seeding it once and letting whatever's already
      // saved go stale (or, from an older version of this function,
      // permanently keep a baked-in duplicate like "Autumn Term 2026:
      // Autumn Term"). The generic "Autumn Term"/"Spring Term"/"Summer
      // Term" fallback only applies when School Settings has no title at
      // all for that position, or a school-defined term goes beyond
      // whatever's already saved here (id/weeks are always preserved).
      terms: (existing?.terms && existing.terms.length > 0)
        ? existing.terms.map((t: any, idx: number) => ({
            ...t,
            name: schoolTermDates[idx]?.title || t.name
          }))
        : [
          {
            id: `${key}-autumn`,
            name: schoolTermDates[0]?.title || 'Autumn Term',
            weeks: []
          },
          {
            id: `${key}-spring`,
            name: schoolTermDates[1]?.title || 'Spring Term',
            weeks: []
          },
          {
            id: `${key}-summer`,
            name: schoolTermDates[2]?.title || 'Summer Term',
            weeks: []
          }
        ]
    };
  });

  return yearPlannerMap;
}

export function createBlankSowBlock(topic: string, yearTitle: string): CurriculumBlock {
  return {
    id: `block_sow_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
    type: 'scheme_of_work',
    title: `${topic} — Scheme of Work`,
    content: `Scheme of work for ${yearTitle} topic: ${topic}`,
    schemeOfWorkData: {
      title: `${topic} — Scheme of Work`,
      topicName: topic,
      units: [
        {
          id: `unit_${Date.now()}`,
          unitTitle: `Unit 1: Introduction to ${topic}`,
          duration: '6 Weeks',
          summaryOfTopic: 'Overview of the main concepts in this topic.',
          lessons: [
            {
              id: `les_${Date.now()}_1`,
              lessonNumber: '1',
              title: `Lesson 1: Foundations of ${topic}`,
              objectives: 'Understand core principles and key terminology.',
              suggestedActivities: 'Recall task & discussion. Guided instruction and practical task.',
              assessment: 'Self-assessment quiz',
              differentiationAndSupport: '**Support**: Provide sentence starters & glossary\n**Stretch**: Advanced logic challenge extension',
              resources: 'Presentation Slides, Worksheet PDF'
            }
          ]
        }
      ]
    }
  };
}
