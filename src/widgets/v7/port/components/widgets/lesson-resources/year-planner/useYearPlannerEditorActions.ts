import { useEffect, useState } from 'react';
import { YearPlannerData, CurriculumBlock, SectionConfig } from '../../../../types';
import { getSchoolYearGroupConfigs, fetchSchoolYearGroupConfigs, YearGroupDefinition } from '../../../../utils/yearGroupUtils';
import { getSchoolCalendarData } from './yearPlannerDateUtils';
import { YEAR_PLANNER_DEFAULT_DATA } from './yearPlannerDefaultData';
import { buildYearPlannerMap } from './yearPlannerUtils';
import { COLOR_PRESETS } from './YearPlannerTopicManager';
import { useYearPlannerSowActions } from './useYearPlannerSowActions';
import { useYearPlannerTermSelection } from './useYearPlannerTermSelection';
import { useYearPlannerTopicActions } from './useYearPlannerTopicActions';
import { useYearPlannerWeekActions } from './useYearPlannerWeekActions';
import { appConfirm } from '../../../../utils/appDialog';

export function useYearPlannerEditorActions(
  block: any,
  onUpdateBlock: (updated: any) => void,
  allBlocks: CurriculumBlock[] = [],
  sections: SectionConfig[] = [],
  curriculumActions?: {
    handleInsertBlockIntoPage?: (block: CurriculumBlock, targetYearGroup: string) => void;
    handleUpdateBlockAnywhere?: (blockId: string, updatedBlock: CurriculumBlock) => void;
    handleDeleteBlockAnywhere?: (blockId: string) => void;
  },
  /** The section (year group page id) this Year Planner widget itself lives on. */
  sectionId?: string,
  /** Selected year-group tab + term pill, owned by the parent YearPlannerBlock
   * so it survives switching between edit and student view. Falls back to a
   * local copy for any other/older caller that doesn't pass one. */
  termSelection?: ReturnType<typeof useYearPlannerTermSelection>
) {
  const { schoolTermDates } = getSchoolCalendarData(sections);

  // School Settings' custom Year Group names (e.g. "Lower 5th" for Year 10)
  // — seeded synchronously from whatever's cached locally for an immediate
  // label, then replaced with the real backend-saved value once fetched
  // (same pattern as useClassesAndStudentsData.ts). The sync-only lookup
  // this replaced depends on another screen (Manage Classes, School
  // Settings) having already populated that local cache this session —
  // open the Year Planner first and it fell back to plain "Year 7" through
  // "Year 13" even though the school had configured its own names.
  const [schoolYearGroupConfigs, setSchoolYearGroupConfigs] = useState<YearGroupDefinition[]>(() => getSchoolYearGroupConfigs());
  useEffect(() => {
    let cancelled = false;
    fetchSchoolYearGroupConfigs().then((configs) => {
      if (!cancelled) setSchoolYearGroupConfigs(configs);
    });
    return () => { cancelled = true; };
  }, []);

  const [draggedTopicIndex, setDraggedTopicIndex] = useState<number | null>(null);
  const [editingTopicFilter, setEditingTopicFilter] = useState<string>('ALL');

  const data: YearPlannerData = block.yearPlannerData || YEAR_PLANNER_DEFAULT_DATA;
  const rawMap = data.yearPlanners || {};
  const yearPlannerMap = buildYearPlannerMap(rawMap, schoolYearGroupConfigs, schoolTermDates);

  // String(): selectedYearKey/tab-switching state throughout this editor is
  // all string-typed (yg.key is now numeric — see yearGroupUtils.ts).
  const yearGroupKeys = schoolYearGroupConfigs.map(yg => String(yg.key));
  // Always called (rules-of-hooks), only actually used when no termSelection
  // prop was passed in.
  const localTermSelection = useYearPlannerTermSelection(data, sections);
  const { selectedYearKey, setSelectedYearKey, selectedTermId, setSelectedTermId } = termSelection || localTermSelection;

  const [batchTopic, setBatchTopic] = useState<string>('');
  const [batchStartWeek, setBatchStartWeek] = useState<number>(1);
  const [batchEndWeek, setBatchEndWeek] = useState<number>(1);

  const currentYearData = yearPlannerMap[selectedYearKey];
  const terms: any[] = currentYearData?.terms || [];
  const currentTerm = terms.find(t => t.id === selectedTermId) || terms[0];

  const defaultTopicsForYear = [
    { title: 'Computational Thinking', color: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40' },
    { title: 'Python Programming', color: 'bg-indigo-500/20 text-indigo-400 border-indigo-500/40' },
    { title: 'Computer Systems & Hardware', color: 'bg-blue-500/20 text-blue-400 border-blue-500/40' },
    { title: 'Cybersecurity & Networks', color: 'bg-rose-500/20 text-rose-400 border-rose-500/40' },
    { title: 'Data Representation & Binary', color: 'bg-amber-500/20 text-amber-400 border-amber-500/40' },
    { title: 'Impacts of Digital Technology', color: 'bg-cyan-500/20 text-cyan-400 border-cyan-500/40' }
  ];

  // Raw stored order — this is the editor's own canonical topic list, and
  // YearPlannerTopicManager's drag handle / up-down arrows exist
  // specifically to let a teacher control it directly. It used to be
  // re-sorted to match the weekly schedule instead (where a topic first
  // appears across the term/week grid), which meant every reorder action
  // on an already-scheduled topic was immediately overwritten back to
  // schedule position on the very next render — the manual order was
  // saved correctly, but nothing ever appeared to move. The read-only
  // "Topics Overview" summary (YearPlannerView.tsx) still computes its
  // own schedule-ordered list independently of this one, so that display
  // is unaffected by this change.
  const rawTopics: any[] = currentYearData?.topics || defaultTopicsForYear;
  const yearTopicsList: Array<{ title: string; color: string; sowWidgetId?: string }> = rawTopics.map((t, idx) => {
    if (typeof t === 'string') {
      return {
        title: t,
        color: COLOR_PRESETS[idx % COLOR_PRESETS.length]?.value || 'bg-indigo-500/20 text-indigo-400 border-indigo-500/40'
      };
    }
    return {
      title: t?.title || `Topic ${idx + 1}`,
      color: t?.color || COLOR_PRESETS[idx % COLOR_PRESETS.length]?.value || 'bg-indigo-500/20 text-indigo-400 border-indigo-500/40',
      sowWidgetId: t?.sowWidgetId
    };
  });

  const sowActions = useYearPlannerSowActions(
    block, onUpdateBlock, data, yearPlannerMap, currentYearData, selectedYearKey,
    yearTopicsList, allBlocks, sections, curriculumActions, sectionId
  );

  const topicActions = useYearPlannerTopicActions(
    block, onUpdateBlock, data, yearPlannerMap, currentYearData, selectedYearKey, yearTopicsList, terms
  );

  const weekActions = useYearPlannerWeekActions(
    block, onUpdateBlock, data, yearPlannerMap, currentYearData, selectedYearKey, terms, currentTerm,
    sections, yearTopicsList, batchTopic, batchStartWeek, batchEndWeek
  );

  const handleUpdateTitle = (title: string) => {
    onUpdateBlock({
      ...block,
      yearPlannerData: { ...data, title }
    });
  };

  const handleUpdateDescription = (description: string) => {
    onUpdateBlock({
      ...block,
      yearPlannerData: { ...data, description }
    });
  };

  const handleResetDefaults = async () => {
    if ((await appConfirm('Reset all year planner data to default site curriculum allocations?'))) {
      onUpdateBlock({
        ...block,
        yearPlannerData: YEAR_PLANNER_DEFAULT_DATA
      });
    }
  };

  return {
    data,
    schoolYearGroupConfigs,
    yearGroupKeys,
    selectedYearKey,
    setSelectedYearKey,
    selectedTermId,
    setSelectedTermId,
    currentYearData,
    terms,
    currentTerm,
    yearTopicsList,
    draggedTopicIndex,
    setDraggedTopicIndex,
    editingTopicFilter,
    setEditingTopicFilter,
    batchTopic,
    setBatchTopic,
    batchStartWeek,
    setBatchStartWeek,
    batchEndWeek,
    setBatchEndWeek,
    handleUpdateTitle,
    handleUpdateDescription,
    handleResetDefaults,
    // Topic CRUD, delegated to useYearPlannerTopicActions
    ...topicActions,
    // Week CRUD, delegated to useYearPlannerWeekActions
    ...weekActions,
    // SOW-related state/handlers, delegated to useYearPlannerSowActions
    ...sowActions,
  };
}
