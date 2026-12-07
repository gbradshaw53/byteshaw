// @ts-nocheck -- copied from CompshawV7 unchanged; its types were out of step with this file there too.
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CurriculumBlock, SchemeOfWorkUnit, SchemeOfWorkLesson } from '../../../../types';
import { ChainedSowLesson, flattenSowChainLessons } from '../year-planner/yearPlannerUtils';

export interface TopicMatchedResult {
  lessons: ChainedSowLesson[];
  sowBlock?: CurriculumBlock;
  unit?: SchemeOfWorkUnit;
}

/**
 * Calculates a match score between a topic string and a Scheme of Work unit.
 * Awards points for direct name matches, keyword overlaps (e.g. 'networks',
 * 'algorithms', 'data representation'), and shared digits (e.g. '4' in 'Uni 4' and 'T4').
 */
export function scoreUnitMatch(topicLower: string, unit: SchemeOfWorkUnit): number {
  const uTitle = (unit.unitTitle || '').toLowerCase().trim();
  const tName = (unit.topicName || '').toLowerCase().trim();
  if (uTitle === topicLower || tName === topicLower) return 1000;

  let score = 0;
  if (topicLower.includes(uTitle) && uTitle.length > 2) score += 100 + uTitle.length;
  if (uTitle.includes(topicLower) && topicLower.length > 2) score += 80;
  if (tName && topicLower.includes(tName)) score += 50 + tName.length;

  const topicWords = topicLower.split(/[\s,&_\-\/]+/).filter(w => w.length > 2 && !['unit', 'the', 'and', 'for'].includes(w));
  const unitWords = `${uTitle} ${tName}`.split(/[\s,&_\-\/]+/).filter(w => w.length > 2 && !['unit', 'the', 'and', 'for'].includes(w));

  for (const tw of topicWords) {
    for (const uw of unitWords) {
      if (tw === uw) score += 30;
      else if (tw.includes(uw) || uw.includes(tw)) score += 15;
    }
  }

  const topicDigits = topicLower.match(/\d+/g) || [];
  const unitDigits = `${uTitle} ${tName}`.match(/\d+/g) || [];
  for (const td of topicDigits) {
    if (unitDigits.includes(td)) score += 25;
  }

  // Penalize revision/mock units when topic does not explicitly ask for revision
  if (!topicLower.includes('revision') && uTitle.includes('revision')) score -= 40;
  if (!topicLower.includes('exam') && uTitle.includes('exam')) score -= 40;

  return score;
}

/**
 * Resolves the ordered lessons for a given syllabus topic from Scheme of Work blocks.
 * Respects explicit unit mappings from topicSowUnitMap first, prevents cross-unit bleed,
 * and seamlessly supports compound topics spanning adjacent units in the same SOW
 * (e.g. 'Selection, Iteration and Validation' across Selection and Iteration units).
 */
export function matchTopicLessons(
  topic: string,
  currentYearData: any,
  allBlocks: CurriculumBlock[],
  selectedSowId?: string,
  yearKey?: string,
  getBlockPathInfo?: (targetBlockId: string) => string
): TopicMatchedResult {
  const topicLower = topic.toLowerCase().trim();
  if (!topicLower) return { lessons: [] };

  const explicitUnitId = currentYearData?.topicSowUnitMap?.[topic] || currentYearData?.topicSowUnitMap?.[topicLower];
  const rawTopics: any[] = currentYearData?.topics || [];
  const topicSowWidgetId = rawTopics.find((t: any) => (typeof t === 'string' ? t : t?.title)?.toLowerCase().trim() === topicLower)?.sowWidgetId;
  const configuredSowId = selectedSowId || currentYearData?.topicSowMap?.[topic] || currentYearData?.topicSowMap?.[topicLower] || topicSowWidgetId;

  const allSowBlocks = allBlocks.filter(b => b.type === 'scheme_of_work' && b.schemeOfWorkData?.units?.length);

  // 1. Gather candidate SOW blocks
  const candidateSows: CurriculumBlock[] = [];
  if (configuredSowId) {
    const b = allSowBlocks.find(x => x.id === configuredSowId);
    if (b) candidateSows.push(b);
  }

  // If a chain is configured for this topic, add other chained SOWs
  const chainIds = currentYearData?.topicSowChain?.[topic] || currentYearData?.topicSowChain?.[topicLower];
  if (Array.isArray(chainIds)) {
    chainIds.forEach(id => {
      if (id !== configuredSowId) {
        const b = allSowBlocks.find(x => x.id === id);
        if (b && !candidateSows.includes(b)) candidateSows.push(b);
      }
    });
  }

  // Fallback candidate SOWs if none configured: search by path or title
  if (candidateSows.length === 0) {
    let sameYearSows: CurriculumBlock[] = [];
    if (getBlockPathInfo && yearKey) {
      sameYearSows = allSowBlocks.filter(b => {
        const path = getBlockPathInfo(b.id).toLowerCase();
        return path.includes(yearKey) || (b.title && b.title.toLowerCase().includes(yearKey));
      });
    }
    const pool = sameYearSows.length > 0 ? sameYearSows : allSowBlocks;
    // Find SOW by title match
    const titleMatch = pool.find(b => {
      const bTitle = (b.title || '').toLowerCase();
      return bTitle && (bTitle.includes(topicLower) || topicLower.includes(bTitle));
    });
    if (titleMatch) candidateSows.push(titleMatch);
    else candidateSows.push(...pool);
  }

  // 2. Identify matched units
  const matchedUnits: Array<{ sowBlock: CurriculumBlock; unit: SchemeOfWorkUnit }> = [];

  // A. Check explicit unit mapping first
  if (explicitUnitId) {
    for (const b of (candidateSows.length ? candidateSows : allSowBlocks)) {
      const u = b.schemeOfWorkData?.units?.find(un => un.id === explicitUnitId);
      if (u) {
        if (!candidateSows.includes(b)) candidateSows.unshift(b);
        matchedUnits.push({ sowBlock: b, unit: u });
        break;
      }
    }
  }

  // B. If a unit was matched, check if the same SOW has subsequent units
  // matching keywords in topicLower that the first unit didn't cover
  // (e.g. 'Constructs - Selection, Iteration and Validation' matching Selection + Iteration units)
  if (matchedUnits.length > 0) {
    const firstSow = matchedUnits[0].sowBlock;
    const firstUnit = matchedUnits[0].unit;
    const firstTitle = (firstUnit.unitTitle || '').toLowerCase();

    firstSow.schemeOfWorkData?.units?.forEach(u => {
      if (u.id !== firstUnit.id) {
        const uTitle = (u.unitTitle || '').toLowerCase();
        const keywords = ['iteration', 'validation', 'defensive', 'loops'];
        for (const kw of keywords) {
          if (topicLower.includes(kw) && uTitle.includes(kw) && !firstTitle.includes(kw)) {
            if (!matchedUnits.some(m => m.unit.id === u.id)) {
              matchedUnits.push({ sowBlock: firstSow, unit: u });
            }
          }
        }
      }
    });
  }

  // C. If still no matched unit, score all units in candidate SOWs
  if (matchedUnits.length === 0) {
    let bestMatch: { sowBlock: CurriculumBlock; unit: SchemeOfWorkUnit } | null = null;
    let bestScore = -1;

    for (const b of candidateSows) {
      for (const u of (b.schemeOfWorkData?.units || [])) {
        const score = scoreUnitMatch(topicLower, u);
        if (score > bestScore) {
          bestScore = score;
          bestMatch = { sowBlock: b, unit: u };
        }
      }
    }

    if (bestMatch && bestScore > 0) {
      matchedUnits.push(bestMatch);
    }
  }

  // 3. Assemble lessons
  if (matchedUnits.length > 0) {
    const lessons = matchedUnits.flatMap(m =>
      (m.unit.lessons || []).map(l => ({ sowBlock: m.sowBlock, unit: m.unit, lesson: l }))
    );
    return {
      lessons,
      sowBlock: matchedUnits[0].sowBlock,
      unit: matchedUnits[0].unit,
    };
  }

  // 4. Absolute fallback: if no unit could be matched, only then flatten across SOWs
  if (candidateSows.length > 0) {
    const flatLessons = flattenSowChainLessons(candidateSows);
    return {
      lessons: flatLessons,
      sowBlock: flatLessons[0]?.sowBlock,
      unit: flatLessons[0]?.unit,
    };
  }

  return { lessons: [] };
}
