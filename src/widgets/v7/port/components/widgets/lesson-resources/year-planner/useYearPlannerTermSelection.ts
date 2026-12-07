import { useState } from 'react';
import { YearPlannerData, SectionConfig } from '../../../../types';
import { getSchoolYearGroupConfigs } from '../../../../utils/yearGroupUtils';
import { getSchoolCalendarData, findCurrentWeekForDate } from './yearPlannerDateUtils';
import { buildYearPlannerMap } from './yearPlannerUtils';

/**
 * Which year-group tab and which term pill are selected in the Year
 * Planner widget — lifted up into YearPlannerBlock.tsx (the one parent
 * that stays mounted across the teacher-edit <-> student-view toggle)
 * rather than each of YearPlannerView.tsx and useYearPlannerEditorActions.ts
 * keeping its own independent copy, which is what they used to do. Since
 * YearPlannerBlock renders exactly one of {YearPlannerEditor, YearPlannerView}
 * at a time (a ternary, not both mounted), switching between them used to
 * unmount whichever side wasn't showing and remount it fresh next time —
 * resetting the selected year/term back to the default every single switch.
 */
export function useYearPlannerTermSelection(data: YearPlannerData, sections: SectionConfig[] = []) {
  const schoolYearGroupConfigs = getSchoolYearGroupConfigs();
  const { schoolTermDates } = getSchoolCalendarData(sections);
  const rawMap = data.yearPlanners || {};
  const yearPlannerMap: Record<string, any> = buildYearPlannerMap(rawMap, schoolYearGroupConfigs, schoolTermDates);

  const [selectedYearKey, setSelectedYearKeyRaw] = useState<string>('7');

  // Defaults to whichever term today's date actually falls in, not always
  // the first term — see YearPlannerView.tsx's original version of this
  // same logic for the full rationale. Only runs once on mount.
  const [selectedTermId, setSelectedTermId] = useState<string>(() => {
    const yearTerms = yearPlannerMap[selectedYearKey]?.terms || [];
    const todayIso = new Date().toISOString().slice(0, 10);
    const current = findCurrentWeekForDate(yearTerms, todayIso, data, sections);
    return yearTerms[current?.termIndex ?? 0]?.id || yearTerms[0]?.id || '';
  });

  // Switching year-group tabs used to leave selectedTermId untouched and
  // just re-resolve it against the new year's terms — fine as long as term
  // ids matched across years, but a year group with no data of its own yet
  // gets ids scoped to that year (buildYearPlannerMap generates e.g.
  // "8-spring", not the same "7-spring" a differently-set-up Year 7 might
  // have), so the previously-selected id often didn't exist in the new
  // year's list at all and silently fell back to terms[0] — a Spring Term
  // pill snapping back to Autumn on every year switch. This instead
  // preserves the relative POSITION (index in the terms array, which is
  // always aligned to School Settings' Autumn/Spring/Summer order — see
  // buildYearPlannerMap) rather than the raw id, so switching from Year
  // 7's Spring Term to Year 8 lands on Year 8's Spring Term too.
  const setSelectedYearKey = (newYearKey: string) => {
    const oldTerms = yearPlannerMap[selectedYearKey]?.terms || [];
    const oldIndex = Math.max(0, oldTerms.findIndex((t: any) => t.id === selectedTermId));
    const newTerms = yearPlannerMap[newYearKey]?.terms || [];
    setSelectedTermId(newTerms[oldIndex]?.id || newTerms[0]?.id || '');
    setSelectedYearKeyRaw(newYearKey);
  };

  return { selectedYearKey, setSelectedYearKey, selectedTermId, setSelectedTermId };
}
