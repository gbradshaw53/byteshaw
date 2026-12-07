/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Brain } from 'lucide-react';
import { LessonPlannerData } from '../../../../types';
import RichTextRenderer from '../../../../utils/formatRenderer';
import { MarkdownTextarea } from './MarkdownTextarea';
import { LessonSectionSuggestButton } from './LessonSectionSuggestButton';
import { LinkedSowSummary } from './lessonPlanSowLink';

interface LessonPlannerImpactSectionProps {
  data: LessonPlannerData;
  isTeacherMode: boolean;
  updateData: (fields: Partial<LessonPlannerData>) => void;
  sowContext: LinkedSowSummary | null;
  isLight?: boolean;
}

const IMPACT_FIELDS = [
  { key: 'formativeAssessmentNotes', label: 'Formative Assessment Notes' },
  { key: 'teacherEvaluation', label: 'Teacher Evaluation' },
];

export function LessonPlannerImpactSection({ data, isTeacherMode, updateData, sowContext, isLight = false }: LessonPlannerImpactSectionProps) {
  return (
    <div className={`space-y-4 ${isLight ? 'bg-slate-50 border-slate-200 shadow-xs' : 'bg-slate-950/50 border-slate-800/80'} p-5 rounded-2xl border`}>
      <div className={`flex items-center justify-between gap-2 border-b ${isLight ? 'border-slate-200' : 'border-slate-800'} pb-3`}>
        <div className={`flex items-center gap-2 ${isLight ? 'text-cyan-700' : 'text-cyan-400'}`}>
          <Brain className="w-4 h-4" />
          <h3 className={`text-sm font-extrabold uppercase tracking-wider ${isLight ? 'text-slate-900' : 'text-slate-200'}`}>5. Impact (Reflection)</h3>
        </div>
        {isTeacherMode && (
          <LessonSectionSuggestButton
            fieldDefs={IMPACT_FIELDS}
            lessonContext={{ ...data }}
            sowContext={sowContext}
            currentValues={{ formativeAssessmentNotes: data.formativeAssessmentNotes, teacherEvaluation: data.teacherEvaluation }}
            onApply={updateData}
            label="AI Suggest Prompts"
          />
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className={`text-[11px] font-extrabold ${isLight ? 'text-slate-600' : 'text-slate-400'} uppercase tracking-wider`}>Formative Assessment Notes</label>
          <p className="text-[10px] text-slate-500">Who grasped the concept? Who needs immediate intervention next lesson?</p>
          {isTeacherMode ? (
            <MarkdownTextarea
              rows={3}
              isLight={isLight}
              value={data.formativeAssessmentNotes || ''}
              onChange={(v) => updateData({ formativeAssessmentNotes: v })}
              placeholder="Record notes on student understanding and follow-ups..."
              className={`w-full ${isLight ? 'bg-white border-slate-300 text-slate-900' : 'bg-slate-900 border-slate-700 text-slate-200'} border focus:border-cyan-500 rounded-b-xl p-3 text-xs focus:outline-none`}
            />
          ) : (
            <div className={`${isLight ? 'bg-white border-slate-200 text-slate-700 shadow-xs' : 'bg-slate-900/90 border-slate-800 text-slate-300'} border p-3 rounded-xl text-xs leading-relaxed min-h-[70px]`}>
              {data.formativeAssessmentNotes ? <RichTextRenderer content={data.formativeAssessmentNotes} compact /> : 'No formative notes recorded.'}
            </div>
          )}
        </div>

        <div className="space-y-1.5">
          <label className={`text-[11px] font-extrabold ${isLight ? 'text-slate-600' : 'text-slate-400'} uppercase tracking-wider`}>Teacher Evaluation</label>
          <p className="text-[10px] text-slate-500">What worked well? What needs to be adjusted in the sequencing for tomorrow?</p>
          {isTeacherMode ? (
            <MarkdownTextarea
              rows={3}
              isLight={isLight}
              value={data.teacherEvaluation || ''}
              onChange={(v) => updateData({ teacherEvaluation: v })}
              placeholder="Record teacher self-reflection and lesson tweaks..."
              className={`w-full ${isLight ? 'bg-white border-slate-300 text-slate-900' : 'bg-slate-900 border-slate-700 text-slate-200'} border focus:border-cyan-500 rounded-b-xl p-3 text-xs focus:outline-none`}
            />
          ) : (
            <div className={`${isLight ? 'bg-white border-slate-200 text-slate-700 shadow-xs' : 'bg-slate-900/90 border-slate-800 text-slate-300'} border p-3 rounded-xl text-xs leading-relaxed min-h-[70px]`}>
              {data.teacherEvaluation ? <RichTextRenderer content={data.teacherEvaluation} compact /> : 'No teacher evaluation recorded.'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
