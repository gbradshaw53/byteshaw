/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { CurriculumBlock, SectionConfig, WeeklyPlannerTerm } from '../../../../types';
import { WeeklyPlannerState } from './useWeeklyPlannerState';
import { getSchoolSettingsTerms, getNextUnusedSchoolSettingsTerm } from './weeklyPlannerTermSync';

export function useWeeklyPlannerTermHandlers(
  block: CurriculumBlock,
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void,
  state: WeeklyPlannerState,
  sections?: SectionConfig[],
) {
  const { activeTermId, setActiveTermId, setActivePlannerWeekId } = state;

  const handleToggleUseTerms = (enabled: boolean) => {
    if (!block.weeklyPlannerData) return;

    const currentTerms = block.weeklyPlannerData.terms || [];
    let updatedTerms = [...currentTerms];

    // Initialize default terms if enabling and currently empty — pulled
    // straight from School Settings' own term names/dates (Calendar Dates)
    // when the school has any configured, so a new planner starts with
    // the school's real term names and real start dates rather than a
    // generic "Autumn Term 1"/"Autumn Term 2"/"Spring Term 1" a teacher
    // then has to rename by hand (and which carried no date at all).
    if (enabled && updatedTerms.length === 0) {
      const schoolTerms = getSchoolSettingsTerms(sections);
      updatedTerms = schoolTerms.length > 0 ? schoolTerms : [
        { id: 'term-1', title: 'Autumn Term 1' },
        { id: 'term-2', title: 'Autumn Term 2' },
        { id: 'term-3', title: 'Spring Term 1' },
      ];
    }
    
    // Assign any existing weeks without termId to the first term
    const updatedWeeks = block.weeklyPlannerData.weeks.map((w) => {
      if (enabled && !w.termId && updatedTerms.length > 0) {
        return { ...w, termId: updatedTerms[0].id };
      }
      return w;
    });

    onUpdateBlock({
      ...block,
      weeklyPlannerData: {
        ...block.weeklyPlannerData,
        useTerms: enabled,
        terms: updatedTerms,
        weeks: updatedWeeks,
      }
    });

    if (enabled && updatedTerms.length > 0) {
      setActiveTermId(updatedTerms[0].id);
    } else {
      setActiveTermId(null);
    }
  };

  const handleAddTerm = () => {
    if (!block.weeklyPlannerData) return;
    const currentTerms = block.weeklyPlannerData.terms || [];
    const nextNum = currentTerms.length + 1;
    // Offer the school's own next configured term (with its real name and
    // start date) before ever falling back to a generic "Term N" — same
    // reasoning as the auto-generated defaults above.
    const newTerm: WeeklyPlannerTerm = getNextUnusedSchoolSettingsTerm(currentTerms, sections) || {
      id: `term-${Date.now()}`,
      title: `Term ${nextNum}`,
    };

    onUpdateBlock({
      ...block,
      weeklyPlannerData: {
        ...block.weeklyPlannerData,
        terms: [...currentTerms, newTerm],
      }
    });

    if (!activeTermId) {
      setActiveTermId(newTerm.id);
    }
  };

  const handleUpdateTerm = (termId: string, title: string) => {
    if (!block.weeklyPlannerData || !block.weeklyPlannerData.terms) return;
    const terms = block.weeklyPlannerData.terms.map(t => {
      if (t.id === termId) {
        return { ...t, title };
      }
      return t;
    });
    onUpdateBlock({
      ...block,
      weeklyPlannerData: {
        ...block.weeklyPlannerData,
        terms,
      }
    });
  };

  const handleDeleteTerm = (termId: string) => {
    if (!block.weeklyPlannerData || !block.weeklyPlannerData.terms) return;
    const terms = block.weeklyPlannerData.terms.filter(t => t.id !== termId);
    
    // Clean up weeks associated with the deleted term by reassigning or clearing
    const weeks = block.weeklyPlannerData.weeks.map(w => {
      if (w.termId === termId) {
        return { ...w, termId: terms[0]?.id || undefined };
      }
      return w;
    });
    
    onUpdateBlock({
      ...block,
      weeklyPlannerData: {
        ...block.weeklyPlannerData,
        terms,
        weeks,
      }
    });

    if (activeTermId === termId) {
      setActiveTermId(terms[0]?.id || null);
    }
  };

  const handleMoveTermUp = (termId: string) => {
    if (!block.weeklyPlannerData || !block.weeklyPlannerData.terms) return;
    const terms = [...block.weeklyPlannerData.terms];
    const idx = terms.findIndex(t => t.id === termId);
    if (idx <= 0) return;
    const temp = terms[idx];
    terms[idx] = terms[idx - 1];
    terms[idx - 1] = temp;
    
    onUpdateBlock({
      ...block,
      weeklyPlannerData: {
        ...block.weeklyPlannerData,
        terms,
      }
    });
  };

  const handleMoveTermDown = (termId: string) => {
    if (!block.weeklyPlannerData || !block.weeklyPlannerData.terms) return;
    const terms = [...block.weeklyPlannerData.terms];
    const idx = terms.findIndex(t => t.id === termId);
    if (idx < 0 || idx === terms.length - 1) return;
    const temp = terms[idx];
    terms[idx] = terms[idx + 1];
    terms[idx + 1] = temp;
    
    onUpdateBlock({
      ...block,
      weeklyPlannerData: {
        ...block.weeklyPlannerData,
        terms,
      }
    });
  };

  // Replaces this planner's whole term list with School Settings' current
  // one — for a planner whose terms were set up before that sync existed
  // (or manually, and have since drifted from what's actually configured
  // in School Settings > Calendar Dates), rather than only ever applying
  // to a brand-new planner with no terms yet. Existing weeks are
  // remapped by POSITION (this planner's 1st term -> School Settings'
  // 1st term, and so on) so they stay grouped together the same way even
  // though the underlying term ids change; a week whose old term has no
  // positional match in the new list keeps its old (now-unmatched) id
  // rather than being silently reassigned to the wrong term.
  const handleSyncTermsFromSchoolSettings = () => {
    if (!block.weeklyPlannerData) return;
    const schoolTerms = getSchoolSettingsTerms(sections);
    if (schoolTerms.length === 0) return;

    const oldTerms = block.weeklyPlannerData.terms || [];
    const idMap = new Map<string, string>();
    oldTerms.forEach((t, idx) => {
      if (schoolTerms[idx]) idMap.set(t.id, schoolTerms[idx].id);
    });

    const weeks = block.weeklyPlannerData.weeks.map((w) =>
      w.termId && idMap.has(w.termId) ? { ...w, termId: idMap.get(w.termId) } : w
    );

    onUpdateBlock({
      ...block,
      weeklyPlannerData: {
        ...block.weeklyPlannerData,
        useTerms: true,
        terms: schoolTerms,
        weeks,
      }
    });

    if (!activeTermId || !schoolTerms.some(t => t.id === activeTermId)) {
      setActiveTermId(schoolTerms[0].id);
    }
  };

  const handleSelectTerm = (termId: string) => {
    setActiveTermId(termId);
    // Auto-select the first week inside this term
    const firstWeekInTerm = block.weeklyPlannerData?.weeks.find(w => w.termId === termId);
    if (firstWeekInTerm) {
      setActivePlannerWeekId(firstWeekInTerm.id);
    } else {
      setActivePlannerWeekId(null);
    }
  };


  return {
    handleToggleUseTerms, handleAddTerm, handleUpdateTerm, handleDeleteTerm,
    handleMoveTermUp, handleMoveTermDown, handleSelectTerm, handleSyncTermsFromSchoolSettings,
  };
}

export type WeeklyPlannerTermHandlers = ReturnType<typeof useWeeklyPlannerTermHandlers>;
