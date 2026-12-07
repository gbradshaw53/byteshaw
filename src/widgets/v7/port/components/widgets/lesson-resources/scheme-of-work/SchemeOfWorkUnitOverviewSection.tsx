/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { Brain, FileText, Lightbulb, BookMarked, ChevronDown, ChevronUp, Target, ShieldCheck, Route, Users, TrendingUp, CalendarCheck, Lock, Sparkles, Loader2 } from 'lucide-react';
import { SchemeOfWorkUnit } from '../../../../types';
import RichTextRenderer from '../../../../utils/formatRenderer';
import lessonPlanningBanner from '../../../../assets/images/lesson_planning_banner_1785747588175.jpg';
import { getSchoolTheme, parseThemeTag } from '../../../../utils/schoolThemeUtils';
import { SyllabusReferenceInfoPopup } from './SyllabusReferenceInfoPopup';

interface SchemeOfWorkUnitOverviewSectionProps {
  activeUnit: SchemeOfWorkUnit;
  expandedOverview: Record<string, boolean>;
  toggleOverviewSection: (section: 'summary' | 'prior' | 'vocab') => void;
  /** Gates the Inspection & Review Evidence section below — it can name
   * which pupils/groups get extra support, so it's never shown to
   * students, only teachers viewing this same read-only screen. */
  isTeacherMode: boolean;
  onGenerateAiSuggestions?: (unitId: string) => void;
  aiLoading?: string | null;
}

/**
 * The topic cover banner + Summary/Prior Knowledge/Core Vocabulary/Skills/Theme
 * card grid at the top of the read-only Scheme of Work view — split out of
 * SchemeOfWorkView.tsx (which was sitting right at the project's 500-line
 * file convention) so the Skills card could be added without pushing that
 * file over the limit.
 */
export function SchemeOfWorkUnitOverviewSection({
  activeUnit,
  expandedOverview,
  toggleOverviewSection,
  isTeacherMode,
  onGenerateAiSuggestions,
  aiLoading,
}: SchemeOfWorkUnitOverviewSectionProps) {
  const [showInspectionEvidence, setShowInspectionEvidence] = useState(false);
  const [openSyllabusInfoFor, setOpenSyllabusInfoFor] = useState<string | null>(null);
  const schoolTheme = useMemo(() => getSchoolTheme(), []);
  const themeName = schoolTheme.name || 'School Theme';
  const summaryText = activeUnit.summaryOfTopic?.trim() || `**Overview of ${activeUnit.unitTitle}**\nThis unit provides students with a foundational understanding of key concepts, practical activities, and core theoretical principles for **${activeUnit.unitTitle}**.`;
  const priorText = activeUnit.priorKnowledge?.trim() || `* Basic digital literacy and computer usage.\n* Simple problem-solving and logical reasoning skills.\n* Familiarity with standard software tools.`;
  const vocabText = activeUnit.coreVocabulary?.trim() || `* **${activeUnit.unitTitle}**: Primary domain focus.\n* **Algorithm**: Step-by-step procedure to accomplish a task.\n* **Decomposition**: Breaking down complex problems into smaller parts.`;
  const hasSkills = Boolean(activeUnit.skills && activeUnit.skills.length > 0);
  const hasTheme = Boolean(activeUnit.themeTags && activeUnit.themeTags.length > 0);
  const hasSyllabus = Boolean(activeUnit.syllabusReferences && activeUnit.syllabusReferences.length > 0);
  const hasInspectionEvidence = Boolean(
    activeUnit.sequencingRationale?.trim() || activeUnit.namedGroupProvision?.trim() ||
    activeUnit.impactReview?.trim() || activeUnit.lastReviewedDate || activeUnit.reviewedBy?.trim()
  );

  return (
    <div className="bg-slate-50/80 dark:bg-slate-900/80 border border-slate-200/90 dark:border-slate-800 rounded-2xl overflow-hidden shadow-2xs space-y-3">
      {/* Cover Banner for Active Topic */}
      <div className="relative overflow-hidden bg-gradient-to-r from-fuchsia-950 via-purple-950 to-slate-900 p-4 sm:p-5 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-fuchsia-800/40 min-h-[110px]">
        <img
          src={lessonPlanningBanner}
          alt="Topic Cover Banner"
          referrerPolicy="no-referrer"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-30 mix-blend-overlay pointer-events-none"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-fuchsia-950/90 via-slate-900/80 to-slate-950/90 pointer-events-none" />

        <div className="relative z-10 space-y-1">
          <div className="flex items-center gap-2">
            <span className="p-1.5 bg-fuchsia-500/20 backdrop-blur-md rounded-lg text-fuchsia-300 border border-fuchsia-400/30">
              <Brain className="w-4 h-4" />
            </span>
            <span className="text-[10px] font-black uppercase tracking-widest text-fuchsia-200 bg-fuchsia-950/70 px-2.5 py-0.5 rounded-md border border-fuchsia-500/30">
              Lesson Planning Topic Cover
            </span>
          </div>
          <h3 className="text-lg sm:text-xl font-black text-white tracking-tight drop-shadow-xs">
            {activeUnit.unitTitle}
          </h3>
          <p className="text-xs text-fuchsia-100/90 font-medium">
            Duration: <span className="font-extrabold text-fuchsia-300">{activeUnit.duration}</span> • Comprehensive Pedagogy & Lesson Sequence
          </p>
        </div>

        <div className="relative z-10 shrink-0 bg-black/40 backdrop-blur-md border border-fuchsia-500/30 px-3 py-1.5 rounded-xl text-right self-start sm:self-auto">
          <span className="block text-[9px] font-black text-fuchsia-300 uppercase tracking-wider">Lessons in Unit</span>
          <span className="text-sm font-black text-white">{activeUnit.lessons?.length || 0} Lessons</span>
        </div>
      </div>

      <div className="p-4 pt-1 space-y-3">
        <div className="flex items-center justify-between border-b border-slate-200/80 dark:border-slate-800 pb-2">
          <span className="text-[11px] font-black text-slate-800 dark:text-slate-100 uppercase tracking-wider flex items-center gap-1.5">
            <Brain className="w-3.5 h-3.5 text-fuchsia-600 dark:text-fuchsia-400" />
            Unit Pedagogy & Topic Overview
          </span>
          <div className="flex items-center gap-2">
            {isTeacherMode && onGenerateAiSuggestions && (
              <button
                type="button"
                onClick={() => onGenerateAiSuggestions(activeUnit.id)}
                disabled={aiLoading === activeUnit.id}
                className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-gradient-to-r from-fuchsia-600 to-indigo-600 hover:from-fuchsia-700 hover:to-indigo-700 text-white rounded-lg text-[10px] font-black transition-all shadow-2xs cursor-pointer disabled:opacity-50"
                title="Generate AI summary, prior knowledge, and core vocabulary"
              >
                {aiLoading === activeUnit.id ? (
                  <>
                    <Loader2 className="w-3 h-3 animate-spin" />
                    <span>Generating...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3 h-3 text-amber-300" />
                    <span>AI Suggest Topic Summary & Vocab</span>
                  </>
                )}
              </button>
            )}
            <span className="text-[9px] font-extrabold text-fuchsia-700 dark:text-fuchsia-300 bg-fuchsia-100/80 dark:bg-fuchsia-950/80 px-2 py-0.5 rounded-md border border-fuchsia-200/60 dark:border-fuchsia-800/60">
              Topic Guide
            </span>
          </div>
        </div>

        <div className={`grid grid-cols-1 md:grid-cols-3 ${hasSkills ? 'lg:grid-cols-4' : ''} gap-3.5`}>
        {/* Summary Card */}
        <div className="bg-indigo-50/80 dark:bg-slate-900/90 border border-indigo-200/80 dark:border-indigo-800/80 rounded-xl p-3.5 shadow-2xs space-y-1.5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-indigo-200/80 dark:border-indigo-800/60 pb-1.5 mb-1.5">
              <span className="text-[11px] font-black text-indigo-900 dark:text-indigo-300 uppercase tracking-wider flex items-center gap-1.5">
                <FileText className="w-3.5 h-3.5 text-indigo-600 dark:text-indigo-400" />
                Summary of Topic
              </span>
              <button
                type="button"
                onClick={() => toggleOverviewSection('summary')}
                className="text-indigo-500 hover:text-indigo-800 dark:text-indigo-400 dark:hover:text-indigo-200 p-0.5 cursor-pointer"
              >
                {expandedOverview.summary ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>
            </div>
            {expandedOverview.summary && (
              <div className="text-[11px] text-slate-900 dark:text-slate-200 leading-relaxed font-sans font-medium">
                <RichTextRenderer content={summaryText} compact className="text-slate-900 dark:text-slate-200" />
              </div>
            )}
          </div>
        </div>

        {/* Prior Knowledge Card */}
        <div className="bg-amber-50/80 dark:bg-slate-900/90 border border-amber-200/80 dark:border-amber-800/80 rounded-xl p-3.5 shadow-2xs space-y-1.5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-amber-200/80 dark:border-amber-800/60 pb-1.5 mb-1.5">
              <span className="text-[11px] font-black text-amber-900 dark:text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                <Lightbulb className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                Prior Knowledge Required
              </span>
              <button
                type="button"
                onClick={() => toggleOverviewSection('prior')}
                className="text-amber-500 hover:text-amber-800 dark:text-amber-400 dark:hover:text-amber-200 p-0.5 cursor-pointer"
              >
                {expandedOverview.prior ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>
            </div>
            {expandedOverview.prior && (
              <div className="text-[11px] text-slate-900 dark:text-slate-200 leading-relaxed font-sans font-medium">
                <RichTextRenderer content={priorText} compact className="text-slate-900 dark:text-slate-200" />
              </div>
            )}
          </div>
        </div>

        {/* Core Vocabulary Card */}
        <div className="bg-emerald-50/80 dark:bg-slate-900/90 border border-emerald-200/80 dark:border-emerald-800/80 rounded-xl p-3.5 shadow-2xs space-y-1.5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between border-b border-emerald-200/80 dark:border-emerald-800/60 pb-1.5 mb-1.5">
              <span className="text-[11px] font-black text-emerald-900 dark:text-emerald-300 uppercase tracking-wider flex items-center gap-1.5">
                <BookMarked className="w-3.5 h-3.5 text-emerald-600 dark:text-emerald-400" />
                Core Vocabulary
              </span>
              <button
                type="button"
                onClick={() => toggleOverviewSection('vocab')}
                className="text-emerald-500 hover:text-emerald-800 dark:text-emerald-400 dark:hover:text-emerald-200 p-0.5 cursor-pointer"
              >
                {expandedOverview.vocab ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
              </button>
            </div>
            {expandedOverview.vocab && (
              <div className="text-[11px] text-slate-900 dark:text-slate-200 leading-relaxed font-sans font-medium">
                <RichTextRenderer content={vocabText} compact className="text-slate-900 dark:text-slate-200" />
              </div>
            )}
          </div>
        </div>

        {/* Skills Covered Card — only when the unit actually has any tagged */}
        {hasSkills && (
          <div className="bg-fuchsia-50/80 dark:bg-slate-900/90 border border-fuchsia-200/80 dark:border-fuchsia-800/80 rounded-xl p-3.5 shadow-2xs space-y-1.5 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-1.5 border-b border-fuchsia-200/80 dark:border-fuchsia-800/60 pb-1.5 mb-1.5">
                <span className="text-[11px] font-black text-fuchsia-900 dark:text-fuchsia-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Target className="w-3.5 h-3.5 text-fuchsia-600 dark:text-fuchsia-400" />
                  Skills Covered
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(activeUnit.skills || []).map((skill) => (
                  <span key={skill} className="inline-flex items-center px-2 py-0.5 rounded-md bg-fuchsia-100 dark:bg-fuchsia-950/70 text-fuchsia-800 dark:text-fuchsia-300 text-[10.5px] font-bold border border-fuchsia-200 dark:border-fuchsia-800">
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* School Theme Card — only when the unit has any tagged */}
        {hasTheme && (
          <div className="bg-amber-50/80 dark:bg-slate-900/90 border border-amber-200/80 dark:border-amber-800/80 rounded-xl p-3.5 shadow-2xs space-y-2 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-1.5 border-b border-amber-200/80 dark:border-amber-800/60 pb-1.5 mb-2">
                <span className="text-[11px] font-black text-amber-900 dark:text-amber-300 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400" />
                  {themeName}
                </span>
              </div>
              <div className="overflow-x-auto border border-amber-200/80 dark:border-amber-800/60 rounded-lg">
                <table className="w-full text-left text-[11px] border-collapse min-w-full">
                  <thead>
                    <tr className="bg-amber-100/90 dark:bg-amber-950/80 text-amber-950 dark:text-amber-200 border-b border-amber-200 dark:border-amber-800/60">
                      {(activeUnit.themeTags || []).map((tag) => {
                        const { point } = parseThemeTag(tag);
                        return (
                          <th key={tag} className="py-1.5 px-2.5 font-black border-r border-amber-200 dark:border-amber-800/60 last:border-r-0 whitespace-nowrap min-w-[130px]">
                            {point}
                          </th>
                        );
                      })}
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="bg-amber-50/40 dark:bg-slate-950/70 text-slate-800 dark:text-amber-100/90 font-medium">
                      {(activeUnit.themeTags || []).map((tag) => {
                        const { point, rationale } = parseThemeTag(tag);
                        const explanation = activeUnit.themeTagNotes?.[point] || activeUnit.themeTagNotes?.[tag] || rationale || 'Applied across unit curriculum';
                        return (
                          <td key={tag} className="py-2 px-2.5 border-r border-amber-200/60 dark:border-slate-800 last:border-r-0 align-top leading-snug">
                            {explanation}
                          </td>
                        );
                      })}
                    </tr>
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {/* Syllabus References Card — only when the unit has any tagged */}
        {hasSyllabus && (
          <div className="bg-sky-50/80 dark:bg-slate-900/90 border border-sky-200/80 dark:border-sky-800/80 rounded-xl p-3.5 shadow-2xs space-y-1.5 flex flex-col justify-between">
            <div>
              <div className="flex items-center gap-1.5 border-b border-sky-200/80 dark:border-sky-800/60 pb-1.5 mb-1.5">
                <span className="text-[11px] font-black text-sky-900 dark:text-sky-300 uppercase tracking-wider flex items-center gap-1.5">
                  <BookMarked className="w-3.5 h-3.5 text-sky-600 dark:text-sky-400" />
                  Syllabus Mapping
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {(activeUnit.syllabusReferences || []).map((ref) => (
                  <span key={ref.id} className="relative inline-flex items-center">
                    <button
                      type="button"
                      onClick={() => setOpenSyllabusInfoFor(openSyllabusInfoFor === ref.id ? null : ref.id)}
                      className="inline-flex items-center px-2 py-0.5 rounded-md bg-sky-100 dark:bg-sky-950/70 text-sky-800 dark:text-sky-300 text-[10.5px] font-bold border border-sky-200 dark:border-sky-800 underline decoration-dotted decoration-sky-400 hover:bg-sky-200 dark:hover:bg-sky-900 cursor-pointer"
                      title="View what this reference covers"
                    >
                      <span className="text-[9px] font-black mr-1 opacity-70">{ref.examBoard}</span>
                      {ref.code ? `${ref.code} ` : ''}{ref.label}
                    </button>
                    {openSyllabusInfoFor === ref.id && (
                      <SyllabusReferenceInfoPopup reference={ref} onClose={() => setOpenSyllabusInfoFor(null)} />
                    )}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
        </div>

        {isTeacherMode && hasInspectionEvidence && (
          <div className="border border-slate-200 dark:border-slate-700 rounded-xl overflow-hidden">
            <button
              type="button"
              onClick={() => setShowInspectionEvidence((v) => !v)}
              className="w-full flex items-center justify-between px-3.5 py-2.5 bg-slate-100/80 dark:bg-slate-800/60 cursor-pointer"
            >
              <span className="text-[11px] font-black text-slate-700 dark:text-slate-200 uppercase tracking-wider flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-fuchsia-600 dark:text-fuchsia-400" />
                Inspection & Review Evidence
                <span className="text-[9px] font-normal text-slate-400 dark:text-slate-500 normal-case">(teacher-only)</span>
              </span>
              {showInspectionEvidence ? <ChevronUp className="w-3.5 h-3.5 text-slate-400" /> : <ChevronDown className="w-3.5 h-3.5 text-slate-400" />}
            </button>
            {showInspectionEvidence && (
              <div className="p-3.5 space-y-3 bg-white dark:bg-slate-900">
                {activeUnit.sequencingRationale?.trim() && (
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider text-indigo-700 dark:text-indigo-400 flex items-center gap-1 mb-1">
                      <Route className="w-3 h-3" /> Sequencing Rationale
                    </span>
                    <div className="text-[11px] text-slate-800 dark:text-slate-200 leading-relaxed">
                      <RichTextRenderer content={activeUnit.sequencingRationale} compact className="text-slate-800 dark:text-slate-200" />
                    </div>
                  </div>
                )}
                {activeUnit.namedGroupProvision?.trim() && (
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider text-amber-700 dark:text-amber-400 flex items-center gap-1 mb-1">
                      <Users className="w-3 h-3" /> Named-Group Provision <Lock className="w-2.5 h-2.5" />
                    </span>
                    <div className="text-[11px] text-slate-800 dark:text-slate-200 leading-relaxed">
                      <RichTextRenderer content={activeUnit.namedGroupProvision} compact className="text-slate-800 dark:text-slate-200" />
                    </div>
                  </div>
                )}
                {activeUnit.impactReview?.trim() && (
                  <div>
                    <span className="text-[10px] font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-400 flex items-center gap-1 mb-1">
                      <TrendingUp className="w-3 h-3" /> Impact / Review Reflection
                    </span>
                    <div className="text-[11px] text-slate-800 dark:text-slate-200 leading-relaxed">
                      <RichTextRenderer content={activeUnit.impactReview} compact className="text-slate-800 dark:text-slate-200" />
                    </div>
                  </div>
                )}
                {(activeUnit.lastReviewedDate || activeUnit.reviewedBy?.trim()) && (
                  <div className="flex items-center gap-1.5 text-[10.5px] font-bold text-slate-500 dark:text-slate-400 pt-1 border-t border-slate-100 dark:border-slate-800">
                    <CalendarCheck className="w-3 h-3" />
                    <span>
                      Last reviewed {activeUnit.lastReviewedDate || '—'}
                      {activeUnit.reviewedBy?.trim() ? ` by ${activeUnit.reviewedBy}` : ''}
                    </span>
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
