/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Split out of SchemeOfWorkEditor.tsx (which was over the project's
// 500-line convention) — one lesson card within a unit's "Lessons
// Roadmap" list, extracted verbatim.

import React from 'react';
import { Trash2, ArrowUp, ArrowDown, Sparkles, Loader2, Layers, Users, ClipboardList, Target } from 'lucide-react';
import { LessonLinksSection } from './LessonLinksSection';
import { SkillFieldWithSuggestions } from './SkillFieldWithSuggestions';
import { LessonSyllabusReferenceField } from './LessonSyllabusReferenceField';
import { SchoolThemeField } from '../../../shared/SchoolThemeField';
import { parseThemeTag } from '../../../../utils/schoolThemeUtils';

interface SchemeOfWorkLessonCardProps {
  unit: any;
  lesson: any;
  lessonIdx: number;
  blockId: string;
  allBlocks: any[];
  aiLoading: string | null;
  skillSuggestions: string[];
  schoolTheme: any;
  themeFieldLabel: string;
  handleUpdateSowLesson: (unitId: string, lessonId: string, fields: any) => void;
  handleMoveSowLesson: (unitId: string, lessonId: string, direction: 'up' | 'down') => void;
  handleDeleteSowLesson: (unitId: string, lessonId: string) => void;
  handleGenerateAiSuggestions: (unitId: string, lessonId?: string) => void;
  getLessonLinks: (lesson: any) => any[];
  openLinkPicker: (unitId: string, lessonId: string, lessonTitle: string, anchorEl: any, field: 'links' | 'assessmentLinks') => void;
  handleMoveLessonLink: (unitId: string, lessonId: string, linkId: string, direction: 'earlier' | 'later', field?: 'links' | 'assessmentLinks') => void;
  handleRemoveLessonLink: (unitId: string, lessonId: string, link: any, field: 'links' | 'assessmentLinks') => void;
  openCreateLessonPlan: (unitId: string, lessonId: string, lessonTitle: string) => void;
}

export function SchemeOfWorkLessonCard({
  unit, lesson, lessonIdx, blockId, allBlocks, aiLoading, skillSuggestions, schoolTheme, themeFieldLabel,
  handleUpdateSowLesson, handleMoveSowLesson, handleDeleteSowLesson, handleGenerateAiSuggestions,
  getLessonLinks, openLinkPicker, handleMoveLessonLink, handleRemoveLessonLink, openCreateLessonPlan,
}: SchemeOfWorkLessonCardProps) {
  return (
    <div className="bg-slate-50 border border-slate-200 rounded-2xl p-4 space-y-3 relative shadow-2xs">
      <div className="flex items-center justify-between border-b border-slate-200/80 pb-2.5">
        <div className="flex items-center gap-2">
          <span className="text-xs font-black bg-fuchsia-600 text-white px-2.5 py-1 rounded-lg font-mono">
            L {lesson.lessonNumber}
          </span>
          <span className="text-xs font-bold text-slate-800">{lesson.title || 'Untitled Lesson'}</span>
        </div>

        <div className="flex items-center gap-1">
          <button
            type="button"
            onClick={() => handleGenerateAiSuggestions(unit.id, lesson.id)}
            disabled={aiLoading === lesson.id}
            className="inline-flex items-center gap-1 px-2.5 py-1 bg-fuchsia-100 hover:bg-fuchsia-200 text-fuchsia-800 rounded-lg text-[11px] font-bold transition-all border border-fuchsia-200 cursor-pointer disabled:opacity-50"
            title="Suggest resources, key vocabulary, activities & differentiation"
          >
            {aiLoading === lesson.id ? (
              <Loader2 className="w-3 h-3 animate-spin" />
            ) : (
              <Sparkles className="w-3 h-3 text-fuchsia-600" />
            )}
            <span className="hidden sm:inline">AI Suggest Lesson Content</span>
          </button>
          <button
            type="button"
            onClick={() => handleMoveSowLesson(unit.id, lesson.id, 'up')}
            disabled={lessonIdx === 0}
            className={`p-1 rounded transition-colors ${lessonIdx === 0 ? 'text-slate-300 cursor-not-allowed' : 'text-slate-500 hover:text-fuchsia-600 hover:bg-fuchsia-100 cursor-pointer'}`}
            title="Move Lesson Up"
          >
            <ArrowUp className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => handleMoveSowLesson(unit.id, lesson.id, 'down')}
            disabled={lessonIdx === unit.lessons.length - 1}
            className={`p-1 rounded transition-colors ${lessonIdx === unit.lessons.length - 1 ? 'text-slate-300 cursor-not-allowed' : 'text-slate-500 hover:text-fuchsia-600 hover:bg-fuchsia-100 cursor-pointer'}`}
            title="Move Lesson Down"
          >
            <ArrowDown className="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            onClick={() => handleDeleteSowLesson(unit.id, lesson.id)}
            className="p-1 text-slate-400 hover:text-rose-600 hover:bg-rose-50 rounded transition-colors cursor-pointer"
            title="Delete Lesson"
          >
            <Trash2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Lesson No.</label>
          <input
            type="text"
            value={lesson.lessonNumber}
            onChange={(e) => handleUpdateSowLesson(unit.id, lesson.id, { lessonNumber: e.target.value })}
            className="w-full border border-slate-200 rounded-lg px-2.5 py-1 text-xs bg-white font-mono text-slate-900"
            placeholder="e.g. 1.1"
          />
        </div>
        <div className="sm:col-span-2">
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Lesson Title / Topic</label>
          <input
            type="text"
            value={lesson.title}
            onChange={(e) => handleUpdateSowLesson(unit.id, lesson.id, { title: e.target.value })}
            className="w-full border border-slate-200 rounded-lg px-2.5 py-1 text-xs bg-white font-bold text-slate-900"
            placeholder="e.g. Von Neumann Architecture"
          />
        </div>
      </div>

      <div>
        <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Learning Objectives (Markdown supported)</label>
        <textarea
          value={lesson.objectives}
          onChange={(e) => handleUpdateSowLesson(unit.id, lesson.id, { objectives: e.target.value })}
          rows={2}
          className="w-full border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs bg-white text-slate-800"
          placeholder="Objectives..."
        />
      </div>

      <SkillFieldWithSuggestions
        label="Skills (This Lesson)"
        icon={<Target className="w-3 h-3 text-fuchsia-500" />}
        value={lesson.skills || []}
        onChange={(skills) => handleUpdateSowLesson(unit.id, lesson.id, { skills })}
        librarySuggestions={skillSuggestions}
        aiTitle={lesson.title}
        aiContext={lesson.objectives || ''}
        placeholder="e.g. Debugging, Pair Programming…"
      />

      <SchoolThemeField
        label={`${themeFieldLabel} (This Lesson)`}
        icon={<Sparkles className="w-3 h-3 text-amber-500" />}
        value={lesson.themeTags || []}
        onChange={(themeTags) => handleUpdateSowLesson(unit.id, lesson.id, { themeTags })}
        notes={lesson.themeTagNotes}
        onNotesChange={(themeTagNotes) => handleUpdateSowLesson(unit.id, lesson.id, { themeTagNotes })}
        onApplyBatch={(themeTags, themeTagNotes) => handleUpdateSowLesson(unit.id, lesson.id, { themeTags, themeTagNotes })}
        schoolTheme={schoolTheme}
        aiTitle={`${lesson.title} (Topic: ${unit.unitTitle})`}
        aiContext={[
          `Unit / Topic Name: ${unit.unitTitle}`,
          unit.summaryOfTopic ? `Unit Topic Summary: ${unit.summaryOfTopic}` : '',
          unit.coreVocabulary ? `Key Vocabulary: ${unit.coreVocabulary}` : '',
          unit.themeTags && unit.themeTags.length > 0 ? `Whole Topic Themes: ${unit.themeTags.map((t: string) => { const { point } = parseThemeTag(t); const n = unit.themeTagNotes?.[point] || unit.themeTagNotes?.[t]; return n ? `${point} (${n})` : point; }).join(', ')}` : '',
          lesson.objectives ? `Lesson Objectives: ${lesson.objectives}` : '',
          lesson.suggestedActivities ? `Suggested Activities & Tasks: ${lesson.suggestedActivities}` : '',
          lesson.differentiationAndSupport ? `Differentiation & Support: ${lesson.differentiationAndSupport}` : '',
          lesson.assessment ? `Assessment / Plenary: ${lesson.assessment}` : '',
          lesson.skills && lesson.skills.length > 0 ? `Skills: ${lesson.skills.join(', ')}` : '',
        ].filter(Boolean).join('\n\n')}
      />

      <LessonSyllabusReferenceField
        value={lesson.syllabusReferences || []}
        onChange={(syllabusReferences) => handleUpdateSowLesson(unit.id, lesson.id, { syllabusReferences })}
        aiTitle={lesson.title}
        aiContext={lesson.objectives || ''}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
        <div>
          <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
            <Layers className="w-3 h-3 text-indigo-500" />
            Suggested Activities (Markdown supported)
          </label>
          <textarea
            value={lesson.suggestedActivities || ''}
            onChange={(e) => handleUpdateSowLesson(unit.id, lesson.id, { suggestedActivities: e.target.value })}
            rows={3}
            className="w-full border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs bg-white text-slate-800"
            placeholder="Starter, Main activity, Plenary... (Markdown supported)"
          />
        </div>

        <div>
          <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider flex items-center gap-1">
            <Users className="w-3 h-3 text-emerald-500" />
            Differentiation & Support (Markdown supported)
          </label>
          <textarea
            value={lesson.differentiationAndSupport || ''}
            onChange={(e) => handleUpdateSowLesson(unit.id, lesson.id, { differentiationAndSupport: e.target.value })}
            rows={3}
            className="w-full border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs bg-white text-slate-800"
            placeholder="Support scaffolding & extension challenges... (Markdown supported)"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Resources (Markdown supported)</label>
          <input
            type="text"
            value={lesson.resources}
            onChange={(e) => handleUpdateSowLesson(unit.id, lesson.id, { resources: e.target.value })}
            className="w-full border border-slate-200 rounded-lg px-2.5 py-1 text-xs bg-white text-slate-800"
            placeholder="e.g. BBC Bitesize, Worksheets"
          />
        </div>
        <div>
          <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider">Assessment / Exit Activity</label>
          <input
            type="text"
            value={lesson.assessment}
            onChange={(e) => handleUpdateSowLesson(unit.id, lesson.id, { assessment: e.target.value })}
            className="w-full border border-slate-200 rounded-lg px-2.5 py-1 text-xs bg-white text-slate-800"
            placeholder="e.g. Mini quiz, exit ticket"
          />
        </div>
      </div>

      <LessonLinksSection
        label="Resource Links & Widgets"
        links={getLessonLinks(lesson)}
        allBlocks={allBlocks}
        onAddLink={(anchorEl) => openLinkPicker(unit.id, lesson.id, lesson.title, anchorEl, 'links')}
        onMove={(linkId, direction) => handleMoveLessonLink(unit.id, lesson.id, linkId, direction, 'links')}
        onRemove={(link) => handleRemoveLessonLink(unit.id, lesson.id, link, 'links')}
        sowBlockId={blockId}
        extraHeaderButton={
          <button
            type="button"
            onClick={() => openCreateLessonPlan(unit.id, lesson.id, lesson.title)}
            className="inline-flex items-center gap-1 text-[10px] bg-slate-50 hover:bg-fuchsia-50 border border-slate-200 hover:border-fuchsia-300 hover:text-fuchsia-700 font-bold px-2 py-1 rounded-md shadow-2xs transition-colors cursor-pointer"
            title="Create a new Lesson Plan widget, importing this lesson's topic, objectives and vocabulary"
          >
            <ClipboardList className="w-3 h-3" />
            New Lesson Plan
          </button>
        }
      />

      <LessonLinksSection
        label="Assessment Links & Widgets"
        links={lesson.assessmentLinks || []}
        allBlocks={allBlocks}
        onAddLink={(anchorEl) => openLinkPicker(unit.id, lesson.id, lesson.title, anchorEl, 'assessmentLinks')}
        onMove={(linkId, direction) => handleMoveLessonLink(unit.id, lesson.id, linkId, direction, 'assessmentLinks')}
        onRemove={(link) => handleRemoveLessonLink(unit.id, lesson.id, link, 'assessmentLinks')}
        sowBlockId={blockId}
      />
    </div>
  );
}
