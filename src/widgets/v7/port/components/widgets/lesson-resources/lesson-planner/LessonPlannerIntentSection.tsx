// @ts-nocheck -- copied from CompshawV7 unchanged; its types were out of step with this file there too.
/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Target, Sparkles, Info } from 'lucide-react';
import { LessonPlannerData } from '../../../../types';
import RichTextRenderer from '../../../../utils/formatRenderer';
import { MarkdownTextarea } from './MarkdownTextarea';
import { LessonSectionSuggestButton } from './LessonSectionSuggestButton';
import { LinkedSowSummary } from './lessonPlanSowLink';
import { getSchoolTheme, parseThemeTag } from '../../../../utils/schoolThemeUtils';
import { SchoolThemeField } from '../../../shared/SchoolThemeField';
import { ThemePointInfoPopup } from '../../../shared/ThemePointInfoPopup';
import { getSchoolSkillsLibrary, getSkillSuggestionsForYearGroup } from '../../../../utils/skillsLibraryUtils';
import { SkillFieldWithSuggestions } from '../scheme-of-work/SkillFieldWithSuggestions';

interface LessonPlannerIntentSectionProps {
  data: LessonPlannerData;
  isTeacherMode: boolean;
  updateData: (fields: Partial<LessonPlannerData>) => void;
  sowContext: LinkedSowSummary | null;
  isLight?: boolean;
}

const INTENT_FIELDS = [
  { key: 'learningObjective', label: 'Learning Objective' },
  { key: 'successCriteria', label: 'Success Criteria' },
  { key: 'endGoalConnections', label: 'End Goal Connections' },
];

export function LessonPlannerIntentSection({ data, isTeacherMode, updateData, sowContext, isLight = false }: LessonPlannerIntentSectionProps) {
  // School Theme: one shared list for the whole school (School Settings >
  // School Theme) — see schoolThemeUtils.ts.
  const schoolTheme = React.useMemo(() => getSchoolTheme(), []);
  const themeFieldLabel = schoolTheme.name || 'School Theme';
  // Which read-only-view theme chip currently has its info popup open (see
  // SchoolThemeField for the equivalent in teacher/edit mode).
  const [openThemeInfoFor, setOpenThemeInfoFor] = React.useState<string | null>(null);

  // Skills: same school-wide Skills Library used by Scheme of Work
  // (School Settings > Skills Library). A lesson plan has no clean tied
  // year-group id, so pass undefined — getSkillSuggestionsForYearGroup
  // then merges suggestions across the whole library rather than just one
  // year group's slice.
  const skillSuggestions = React.useMemo(
    () => getSkillSuggestionsForYearGroup(undefined, [], getSchoolSkillsLibrary()),
    []
  );

  const plannerAiContext = React.useMemo(() => [
    sowContext?.unitTitle ? `Scheme of Work Unit / Topic: ${sowContext.unitTitle}` : '',
    sowContext?.summaryOfTopic ? `Unit Topic Summary: ${sowContext.summaryOfTopic}` : '',
    sowContext?.unitThemeTags && sowContext.unitThemeTags.length > 0 ? `Topic School Themes: ${sowContext.unitThemeTags.join(', ')}` : '',
    data.subjectTopic ? `Subject / Topic: ${data.subjectTopic}` : '',
    data.learningObjective ? `Learning Objective: ${data.learningObjective}` : '',
    data.successCriteria ? `Success Criteria: ${data.successCriteria}` : '',
    data.priorLearning ? `Prior Learning: ${data.priorLearning}` : '',
    data.keyVocabulary ? `Key Vocabulary: ${data.keyVocabulary}` : '',
    data.skills && data.skills.length > 0 ? `Skills: ${data.skills.join(', ')}` : '',
    data.phases && data.phases.length > 0
      ? `Activities & Lesson Phases:\n${data.phases.map((p) => `- ${p.phaseName} (${p.timing}): Teacher: ${p.teacherActivity || ''} | Student: ${p.studentActivity || ''} | CFU: ${p.cfu || ''}`).join('\n')}`
      : '',
  ].filter(Boolean).join('\n\n'), [data, sowContext]);

  return (
    <div className={`space-y-4 ${isLight ? 'bg-slate-50 border-slate-200 shadow-xs' : 'bg-slate-950/50 border-slate-800/80'} p-5 rounded-2xl border`}>
      <div className={`flex items-center justify-between gap-2 border-b ${isLight ? 'border-slate-200' : 'border-slate-800'} pb-3`}>
        <div className={`flex items-center gap-2 ${isLight ? 'text-indigo-600' : 'text-indigo-400'}`}>
          <Target className="w-4 h-4" />
          <h3 className={`text-sm font-extrabold uppercase tracking-wider ${isLight ? 'text-slate-900' : 'text-slate-200'}`}>2. Curriculum Intent (The Big Picture)</h3>
        </div>
        {isTeacherMode && (
          <LessonSectionSuggestButton
            fieldDefs={INTENT_FIELDS}
            lessonContext={{ ...data }}
            sowContext={sowContext}
            currentValues={{ learningObjective: data.learningObjective, successCriteria: data.successCriteria, endGoalConnections: data.endGoalConnections }}
            onApply={updateData}
          />
        )}
      </div>

      <div className="space-y-1.5">
        <label className={`text-[11px] font-extrabold ${isLight ? 'text-slate-600' : 'text-slate-400'} uppercase tracking-wider`}>Learning Objective (LO)</label>
        <p className="text-[10px] text-slate-500">What should students know or be able to do by the end? Keep clear and measurable.</p>
        {isTeacherMode ? (
          <input
            type="text"
            value={data.learningObjective || ''}
            onChange={(e) => updateData({ learningObjective: e.target.value })}
            placeholder="e.g., To understand and evaluate different network topologies."
            className={`w-full ${isLight ? 'bg-white border-slate-300 text-indigo-900' : 'bg-slate-900 border-slate-700 text-indigo-200'} border focus:border-indigo-500 rounded-xl px-3.5 py-2.5 text-sm font-bold focus:outline-none`}
          />
        ) : (
          <div className={`${isLight ? 'bg-indigo-50 border-indigo-200 text-indigo-900' : 'bg-indigo-950/30 border-indigo-500/30 text-indigo-200'} border px-4 py-3 rounded-xl text-sm font-black flex items-center gap-2`}>
            <Sparkles className={`w-4 h-4 ${isLight ? 'text-indigo-600' : 'text-indigo-400'} shrink-0`} />
            <span>{data.learningObjective || 'No LO specified.'}</span>
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-1">
        <div className="space-y-1.5">
          <label className={`text-[11px] font-extrabold ${isLight ? 'text-slate-600' : 'text-slate-400'} uppercase tracking-wider`}>Success Criteria</label>
          <p className="text-[10px] text-slate-500">Steps to achieve the LO: "I can...", "I know..."</p>
          {isTeacherMode ? (
            <MarkdownTextarea
              rows={4}
              isLight={isLight}
              value={data.successCriteria || ''}
              onChange={(v) => updateData({ successCriteria: v })}
              placeholder="- I can identify...&#10;- I can calculate...&#10;- I know..."
              className={`w-full ${isLight ? 'bg-white border-slate-300 text-slate-900' : 'bg-slate-900 border-slate-700 text-slate-200'} border focus:border-indigo-500 rounded-b-xl p-3 text-xs focus:outline-none`}
            />
          ) : (
            <div className={`${isLight ? 'bg-white border-slate-200 text-slate-800 shadow-xs' : 'bg-slate-900/90 border-slate-800 text-slate-200'} border p-3.5 rounded-xl text-xs leading-relaxed font-medium`}>
              {data.successCriteria ? <RichTextRenderer content={data.successCriteria} compact /> : 'No success criteria specified.'}
            </div>
          )}
        </div>

        <div className="space-y-1.5">
          <label className={`text-[11px] font-extrabold ${isLight ? 'text-slate-600' : 'text-slate-400'} uppercase tracking-wider`}>End Goal Connections</label>
          <p className="text-[10px] text-slate-500">How does this lesson fit into the wider scheme of work or medium-term plan?</p>
          {isTeacherMode ? (
            <MarkdownTextarea
              rows={4}
              isLight={isLight}
              value={data.endGoalConnections || ''}
              onChange={(v) => updateData({ endGoalConnections: v })}
              placeholder="Describe how this links to future lessons or unit outcomes..."
              className={`w-full ${isLight ? 'bg-white border-slate-300 text-slate-900' : 'bg-slate-900 border-slate-700 text-slate-200'} border focus:border-indigo-500 rounded-b-xl p-3 text-xs focus:outline-none`}
            />
          ) : (
            <div className={`${isLight ? 'bg-white border-slate-200 text-slate-700 shadow-xs' : 'bg-slate-900/90 border-slate-800 text-slate-300'} border p-3.5 rounded-xl text-xs leading-relaxed font-medium`}>
              {data.endGoalConnections ? <RichTextRenderer content={data.endGoalConnections} compact /> : 'No end goal connections specified.'}
            </div>
          )}
        </div>
      </div>

      {/* Skills: free-text + Skills Library suggestions */}
      <div className="space-y-1.5 pt-1">
        {isTeacherMode ? (
          <SkillFieldWithSuggestions
            label="Skills"
            icon={<Target className={`w-3 h-3 ${isLight ? 'text-indigo-600' : 'text-indigo-400'}`} />}
            value={data.skills || []}
            onChange={(skills) => updateData({ skills })}
            variant={isLight ? 'light' : 'dark'}
            librarySuggestions={skillSuggestions}
            aiTitle={data.subjectTopic || data.learningObjective || ''}
            aiContext={data.learningObjective || data.successCriteria || ''}
            placeholder="e.g. Decomposition, Debugging…"
          />
        ) : (
          <>
            <label className={`text-[11px] font-extrabold ${isLight ? 'text-slate-600' : 'text-slate-400'} uppercase tracking-wider`}>Skills</label>
            {(data.skills || []).length > 0 ? (
              <div className="flex flex-wrap gap-1.5">
                {(data.skills || []).map((skill) => (
                  <span key={skill} className={`inline-flex items-center px-2.5 py-1 rounded-lg ${isLight ? 'bg-indigo-50 border-indigo-200 text-indigo-800' : 'bg-indigo-950/50 border-indigo-800 text-indigo-300'} border text-[10.5px] font-bold`}>
                    {skill}
                  </span>
                ))}
              </div>
            ) : (
              <div className={`${isLight ? 'bg-white border-slate-200 text-slate-500' : 'bg-slate-900/90 border-slate-800 text-slate-400'} border p-3.5 rounded-xl text-xs font-medium`}>
                No skills tagged.
              </div>
            )}
          </>
        )}
      </div>

      <div className="space-y-1.5 pt-1">
        {isTeacherMode ? (
          <SchoolThemeField
            label={themeFieldLabel}
            icon={<Sparkles className={`w-3 h-3 ${isLight ? 'text-amber-600' : 'text-amber-400'}`} />}
            value={data.themeTags || []}
            onChange={(themeTags) => updateData({ themeTags })}
            notes={data.themeTagNotes}
            onNotesChange={(themeTagNotes) => updateData({ themeTagNotes })}
            onApplyBatch={(themeTags, themeTagNotes) => updateData({ themeTags, themeTagNotes })}
            schoolTheme={schoolTheme}
            variant={isLight ? 'light' : 'dark'}
            aiTitle={data.subjectTopic || data.learningObjective || ''}
            aiContext={plannerAiContext || data.learningObjective || data.successCriteria || ''}
          />
        ) : (
          <>
            <label className={`text-[11px] font-extrabold ${isLight ? 'text-slate-600' : 'text-slate-400'} uppercase tracking-wider flex items-center gap-1`}>
              <Sparkles className={`w-3 h-3 ${isLight ? 'text-amber-600' : 'text-amber-400'}`} />
              {themeFieldLabel}
            </label>
            {(data.themeTags || []).length > 0 ? (
              <div className={`overflow-x-auto border ${isLight ? 'border-amber-200 bg-white' : 'border-amber-800/60 bg-slate-950'} rounded-xl`}>
                <table className="w-full text-left text-xs border-collapse min-w-full">
                  <thead>
                    <tr className={`${isLight ? 'bg-amber-100/70 text-amber-950 border-b border-amber-200' : 'bg-amber-950/80 text-amber-200 border-b border-amber-800/60'}`}>
                      {(data.themeTags || []).map((tag) => {
                        const { point } = parseThemeTag(tag);
                        return (
                          <th key={tag} className={`py-2 px-3 font-extrabold border-r ${isLight ? 'border-amber-200' : 'border-amber-800/60'} last:border-r-0 whitespace-nowrap min-w-[140px]`}>
                            <div className="flex items-center justify-between gap-1">
                              <span className={`font-black ${isLight ? 'text-amber-900' : 'text-amber-300'}`}>{point}</span>
                              <button
                                type="button"
                                onClick={() => setOpenThemeInfoFor(openThemeInfoFor === point ? null : point)}
                                className={`${isLight ? 'text-amber-700 hover:text-amber-900' : 'text-amber-400 hover:text-amber-300'} p-0.5 cursor-pointer`}
                                title="Click for school theme point elaboration"
                              >
                                <Info className="w-3 h-3" />
                              </button>
                            </div>
                            {openThemeInfoFor === point && (
                              <div className="mt-1 relative font-normal text-left z-20">
                                <ThemePointInfoPopup
                                  point={point}
                                  description={schoolTheme.descriptions?.[point] || ''}
                                  aiNote={data.themeTagNotes?.[point] || data.themeTagNotes?.[tag]}
                                  onClose={() => setOpenThemeInfoFor(null)}
                                />
                              </div>
                            )}
                          </th>
                        );
                      })}
                    </tr>
                  </thead>
                  <tbody>
                    <tr className={`${isLight ? 'bg-white text-slate-700' : 'bg-slate-900/80 text-amber-100/90'} font-medium`}>
                      {(data.themeTags || []).map((tag) => {
                        const { point, rationale } = parseThemeTag(tag);
                        const explanation = data.themeTagNotes?.[point] || data.themeTagNotes?.[tag] || rationale || 'Applied in lesson activities';
                        return (
                          <td key={tag} className={`py-2 px-3 border-r ${isLight ? 'border-slate-200' : 'border-slate-800'} last:border-r-0 align-top text-xs leading-relaxed`}>
                            {explanation}
                          </td>
                        );
                      })}
                    </tr>
                  </tbody>
                </table>
              </div>
            ) : (
              <div className={`${isLight ? 'bg-white border-slate-200 text-slate-500' : 'bg-slate-900/90 border-slate-800 text-slate-400'} border p-3.5 rounded-xl text-xs font-medium`}>
                No {themeFieldLabel.toLowerCase()} points tagged.
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
