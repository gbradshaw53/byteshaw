/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Users } from 'lucide-react';
import { LessonPlannerData } from '../../../../types';
import RichTextRenderer from '../../../../utils/formatRenderer';
import { MarkdownTextarea } from './MarkdownTextarea';
import { LessonSectionSuggestButton } from './LessonSectionSuggestButton';
import { LinkedSowSummary } from './lessonPlanSowLink';

interface LessonPlannerAdaptiveSectionProps {
  data: LessonPlannerData;
  isTeacherMode: boolean;
  updateData: (fields: Partial<LessonPlannerData>) => void;
  sowContext: LinkedSowSummary | null;
  isLight?: boolean;
}

const ADAPTIVE_FIELDS = [
  { key: 'sendLowPriorAttainers', label: 'SEND / Low Prior Attainers' },
  { key: 'highPriorAttainers', label: 'High Prior Attainers' },
  { key: 'commonMisconceptions', label: 'Common Misconceptions' },
];

export function LessonPlannerAdaptiveSection({ data, isTeacherMode, updateData, sowContext, isLight = false }: LessonPlannerAdaptiveSectionProps) {
  return (
    <div className={`space-y-4 ${isLight ? 'bg-slate-50 border-slate-200 shadow-xs' : 'bg-slate-950/50 border-slate-800/80'} p-5 rounded-2xl border`}>
      <div className={`flex items-center justify-between gap-2 border-b ${isLight ? 'border-slate-200' : 'border-slate-800'} pb-3`}>
        <div className={`flex items-center gap-2 ${isLight ? 'text-purple-700' : 'text-purple-400'}`}>
          <Users className="w-4 h-4" />
          <h3 className={`text-sm font-extrabold uppercase tracking-wider ${isLight ? 'text-slate-900' : 'text-slate-200'}`}>4. Adaptive Teaching & Inclusivity</h3>
        </div>
        {isTeacherMode && (
          <LessonSectionSuggestButton
            fieldDefs={ADAPTIVE_FIELDS}
            lessonContext={{ ...data }}
            sowContext={sowContext}
            currentValues={{ sendLowPriorAttainers: data.sendLowPriorAttainers, highPriorAttainers: data.highPriorAttainers, commonMisconceptions: data.commonMisconceptions }}
            onApply={updateData}
          />
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="space-y-1.5">
          <label className={`text-[11px] font-extrabold ${isLight ? 'text-slate-600' : 'text-slate-400'} uppercase tracking-wider`}>SEND / Low Prior Attainers</label>
          <p className="text-[10px] text-slate-500">Scaffolds, word banks, visuals, physical manipulatives, or adult support.</p>
          {isTeacherMode ? (
            <MarkdownTextarea
              rows={3}
              isLight={isLight}
              value={data.sendLowPriorAttainers || ''}
              onChange={(v) => updateData({ sendLowPriorAttainers: v })}
              placeholder="Describe scaffolds and support..."
              className={`w-full ${isLight ? 'bg-white border-slate-300 text-slate-900' : 'bg-slate-900 border-slate-700 text-slate-200'} border focus:border-purple-500 rounded-b-xl p-3 text-xs focus:outline-none`}
            />
          ) : (
            <div className={`${isLight ? 'bg-white border-slate-200 text-slate-700 shadow-xs' : 'bg-slate-900/90 border-slate-800 text-slate-300'} border p-3 rounded-xl text-xs leading-relaxed min-h-[70px]`}>
              {data.sendLowPriorAttainers ? <RichTextRenderer content={data.sendLowPriorAttainers} compact /> : 'No scaffolds specified.'}
            </div>
          )}
        </div>

        <div className="space-y-1.5">
          <label className={`text-[11px] font-extrabold ${isLight ? 'text-slate-600' : 'text-slate-400'} uppercase tracking-wider`}>High Prior Attainers</label>
          <p className="text-[10px] text-slate-500">Deepening tasks, problem-solving, applying knowledge to abstract contexts.</p>
          {isTeacherMode ? (
            <MarkdownTextarea
              rows={3}
              isLight={isLight}
              value={data.highPriorAttainers || ''}
              onChange={(v) => updateData({ highPriorAttainers: v })}
              placeholder="Describe deepening & extension tasks..."
              className={`w-full ${isLight ? 'bg-white border-slate-300 text-slate-900' : 'bg-slate-900 border-slate-700 text-slate-200'} border focus:border-purple-500 rounded-b-xl p-3 text-xs focus:outline-none`}
            />
          ) : (
            <div className={`${isLight ? 'bg-white border-slate-200 text-slate-700 shadow-xs' : 'bg-slate-900/90 border-slate-800 text-slate-300'} border p-3 rounded-xl text-xs leading-relaxed min-h-[70px]`}>
              {data.highPriorAttainers ? <RichTextRenderer content={data.highPriorAttainers} compact /> : 'No extension tasks specified.'}
            </div>
          )}
        </div>
      </div>

      <div className="space-y-1.5 pt-1">
        <label className={`text-[11px] font-extrabold ${isLight ? 'text-rose-700' : 'text-rose-400'} uppercase tracking-wider`}>Common Misconceptions</label>
        <p className="text-[10px] text-slate-500">Anticipate errors students will make and plan explicitly how to address them.</p>
        {isTeacherMode ? (
          <MarkdownTextarea
            rows={3}
            isLight={isLight}
            value={data.commonMisconceptions || ''}
            onChange={(v) => updateData({ commonMisconceptions: v })}
            placeholder="Anticipate errors students will make and plan how to address them..."
            className={`w-full ${isLight ? 'bg-white border-slate-300 text-rose-900' : 'bg-slate-900 border-slate-700 text-rose-200/90'} border focus:border-rose-500 rounded-b-xl p-3 text-xs focus:outline-none`}
          />
        ) : (
          <div className={`${isLight ? 'bg-rose-50/70 border-rose-200 text-rose-900' : 'bg-rose-950/20 border-rose-500/30 text-rose-200/90'} border p-3.5 rounded-xl text-xs leading-relaxed font-medium`}>
            {data.commonMisconceptions ? <RichTextRenderer content={data.commonMisconceptions} compact /> : 'No misconceptions anticipated.'}
          </div>
        )}
      </div>
    </div>
  );
}
