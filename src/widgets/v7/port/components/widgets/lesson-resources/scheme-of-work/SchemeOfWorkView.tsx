/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import {
  BookOpen, Download, Clock, ChevronDown, ChevronUp, Plus, ClipboardList, Pencil,
} from 'lucide-react';
import { CurriculumBlock } from '../../../../types';
import RichTextRenderer from '../../../../utils/formatRenderer';
import { UseSchemeOfWorkReturn } from './useSchemeOfWork';
import { ResourceLinkItem } from './ResourceLinkItem';
import { SchemeOfWorkUnitOverviewSection } from './SchemeOfWorkUnitOverviewSection';
import { LessonSkillsChips } from './LessonSkillsChips';
import { LessonSyllabusChips } from './LessonSyllabusChips';
import { LessonThemeChips } from './LessonThemeChips';
import { getSchoolTheme } from '../../../../utils/schoolThemeUtils';

interface SchemeOfWorkViewProps {
  block: CurriculumBlock;
  isTeacherMode: boolean;
  sow: UseSchemeOfWorkReturn;
  onToggleEdit?: () => void;
  hasLocalEdits?: boolean;
  isLocalOnly?: boolean;
}

export function SchemeOfWorkView({
  block,
  isTeacherMode,
  sow,
  onToggleEdit,
  hasLocalEdits,
  isLocalOnly,
}: SchemeOfWorkViewProps) {
  const schoolTheme = React.useMemo(() => getSchoolTheme(), []);
  const {
    currentActiveUnitId,
    sortedUnits,
    setActiveSowUnitId,
    expandedOverview,
    expandedLessonRows,
    toggleOverviewSection,
    toggleLessonRow,
    getLessonLinks,
    openExportModal,
    openLinkPicker,
    handleRemoveLessonLink,
    handleMoveLessonLink,
    openCreateLessonPlan,
  } = sow;

  if (!block.schemeOfWorkData) return null;

  return (
    <>
      {/* View Mode for Scheme of Work */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-slate-200/80 dark:border-slate-800 pb-4">
        <div className="flex items-center gap-3">
          <div className="p-3 rounded-2xl bg-fuchsia-100/80 dark:bg-fuchsia-950/60 text-fuchsia-700 dark:text-fuchsia-300 border border-fuchsia-200 dark:border-fuchsia-800/80">
            <BookOpen className="w-6 h-6" />
          </div>
          <div className="text-left">
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-2xl font-black text-slate-900 dark:text-slate-100 tracking-tight">{block.title}</h2>
              {isLocalOnly && hasLocalEdits && (
                <span
                  className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold bg-amber-100 dark:bg-amber-950/60 text-amber-800 dark:text-amber-300 border border-amber-200 dark:border-amber-800"
                  title="Edits are saved locally in this browser"
                >
                  Saved Locally
                </span>
              )}
            </div>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5 font-medium">{block.content}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {onToggleEdit && (
            <button
              type="button"
              onClick={onToggleEdit}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-fuchsia-600 hover:bg-fuchsia-700 text-white rounded-xl text-xs font-black transition-colors cursor-pointer shadow-sm"
              title="Edit Scheme of Work units, topics, lessons and resources"
            >
              <Pencil className="w-3.5 h-3.5" />
              <span>Edit Scheme of Work</span>
            </button>
          )}
          <button
            type="button"
            onClick={() => openExportModal('all')}
            className="inline-flex items-center gap-2 px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded-xl text-xs font-black transition-colors cursor-pointer shadow-sm"
            title="Open OneNote, Word & PDF Export Options"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Export Roadmap</span>
          </button>
        </div>
      </div>

      {/* Unit / Topic Selection Row */}
      <div className="flex items-center gap-2.5 border-b border-slate-200/80 dark:border-slate-800 pb-3.5">
        <span className="text-[10px] font-black uppercase text-slate-400 dark:text-slate-500 tracking-wider">Topic:</span>
        <div className="relative inline-block w-full sm:w-auto min-w-[240px] sm:min-w-[420px] max-w-2xl">
          <select
            value={currentActiveUnitId || ''}
            onChange={(e) => setActiveSowUnitId(e.target.value)}
            className="w-full appearance-none pr-9 pl-3 py-1.5 bg-white dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 text-slate-800 dark:text-slate-200 text-xs font-extrabold rounded-xl cursor-pointer focus:outline-none focus:ring-2 focus:ring-fuchsia-400 transition-all shadow-xs"
          >
            {sortedUnits.map((unit) => (
              <option key={unit.id} value={unit.id}>
                {unit.unitTitle} ({unit.duration})
              </option>
            ))}
          </select>
          <div className="absolute inset-y-0 right-0 flex items-center pr-2.5 pointer-events-none text-slate-400 dark:text-slate-500">
            <ChevronDown className="w-3.5 h-3.5" />
          </div>
        </div>
      </div>

      {/* Active Unit Section */}
      {(() => {
        const activeUnit = block.schemeOfWorkData.units?.find(u => u.id === currentActiveUnitId);
        if (!activeUnit) {
          return (
            <div className="text-center py-10 bg-slate-50 rounded-2xl border border-dashed border-slate-200 text-xs text-slate-400 font-semibold">
              Please select or add a curriculum unit to explore lessons.
            </div>
          );
        }

        return (
          <div className="space-y-6 animate-fade-in text-left">
            <SchemeOfWorkUnitOverviewSection
              activeUnit={activeUnit}
              expandedOverview={expandedOverview}
              toggleOverviewSection={toggleOverviewSection}
              isTeacherMode={isTeacherMode}
              onGenerateAiSuggestions={sow.handleGenerateAiSuggestions}
              aiLoading={sow.aiLoading}
            />

            {/* Lessons Header */}
            <div className="flex items-center justify-between border-b border-slate-200 dark:border-slate-800 pb-2">
              <h3 className="text-sm font-black text-slate-900 dark:text-slate-100 uppercase tracking-wide flex items-center gap-2">
                <Clock className="w-4 h-4 text-fuchsia-600 dark:text-fuchsia-400" />
                <span>Unit Roadmap &bull; {activeUnit.duration}</span>
              </h3>
              <span className="text-xs text-slate-500 dark:text-slate-400 font-bold font-mono">
                {activeUnit.lessons.length} Lesson Modules
              </span>
            </div>

            {activeUnit.lessons.length === 0 ? (
              <div className="text-center py-10 bg-slate-50/50 dark:bg-slate-900/50 border border-dashed border-slate-200 dark:border-slate-800 rounded-2xl text-xs text-slate-400 dark:text-slate-500">
                No lessons mapped out for this unit yet.
              </div>
            ) : (
              <div className="overflow-hidden border border-slate-200/90 dark:border-slate-800 rounded-2xl shadow-xs bg-white dark:bg-slate-900">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse table-fixed">
                    <thead>
                      <tr className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300">
                        <th className="p-3.5 text-[10px] font-black uppercase tracking-wider w-20">No.</th>
                        <th className="p-3.5 text-[10px] font-black uppercase tracking-wider min-w-[180px]">Lesson Topic</th>
                        <th className="p-3.5 text-[10px] font-black uppercase tracking-wider min-w-[200px]">Objectives</th>
                        <th className="p-3.5 text-[10px] font-black uppercase tracking-wider hidden lg:table-cell min-w-[200px]">Suggested Activities</th>
                        <th className="p-3.5 text-[10px] font-black uppercase tracking-wider hidden lg:table-cell min-w-[200px]">Differentiation & Support</th>
                        <th className="p-3.5 text-[10px] font-black uppercase tracking-wider hidden md:table-cell min-w-[150px]">Resources</th>
                        <th className="p-3.5 text-[10px] font-black uppercase tracking-wider min-w-[120px] max-w-[160px]">Assessment</th>
                        <th className="p-3.5 text-[10px] font-black uppercase tracking-wider w-10 text-center lg:hidden">More</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-xs text-slate-700 dark:text-slate-300">
                      {activeUnit.lessons.map((lesson) => {
                        const isExpanded = Boolean(expandedLessonRows[lesson.id]);
                        const hasActivities = Boolean(lesson.suggestedActivities?.trim());
                        const hasDiff = Boolean(lesson.differentiationAndSupport?.trim());

                        return (
                          <React.Fragment key={lesson.id}>
                            <tr className="hover:bg-slate-50/60 dark:hover:bg-slate-800/50 transition-colors">
                              <td className="p-3.5 font-bold font-mono align-top">
                                <span className="bg-fuchsia-100 dark:bg-fuchsia-950/80 text-fuchsia-800 dark:text-fuchsia-300 border border-fuchsia-200/60 dark:border-fuchsia-800/60 px-2.5 py-1 rounded-lg text-[10px] font-bold inline-block">
                                  L {lesson.lessonNumber}
                                </span>
                              </td>
                              <td className="p-3.5 align-top">
                                <div className="font-black text-slate-950 dark:text-slate-100 text-sm leading-snug break-words">{lesson.title}</div>
                              </td>

                              <td className="p-3.5 align-top leading-relaxed text-[11px] font-normal text-slate-700 dark:text-slate-300 break-words">
                                <RichTextRenderer content={lesson.objectives || ''} compact />
                                <LessonSkillsChips skills={lesson.skills} />
                                <LessonSyllabusChips refs={lesson.syllabusReferences} />
                                <LessonThemeChips
                                  themeTags={lesson.themeTags}
                                  themeTagNotes={lesson.themeTagNotes}
                                  schoolTheme={schoolTheme}
                                  themeName={schoolTheme.name || 'School Theme'}
                                />
                              </td>

                              <td className="p-3.5 align-top hidden lg:table-cell leading-relaxed text-[11px] font-normal text-slate-700 dark:text-slate-300 break-words">
                                {hasActivities ? (
                                  <RichTextRenderer content={lesson.suggestedActivities || ''} compact />
                                ) : (
                                  <span className="text-slate-400 dark:text-slate-500 italic text-[11px]">Standard lesson workflow</span>
                                )}
                              </td>

                              <td className="p-3.5 align-top hidden lg:table-cell leading-relaxed text-[11px] font-normal text-slate-700 dark:text-slate-300 break-words">
                                {hasDiff ? (
                                  <RichTextRenderer content={lesson.differentiationAndSupport || ''} compact />
                                ) : (
                                  <span className="text-slate-400 dark:text-slate-500 italic text-[11px]">General classroom support</span>
                                )}
                              </td>
                              <td className="p-3.5 align-top hidden md:table-cell text-[11px] text-slate-600 dark:text-slate-400 break-words">
                                {lesson.resources ? (
                                  <div className="italic text-slate-600 dark:text-slate-400 mb-1.5 text-[11px]">
                                    <RichTextRenderer content={lesson.resources} compact />
                                  </div>
                                ) : null}
                                {(() => {
                                  const itemLinks = getLessonLinks(lesson);
                                  return (
                                    <div className="flex flex-wrap items-center gap-1.5">
                                      {itemLinks.map((link, lIdx) => (
                                        <ResourceLinkItem
                                          key={link.id || lIdx}
                                          link={link}
                                          lIdx={lIdx}
                                          allBlocks={sow.allBlocks || []}
                                          isTeacherMode={isTeacherMode}
                                          currentActiveUnitId={currentActiveUnitId}
                                          lessonId={lesson.id}
                                          handleRemoveLessonLink={handleRemoveLessonLink}
                                          canMoveEarlier={lIdx > 0}
                                          canMoveLater={lIdx < itemLinks.length - 1}
                                          onMoveEarlier={() => handleMoveLessonLink(currentActiveUnitId!, lesson.id, link.id, 'earlier')}
                                          onMoveLater={() => handleMoveLessonLink(currentActiveUnitId!, lesson.id, link.id, 'later')}
                                          sowBlockId={block.id}
                                        />
                                      ))}

                                      {isTeacherMode && (
                                        <button
                                          type="button"
                                          onClick={(e) => openLinkPicker(currentActiveUnitId!, lesson.id, lesson.title, e.currentTarget)}
                                          className="inline-flex items-center gap-1 text-[10px] bg-slate-50/80 dark:bg-slate-800/60 hover:bg-indigo-50 dark:hover:bg-indigo-950/80 border border-slate-200 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-700 text-slate-600 dark:text-slate-300 hover:text-indigo-700 dark:hover:text-indigo-300 font-semibold px-2 py-1 rounded-md transition-all duration-200 shadow-3xs cursor-pointer hover:shadow-xs"
                                          title="Open modal to select a lesson widget organised by curriculum page and category"
                                        >
                                          <Plus className="w-3 h-3 text-slate-500 group-hover:text-indigo-600 dark:text-slate-400 dark:group-hover:text-indigo-400" />
                                          <span>Link Lesson Widget</span>
                                        </button>
                                      )}

                                      {isTeacherMode && (
                                        <button
                                          type="button"
                                          onClick={() => openCreateLessonPlan(currentActiveUnitId!, lesson.id, lesson.title)}
                                          className="inline-flex items-center gap-1 text-[10px] bg-slate-50/80 dark:bg-slate-800/60 hover:bg-fuchsia-50 dark:hover:bg-fuchsia-950/80 border border-slate-200 dark:border-slate-700 hover:border-fuchsia-300 dark:hover:border-fuchsia-700 text-slate-600 dark:text-slate-300 hover:text-fuchsia-700 dark:hover:text-fuchsia-300 font-semibold px-2 py-1 rounded-md transition-all duration-200 shadow-3xs cursor-pointer hover:shadow-xs"
                                          title="Create a new Lesson Plan widget, importing this lesson's topic, objectives and vocabulary"
                                        >
                                          <ClipboardList className="w-3 h-3 text-slate-500 group-hover:text-fuchsia-600 dark:text-slate-400 dark:group-hover:text-fuchsia-400" />
                                          <span>New Lesson Plan</span>
                                        </button>
                                      )}
                                    </div>
                                  );
                                })()}
                              </td>

                              <td className="p-3.5 align-top text-[11px] font-semibold text-indigo-700 dark:text-indigo-300 max-w-[160px] break-words whitespace-normal">
                                {lesson.assessment ? (
                                  <div className="mb-1.5">
                                    <RichTextRenderer content={lesson.assessment} compact className="break-words" />
                                  </div>
                                ) : null}
                                {(() => {
                                  const assessmentLinks = lesson.assessmentLinks || [];
                                  return (
                                    <div className="flex flex-wrap items-center gap-1.5">
                                      {assessmentLinks.map((link, lIdx) => (
                                        <ResourceLinkItem
                                          key={link.id || lIdx}
                                          link={link}
                                          lIdx={lIdx}
                                          allBlocks={sow.allBlocks || []}
                                          isTeacherMode={isTeacherMode}
                                          currentActiveUnitId={currentActiveUnitId}
                                          lessonId={lesson.id}
                                          handleRemoveLessonLink={(unitId, lessonId, l) => handleRemoveLessonLink(unitId, lessonId, l, 'assessmentLinks')}
                                          canMoveEarlier={lIdx > 0}
                                          canMoveLater={lIdx < assessmentLinks.length - 1}
                                          onMoveEarlier={() => handleMoveLessonLink(currentActiveUnitId!, lesson.id, link.id, 'earlier', 'assessmentLinks')}
                                          onMoveLater={() => handleMoveLessonLink(currentActiveUnitId!, lesson.id, link.id, 'later', 'assessmentLinks')}
                                          sowBlockId={block.id}
                                        />
                                      ))}
                                      {isTeacherMode && (
                                        <button
                                          type="button"
                                          onClick={(e) => openLinkPicker(currentActiveUnitId!, lesson.id, lesson.title, e.currentTarget, 'assessmentLinks')}
                                          className="inline-flex items-center gap-1 text-[10px] bg-slate-50/80 dark:bg-slate-800/60 hover:bg-indigo-50 dark:hover:bg-indigo-950/80 border border-slate-200 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-700 text-slate-600 dark:text-slate-300 hover:text-indigo-700 dark:hover:text-indigo-300 font-semibold px-2 py-1 rounded-md transition-all duration-200 shadow-3xs cursor-pointer hover:shadow-xs"
                                          title="Link an assessment widget (Quiz, Full Assessment, etc.) organised by curriculum page and category"
                                        >
                                          <Plus className="w-3 h-3 text-slate-500 group-hover:text-indigo-600 dark:text-slate-400 dark:group-hover:text-indigo-400" />
                                          <span>Link Assessment</span>
                                        </button>
                                      )}
                                    </div>
                                  );
                                })()}
                              </td>

                              <td className="p-3.5 align-top text-center lg:hidden">
                                <button
                                  type="button"
                                  onClick={() => toggleLessonRow(lesson.id)}
                                  className="p-1 text-slate-400 hover:text-indigo-600 rounded cursor-pointer"
                                  title="Toggle extra lesson details"
                                >
                                  {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                                </button>
                              </td>
                            </tr>

                            {/* Expandable details row for mobile/tablet screens */}
                            {isExpanded && (
                              <tr className="bg-slate-50/90 dark:bg-slate-800/90 border-b border-slate-200 dark:border-slate-700 lg:hidden">
                                <td colSpan={8} className="p-4 space-y-3">
                                  {hasActivities && (
                                    <div>
                                      <span className="text-[10px] font-black uppercase tracking-wider text-indigo-700 dark:text-indigo-400 block mb-1">Suggested Activities</span>
                                      <div className="text-[11px] text-slate-700 dark:text-slate-200 leading-relaxed bg-white dark:bg-slate-900 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700">
                                        <RichTextRenderer content={lesson.suggestedActivities || ''} compact />
                                      </div>
                                    </div>
                                  )}

                                  {hasDiff && (
                                    <div>
                                      <span className="text-[10px] font-black uppercase tracking-wider text-emerald-700 dark:text-emerald-400 block mb-1">Differentiation & Support</span>
                                      <div className="text-[11px] text-slate-700 dark:text-slate-200 leading-relaxed bg-white dark:bg-slate-900 p-2.5 rounded-xl border border-slate-200 dark:border-slate-700">
                                        <RichTextRenderer content={lesson.differentiationAndSupport || ''} compact />
                                      </div>
                                    </div>
                                  )}

                                  {lesson.themeTags && lesson.themeTags.length > 0 && (
                                    <div>
                                      <LessonThemeChips
                                        themeTags={lesson.themeTags}
                                        themeTagNotes={lesson.themeTagNotes}
                                        schoolTheme={schoolTheme}
                                        themeName={schoolTheme.name || 'School Theme'}
                                      />
                                    </div>
                                  )}

                                  <div className="md:hidden space-y-2">
                                    <span className="text-[10px] font-black uppercase tracking-wider text-slate-500 dark:text-slate-400 block">Resources & Widget Links</span>
                                    {lesson.resources && (
                                      <div className="text-[11px] text-slate-700 dark:text-slate-200 italic bg-white dark:bg-slate-900 p-2 rounded-lg border border-slate-200 dark:border-slate-700">
                                        <RichTextRenderer content={lesson.resources} compact />
                                      </div>
                                    )}
                                    {(() => {
                                      const itemLinks = getLessonLinks(lesson);
                                      return (
                                        <div className="flex flex-wrap items-center gap-1.5 pt-1">
                                          {itemLinks.map((link, lIdx) => (
                                            <ResourceLinkItem
                                              key={link.id || lIdx}
                                              link={link}
                                              lIdx={lIdx}
                                              allBlocks={sow.allBlocks || []}
                                              isTeacherMode={isTeacherMode}
                                              currentActiveUnitId={currentActiveUnitId}
                                              lessonId={lesson.id}
                                              handleRemoveLessonLink={handleRemoveLessonLink}
                                              canMoveEarlier={lIdx > 0}
                                              canMoveLater={lIdx < itemLinks.length - 1}
                                              onMoveEarlier={() => handleMoveLessonLink(currentActiveUnitId!, lesson.id, link.id, 'earlier')}
                                              onMoveLater={() => handleMoveLessonLink(currentActiveUnitId!, lesson.id, link.id, 'later')}
                                              sowBlockId={block.id}
                                            />
                                          ))}

                                          {isTeacherMode && (
                                            <button
                                              type="button"
                                              onClick={(e) => openLinkPicker(currentActiveUnitId!, lesson.id, lesson.title, e.currentTarget)}
                                              className="inline-flex items-center gap-1 text-[10px] bg-slate-50/80 dark:bg-slate-800/60 hover:bg-indigo-50 dark:hover:bg-indigo-950/80 border border-slate-200 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-700 text-slate-600 dark:text-slate-300 hover:text-indigo-700 dark:hover:text-indigo-300 font-semibold px-2 py-1 rounded-md transition-all duration-200 shadow-3xs cursor-pointer hover:shadow-xs"
                                              title="Open modal to select a lesson widget organised by curriculum page and category"
                                            >
                                              <Plus className="w-3 h-3 text-slate-500 dark:text-slate-400" />
                                              <span>Link Lesson Widget</span>
                                            </button>
                                          )}

                                          {isTeacherMode && (
                                            <button
                                              type="button"
                                              onClick={() => openCreateLessonPlan(currentActiveUnitId!, lesson.id, lesson.title)}
                                              className="inline-flex items-center gap-1 text-[10px] bg-slate-50/80 dark:bg-slate-800/60 hover:bg-fuchsia-50 dark:hover:bg-fuchsia-950/80 border border-slate-200 dark:border-slate-700 hover:border-fuchsia-300 dark:hover:border-fuchsia-700 text-slate-600 dark:text-slate-300 hover:text-fuchsia-700 dark:hover:text-fuchsia-300 font-semibold px-2 py-1 rounded-md transition-all duration-200 shadow-3xs cursor-pointer hover:shadow-xs"
                                              title="Create a new Lesson Plan widget, importing this lesson's topic, objectives and vocabulary"
                                            >
                                              <ClipboardList className="w-3 h-3 text-slate-500 dark:text-slate-400" />
                                              <span>New Lesson Plan</span>
                                            </button>
                                          )}
                                        </div>
                                      );
                                    })()}
                                  </div>
                                </td>
                              </tr>
                            )}
                          </React.Fragment>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        );
      })()}
    </>
  );
}
