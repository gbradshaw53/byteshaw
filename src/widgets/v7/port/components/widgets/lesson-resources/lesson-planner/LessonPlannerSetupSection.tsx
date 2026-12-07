/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { BookOpen } from 'lucide-react';
import { CurriculumBlock, LessonPlannerData } from '../../../../types';
import RichTextRenderer from '../../../../utils/formatRenderer';
import { MarkdownTextarea } from './MarkdownTextarea';
import { LessonSectionSuggestButton } from './LessonSectionSuggestButton';
import { LinkedSowSummary } from './lessonPlanSowLink';

interface LessonPlannerSetupSectionProps {
  block: CurriculumBlock;
  data: LessonPlannerData;
  isTeacherMode: boolean;
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void;
  updateData: (fields: Partial<LessonPlannerData>) => void;
  sowContext: LinkedSowSummary | null;
  isLight?: boolean;
}

const SETUP_FIELDS = [
  { key: 'priorLearning', label: 'Prior Learning' },
  { key: 'keyVocabulary', label: 'Key Vocabulary' },
];

export function LessonPlannerSetupSection({ block, data, isTeacherMode, onUpdateBlock, updateData, sowContext, isLight = false }: LessonPlannerSetupSectionProps) {
  return (
    <div className={`space-y-4 ${isLight ? 'bg-slate-50 border-slate-200 shadow-xs' : 'bg-slate-950/50 border-slate-800/80'} p-5 rounded-2xl border`}>
      <div className={`flex items-center justify-between gap-2 border-b ${isLight ? 'border-slate-200' : 'border-slate-800'} pb-3`}>
        <div className={`flex items-center gap-2 ${isLight ? 'text-amber-700' : 'text-amber-400'}`}>
          <BookOpen className="w-4 h-4" />
          <h3 className={`text-sm font-extrabold uppercase tracking-wider ${isLight ? 'text-slate-900' : 'text-slate-200'}`}>1. Context & Setup</h3>
        </div>
        {isTeacherMode && (
          <LessonSectionSuggestButton
            fieldDefs={SETUP_FIELDS}
            lessonContext={{ ...data }}
            sowContext={sowContext}
            currentValues={{ priorLearning: data.priorLearning, keyVocabulary: data.keyVocabulary }}
            onApply={updateData}
          />
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="space-y-1.5">
          <label className={`text-[11px] font-extrabold ${isLight ? 'text-amber-700' : 'text-amber-400'} uppercase tracking-wider`}>Widget Title</label>
          {isTeacherMode ? (
            <input
              type="text"
              value={block.title || ''}
              onChange={(e) => {
                const newTitle = e.target.value;
                onUpdateBlock({
                  ...block,
                  title: newTitle,
                  lessonPlannerData: { ...data, subjectTopic: newTitle || data.subjectTopic }
                });
              }}
              placeholder="e.g., Lesson Plan: Network Topologies"
              className={`w-full ${isLight ? 'bg-white border-slate-300 text-slate-900' : 'bg-slate-900 border-slate-700 text-slate-100'} border focus:border-amber-500 rounded-xl px-3.5 py-2 text-sm font-bold focus:outline-none`}
            />
          ) : (
            <div className={`${isLight ? 'bg-amber-50 border-amber-200 text-amber-900' : 'bg-slate-900/90 border-slate-800 text-amber-300'} border px-3.5 py-2 rounded-xl text-sm font-bold`}>
              {block.title || 'Lesson Planner'}
            </div>
          )}
        </div>

        <div className="space-y-1.5">
          <label className={`text-[11px] font-extrabold ${isLight ? 'text-slate-600' : 'text-slate-400'} uppercase tracking-wider`}>Subject / Topic</label>
          {isTeacherMode ? (
            <input
              type="text"
              value={data.subjectTopic || ''}
              onChange={(e) => {
                const newTopic = e.target.value;
                onUpdateBlock({
                  ...block,
                  title: newTopic || block.title,
                  lessonPlannerData: { ...data, subjectTopic: newTopic }
                });
              }}
              placeholder="e.g., Computer Science - Network Topologies"
              className={`w-full ${isLight ? 'bg-white border-slate-300 text-slate-900' : 'bg-slate-900 border-slate-700 text-slate-100'} border focus:border-amber-500 rounded-xl px-3.5 py-2 text-sm font-semibold focus:outline-none`}
            />
          ) : (
            <div className={`${isLight ? 'bg-amber-50 border-amber-200 text-amber-900' : 'bg-slate-900/90 border-slate-800 text-amber-300'} border px-3.5 py-2 rounded-xl text-sm font-bold`}>
              {data.subjectTopic || 'Not specified'}
            </div>
          )}
        </div>

        <div className="space-y-1.5">
          <label className={`text-[11px] font-extrabold ${isLight ? 'text-slate-600' : 'text-slate-400'} uppercase tracking-wider`}>Year Group / Class</label>
          {isTeacherMode ? (
            <input
              type="text"
              value={data.yearGroupClass || ''}
              onChange={(e) => updateData({ yearGroupClass: e.target.value })}
              placeholder="e.g., Year 9 / 9A"
              className={`w-full ${isLight ? 'bg-white border-slate-300 text-slate-900' : 'bg-slate-900 border-slate-700 text-slate-100'} border focus:border-amber-500 rounded-xl px-3.5 py-2 text-sm font-semibold focus:outline-none`}
            />
          ) : (
            <div className={`${isLight ? 'bg-white border-slate-200 text-slate-800' : 'bg-slate-900/90 border-slate-800 text-slate-200'} border px-3.5 py-2 rounded-xl text-sm font-bold`}>
              {data.yearGroupClass || 'Not specified'}
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
        <div className="space-y-1.5">
          <label className={`text-[11px] font-extrabold ${isLight ? 'text-slate-600' : 'text-slate-400'} uppercase tracking-wider`}>Prior Learning</label>
          <p className={`text-[10px] ${isLight ? 'text-slate-500' : 'text-slate-500'}`}>What do they already know? How does this lesson build on yesterday/last week?</p>
          {isTeacherMode ? (
            <MarkdownTextarea
              rows={3}
              isLight={isLight}
              value={data.priorLearning || ''}
              onChange={(v) => updateData({ priorLearning: v })}
              placeholder="Describe prior knowledge and connection to earlier lessons..."
              className={`w-full ${isLight ? 'bg-white border-slate-300 text-slate-900' : 'bg-slate-900 border-slate-700 text-slate-200'} border focus:border-amber-500 rounded-b-xl p-3 text-xs focus:outline-none`}
            />
          ) : (
            <div className={`${isLight ? 'bg-white border-slate-200 text-slate-700 shadow-xs' : 'bg-slate-900/90 border-slate-800 text-slate-300'} border p-3 rounded-xl text-xs leading-relaxed min-h-[70px]`}>
              {data.priorLearning ? <RichTextRenderer content={data.priorLearning} compact /> : 'No prior learning specified.'}
            </div>
          )}
        </div>

        <div className="space-y-1.5">
          <label className={`text-[11px] font-extrabold ${isLight ? 'text-slate-600' : 'text-slate-400'} uppercase tracking-wider`}>Key Vocabulary</label>
          <p className={`text-[10px] ${isLight ? 'text-slate-500' : 'text-slate-500'}`}>Crucial subject terminology to be explicitly taught and used.</p>
          {isTeacherMode ? (
            <MarkdownTextarea
              rows={3}
              isLight={isLight}
              value={data.keyVocabulary || ''}
              onChange={(v) => updateData({ keyVocabulary: v })}
              placeholder="e.g. Topology, Router, Switch, Bandwidth, Latency..."
              className={`w-full ${isLight ? 'bg-white border-slate-300 text-amber-900' : 'bg-slate-900 border-slate-700 text-amber-200/90'} border focus:border-amber-500 rounded-b-xl p-3 text-xs font-medium focus:outline-none`}
            />
          ) : (
            <div className={`${isLight ? 'bg-amber-50/50 border-amber-200 text-amber-900 shadow-xs' : 'bg-slate-900/90 border-slate-800 text-amber-300/90'} border p-3 rounded-xl text-xs leading-relaxed min-h-[70px] font-medium`}>
              {data.keyVocabulary ? <RichTextRenderer content={data.keyVocabulary} compact /> : 'No key vocabulary specified.'}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
