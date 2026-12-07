/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CurriculumBlock, CurriculumPages } from '../../../../types';
import { YearPlannerData, YearPlannerYearGroupData } from '../../../../widgetData/toolWidgetData';
import { getWeekTopics } from '../year-planner/yearPlannerUtils';
import { getYearGroupDisplayName } from '../../../../utils/yearGroupUtils';
import { CurriculumMapData, CurriculumMapYear, CurriculumMapChecklistGroup } from './curriculumMapTypes';

export interface YearPlannerImportSource {
  blockId: string;
  blockTitle: string;
  sectionId: string;
  data: YearPlannerData;
}

/** Finds every Year Planner widget anywhere in the curriculum (it's normally one school-wide singleton, but nothing stops a school from having more than one) so the import picker has something real to choose between. One level into Card Deck containers, matching how block ids are deduped elsewhere in the load path — a Year Planner tucked inside a deck shouldn't be invisible to this. */
export function findYearPlannerSources(allPages: CurriculumPages | undefined): YearPlannerImportSource[] {
  if (!allPages) return [];
  const sources: YearPlannerImportSource[] = [];

  const scan = (blocks: CurriculumBlock[] | undefined, sectionId: string) => {
    (blocks || []).forEach((b) => {
      if (b.type === 'year_planner' && b.yearPlannerData) {
        sources.push({ blockId: b.id, blockTitle: b.title || 'Year Planner', sectionId, data: b.yearPlannerData });
      }
      if (b.cardContainerData?.blocks) {
        scan(b.cardContainerData.blocks, sectionId);
      }
    });
  };

  Object.entries(allPages).forEach(([sectionId, blocks]) => {
    if (sectionId === '_deletedBlockIds') return;
    scan(blocks, sectionId);
  });

  return sources;
}

/** Human label + a rough "num" (the plain year figure Curriculum Map keys its display on, e.g. "7" or "10/11") for one Year Planner year group, so the picker and the imported CurriculumMapYear can both show something sensible without depending on the Year Planner's own yearId format staying stable. */
export function describeYearPlannerYearGroup(yg: YearPlannerYearGroupData): { label: string; num: string } {
  const label = yg.yearTitle || getYearGroupDisplayName(yg.yearId) || yg.yearId;
  const digitsMatch = label.match(/\d+(\s*[\/\-]\s*\d+)?/);
  const num = digitsMatch ? digitsMatch[0].replace(/\s+/g, '') : label;
  return { label, num };
}

/**
 * Builds (or rebuilds) one CurriculumMapYear from a Year Planner year
 * group's topics — grouped by term into plain checklist boxes (the `upper`
 * slot; the animated chevron "road" is left for the teacher to arrange by
 * hand afterwards, same as a manually-added year starts empty there too).
 * Deliberately DEDUPES topics within a term (a topic can span several
 * weeks) and drops empty terms rather than adding a blank checklist group
 * for them.
 */
function buildYearFromPlanner(yg: YearPlannerYearGroupData, existing: CurriculumMapYear | undefined): CurriculumMapYear {
  const { num } = describeYearPlannerYearGroup(yg);

  const upper: CurriculumMapChecklistGroup[] = yg.terms
    .map((term): CurriculumMapChecklistGroup | null => {
      const seen = new Set<string>();
      const items: string[] = [];
      term.weeks.forEach((week) => {
        getWeekTopics(week).forEach((topic) => {
          const clean = topic.trim();
          if (clean && !seen.has(clean.toLowerCase())) {
            seen.add(clean.toLowerCase());
            items.push(clean);
          }
        });
      });
      if (items.length === 0) return null;
      return {
        id: existing?.upper.find((g) => g.title === term.name)?.id || Math.random().toString(36).slice(2, 9),
        title: term.name,
        color: 'blue',
        items,
      };
    })
    .filter((g): g is CurriculumMapChecklistGroup => g !== null);

  return {
    id: existing?.id || yg.yearId,
    num,
    tag: existing?.tag,
    reverse: existing?.reverse,
    mascot: existing?.mascot,
    connectorAssessment: existing?.connectorAssessment,
    upper,
    chevron: existing?.chevron || [],
    badgeIndex: existing?.badgeIndex ?? 0,
    leftNotes: existing?.leftNotes,
    rightNotes: existing?.rightNotes,
    noteAfter: existing?.noteAfter,
  };
}

/**
 * Upserts the selected Year Planner year groups into a Curriculum Map's
 * `years` — matched by id first (so re-importing after the planner
 * changes updates the same realm instead of duplicating it), falling back
 * to matching by the same displayed year number for a map whose years
 * were created by hand (with a random id) before this ever ran once.
 * Years not covered by the import are left completely untouched.
 */
export function importYearPlannerIntoCurriculumMap(
  mapData: CurriculumMapData,
  source: YearPlannerData,
  selectedYearIds: string[]
): CurriculumMapData {
  let years = [...mapData.years];

  selectedYearIds.forEach((ygId) => {
    const yg = source.yearPlanners[ygId];
    if (!yg) return;
    const { num } = describeYearPlannerYearGroup(yg);
    const existingIdx = years.findIndex((y) => y.id === ygId || y.num === num);
    const built = buildYearFromPlanner(yg, existingIdx !== -1 ? years[existingIdx] : undefined);
    if (existingIdx !== -1) {
      years[existingIdx] = built;
    } else {
      years.push(built);
    }
  });

  return { ...mapData, years };
}
