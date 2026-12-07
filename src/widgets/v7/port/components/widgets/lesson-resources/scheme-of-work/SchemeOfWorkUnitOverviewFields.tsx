/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Split out of SchemeOfWorkEditor.tsx (which was over the project's
// 500-line convention) — the "Unit Pedagogy & Topic Overview" fields
// (Summary of Topic, Prior Knowledge, Core Vocabulary, Skills, School
// Theme, Syllabus References) for the active unit, extracted verbatim.

import React from 'react';
import { Sparkles, Brain, BookMarked, Lightbulb, Loader2, FileText, Target } from 'lucide-react';
import { SkillFieldWithSuggestions } from './SkillFieldWithSuggestions';
import { LessonSyllabusReferenceField } from './LessonSyllabusReferenceField';
import { SchoolThemeField } from '../../../shared/SchoolThemeField';

interface SchemeOfWorkUnitOverviewFieldsProps {
  unit: any;
  handleUpdateSowUnit: (unitId: string, fields: any) => void;
  aiLoading: string | null;
  handleGenerateAiSuggestions: (unitId: string, lessonId?: string) => void;
  skillSuggestions: string[];
  schoolTheme: any;
  themeFieldLabel: string;
}

export function SchemeOfWorkUnitOverviewFields({
  unit, handleUpdateSowUnit, aiLoading, handleGenerateAiSuggestions, skillSuggestions, schoolTheme, themeFieldLabel,
}: SchemeOfWorkUnitOverviewFieldsProps) {
  return (
    <div className="bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-700/80 rounded-2xl p-4 space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-2">
        <span className="text-xs font-black uppercase text-slate-700 dark:text-slate-200 tracking-wider flex items-center gap-1.5">
          <Brain className="w-4 h-4 text-fuchsia-600 dark:text-fuchsia-400" />
          Unit Pedagogy & Topic Overview
          <span className="text-[10px] font-normal text-slate-400 dark:text-slate-500 normal-case">(Supports Markdown)</span>
        </span>
        <button
          type="button"
          onClick={() => handleGenerateAiSuggestions(unit.id)}
          disabled={aiLoading === unit.id}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gradient-to-r from-fuchsia-600 to-indigo-600 hover:from-fuchsia-700 hover:to-indigo-700 text-white rounded-xl text-xs font-black transition-all shadow-xs cursor-pointer disabled:opacity-50"
        >
          {aiLoading === unit.id ? (
            <>
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
              <span>Generating AI...</span>
            </>
          ) : (
            <>
              <Sparkles className="w-3.5 h-3.5 text-amber-300" />
              <span>AI Suggest Topic Summary & Vocab</span>
            </>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
        <div>
          <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider flex items-center gap-1">
            <FileText className="w-3 h-3 text-indigo-500 dark:text-indigo-400" />
            Summary of Topic
          </label>
          <textarea
            value={unit.summaryOfTopic || ''}
            onChange={(e) => handleUpdateSowUnit(unit.id, { summaryOfTopic: e.target.value })}
            rows={4}
            className="w-full border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-600 font-sans leading-relaxed focus:ring-2 focus:ring-fuchsia-400 outline-none"
            placeholder="Brief overview of the unit topic... (Markdown supported)"
          />
        </div>

        <div>
          <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider flex items-center gap-1">
            <Lightbulb className="w-3 h-3 text-amber-500 dark:text-amber-400" />
            Prior Knowledge Required
          </label>
          <textarea
            value={unit.priorKnowledge || ''}
            onChange={(e) => handleUpdateSowUnit(unit.id, { priorKnowledge: e.target.value })}
            rows={4}
            className="w-full border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-600 font-sans leading-relaxed focus:ring-2 focus:ring-fuchsia-400 outline-none"
            placeholder="Key skills or concepts students should already know... (Markdown supported)"
          />
        </div>

        <div>
          <label className="block text-[10px] font-bold text-slate-500 dark:text-slate-400 mb-1 uppercase tracking-wider flex items-center gap-1">
            <BookMarked className="w-3 h-3 text-emerald-500 dark:text-emerald-400" />
            Core Vocabulary
          </label>
          <textarea
            value={unit.coreVocabulary || ''}
            onChange={(e) => handleUpdateSowUnit(unit.id, { coreVocabulary: e.target.value })}
            rows={4}
            className="w-full border border-slate-200 dark:border-slate-700 rounded-xl px-3 py-2 text-xs bg-white dark:bg-slate-900 text-slate-800 dark:text-slate-100 placeholder:text-slate-400 dark:placeholder:text-slate-600 font-sans leading-relaxed focus:ring-2 focus:ring-fuchsia-400 outline-none"
            placeholder="List key terms with definitions... e.g. * **Algorithm**: step-by-step procedure"
          />
        </div>
      </div>

      <SkillFieldWithSuggestions
        label="Skills Covered (Whole Unit)"
        icon={<Target className="w-3 h-3 text-fuchsia-500 dark:text-fuchsia-400" />}
        value={unit.skills || []}
        onChange={(skills) => handleUpdateSowUnit(unit.id, { skills })}
        librarySuggestions={skillSuggestions}
        aiTitle={unit.unitTitle}
        aiContext={unit.summaryOfTopic || ''}
        placeholder="e.g. Decomposition, Debugging…"
      />

      <SchoolThemeField
        label={`${themeFieldLabel} (Whole Unit)`}
        icon={<Sparkles className="w-3 h-3 text-amber-500 dark:text-amber-400" />}
        value={unit.themeTags || []}
        onChange={(themeTags) => handleUpdateSowUnit(unit.id, { themeTags })}
        notes={unit.themeTagNotes}
        onNotesChange={(themeTagNotes) => handleUpdateSowUnit(unit.id, { themeTagNotes })}
        onApplyBatch={(themeTags, themeTagNotes) => handleUpdateSowUnit(unit.id, { themeTags, themeTagNotes })}
        schoolTheme={schoolTheme}
        aiTitle={unit.unitTitle}
        aiContext={[
          unit.summaryOfTopic ? `Unit Topic Summary: ${unit.summaryOfTopic}` : '',
          unit.priorKnowledge ? `Prior Knowledge: ${unit.priorKnowledge}` : '',
          unit.coreVocabulary ? `Core Vocabulary: ${unit.coreVocabulary}` : '',
          unit.skills && unit.skills.length > 0 ? `Skills Covered: ${unit.skills.join(', ')}` : '',
          unit.lessons && unit.lessons.length > 0
            ? `Unit Lessons & Activities:\n${unit.lessons.map((l: any, i: number) => `${i + 1}. "${l.title}": Objectives: ${l.objectives || 'N/A'} | Activities: ${l.suggestedActivities || 'N/A'} | Differentiation & Support: ${l.differentiationAndSupport || 'N/A'} | Assessment: ${l.assessment || 'N/A'}`).join('\n')}`
            : ''
        ].filter(Boolean).join('\n\n')}
      />

      <LessonSyllabusReferenceField
        value={unit.syllabusReferences || []}
        onChange={(syllabusReferences) => handleUpdateSowUnit(unit.id, { syllabusReferences })}
        aiTitle={unit.unitTitle}
        aiContext={[
          unit.summaryOfTopic ? `Unit Summary: ${unit.summaryOfTopic}` : '',
          unit.coreVocabulary ? `Unit Vocabulary: ${unit.coreVocabulary}` : '',
        ].filter(Boolean).join('\n\n')}
      />
    </div>
  );
}
