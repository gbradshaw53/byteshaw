/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { ArrowDown, Check, CheckCircle2, GripVertical, Info, Sparkles } from 'lucide-react';
import { CurriculumBlock } from '../../../../types';
import { AssessmentState } from './useAssessmentState';
import { ItemVisual, QuestionVisual, getZoneExplanation } from './assessmentHelpers';
import { AssessmentCorrectCelebration } from './AssessmentCorrectCelebration';

// A distinct accent colour per zone (cycling if there are more zones than
// colours) so the category boxes read as visually distinct areas rather
// than identical white boxes differing only by their text label — same
// cycling-palette convention as Group Generator's own GROUP_COLORS.
const ZONE_ACCENTS = [
  { text: 'text-indigo-700 dark:text-indigo-300', badgeBg: 'bg-indigo-50 dark:bg-indigo-950/80 border-indigo-100 dark:border-indigo-900', ring: 'ring-indigo-400 dark:ring-indigo-500', border: 'border-indigo-500' },
  { text: 'text-emerald-700 dark:text-emerald-300', badgeBg: 'bg-emerald-50 dark:bg-emerald-950/80 border-emerald-100 dark:border-emerald-900', ring: 'ring-emerald-400 dark:ring-emerald-500', border: 'border-emerald-500' },
  { text: 'text-amber-700 dark:text-amber-300', badgeBg: 'bg-amber-50 dark:bg-amber-950/80 border-amber-100 dark:border-amber-900', ring: 'ring-amber-400 dark:ring-amber-500', border: 'border-amber-500' },
  { text: 'text-rose-700 dark:text-rose-300', badgeBg: 'bg-rose-50 dark:bg-rose-950/80 border-rose-100 dark:border-rose-900', ring: 'ring-rose-400 dark:ring-rose-500', border: 'border-rose-500' },
];

interface AssessmentStudentDragDropTabProps {
  block: CurriculumBlock;
  onStudentScoreChange: (points: number) => void;
  state: AssessmentState;
  themeMode?: 'light' | 'dark' | 'sepia';
}

export function AssessmentStudentDragDropTab({ block, onStudentScoreChange, state, themeMode = 'light' }: AssessmentStudentDragDropTabProps) {
  const {
    assessmentDdAssignments, setAssessmentDdAssignments,
    assessmentDdChecked, setAssessmentDdChecked,
    assessmentDdScore, setAssessmentDdScore,
    assessmentDdSelectedItemId, setAssessmentDdSelectedItemId,
    assessmentDdDragOverZone, setAssessmentDdDragOverZone,
    assessmentCompletedSections, setAssessmentCompletedSections,
  } = state;
  const [celebrateTrigger, setCelebrateTrigger] = useState(0);
  if (!block.assessmentData) return null;
  return (
    <>
      <AssessmentCorrectCelebration trigger={celebrateTrigger} />
              <div className="space-y-6">
                {(!block.assessmentData.dragDropQuestions || block.assessmentData.dragDropQuestions.length === 0) ? (
                  <div className="text-center py-8 text-slate-400 text-xs font-semibold">No categorisation challenges available.</div>
                ) : (
                  block.assessmentData.dragDropQuestions.map((q) => {
                    const isDone = assessmentDdChecked;
                    const score = assessmentDdScore;
                    const unassigned = q.items.filter(it => !assessmentDdAssignments[it.id]);

                    return (
                      <div key={q.id} className="space-y-4">
                        {/* Instructional guidance card */}
                        <div className="p-3.5 bg-indigo-50/80 dark:bg-indigo-950/40 border border-indigo-200/90 dark:border-indigo-800/60 rounded-2xl flex items-start gap-3 shadow-3xs">
                          <Info className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                          <div className="text-xs text-indigo-950 dark:text-indigo-200 space-y-1">
                            <p className="font-extrabold flex items-center gap-1.5">
                              <span>💡 How to Categorise:</span>
                            </p>
                            <p className="opacity-90 leading-relaxed">
                              <strong>Drag</strong> any item straight into a category box below. On a touchscreen, <strong>tap an item</strong> to select it, then tap the category box you want to place it in.
                            </p>
                          </div>
                        </div>

                        <div className="p-4 bg-indigo-50/30 dark:bg-indigo-950/20 border border-indigo-100/60 dark:border-indigo-900/40 rounded-2xl space-y-3">
                          <p className="text-xs font-extrabold text-indigo-900 dark:text-indigo-300">{q.instruction}</p>
                          
                          {/* Question Diagram or Code Snippet */}
                          {(q.imageUrl || q.codeSnippet) && (
                            <QuestionVisual imageUrl={q.imageUrl} codeSnippet={q.codeSnippet} />
                          )}

                          {score && (
                            <p className="text-sm font-black text-emerald-600 dark:text-emerald-400 mt-1 flex items-center gap-1">
                              <CheckCircle2 className="w-4 h-4 text-emerald-500" />
                              <span>Categorisation Score: {score.correct} / {score.total} Correct!</span>
                            </p>
                          )}
                        </div>

                        {/* Unassigned Items Pool */}
                        {!isDone && unassigned.length > 0 && (
                          <div className="p-4 border border-dashed border-indigo-200 dark:border-slate-700 rounded-2xl bg-slate-50/60 dark:bg-slate-900/40 space-y-3">
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] uppercase font-black text-indigo-600 dark:text-indigo-400 tracking-wider flex items-center gap-1.5">
                                <span>📦 Available Pool ({unassigned.length} remaining)</span>
                              </span>
                              {assessmentDdSelectedItemId && (
                                <span className="text-[10px] font-black text-indigo-600 bg-indigo-100 dark:bg-indigo-950 dark:text-indigo-300 px-2 py-0.5 rounded-full animate-pulse">
                                  Item Selected - Tap a category box below to drop
                                </span>
                              )}
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                              {unassigned.map(item => {
                                const isSelected = assessmentDdSelectedItemId === item.id;

                                return (
                                  <div 
                                    key={item.id}
                                    draggable={!isDone}
                                    onDragStart={(e) => {
                                      e.dataTransfer.setData('text/plain', item.id);
                                      e.dataTransfer.effectAllowed = 'move';
                                      setAssessmentDdSelectedItemId(item.id);
                                    }}
                                    onClick={() => {
                                      if (!isDone) {
                                        setAssessmentDdSelectedItemId(prev => prev === item.id ? null : item.id);
                                      }
                                    }}
                                    className={`p-3 rounded-xl border-2 text-xs font-bold transition-all cursor-grab active:cursor-grabbing flex flex-col gap-2 ${
                                      isSelected
                                        ? 'bg-indigo-50/90 dark:bg-indigo-950/80 border-indigo-500 ring-2 ring-indigo-400 dark:ring-indigo-500 shadow-md scale-[1.01]'
                                        : 'bg-white dark:bg-slate-800 border-slate-200 dark:border-slate-700 hover:border-indigo-300 dark:hover:border-indigo-700 shadow-2xs hover:shadow-xs'
                                    }`}
                                  >
                                    <div className="flex items-center justify-between gap-2">
                                      <div className="flex items-center gap-2">
                                        <GripVertical className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                                        <span className="leading-snug text-slate-800 dark:text-slate-100">{item.text}</span>
                                      </div>
                                      {isSelected && (
                                        <span className="text-[9px] font-black text-indigo-700 dark:text-indigo-300 bg-indigo-100 dark:bg-indigo-900 px-1.5 py-0.5 rounded-md uppercase">
                                          Selected
                                        </span>
                                      )}
                                    </div>

                                    {/* Item visual (Image or unique code block SVG) */}
                                    <div className="my-1">
                                      <ItemVisual item={item} />
                                    </div>
                                  </div>
                                );
                              })}
                            </div>
                          </div>
                        )}

                        {/* Category Zones drop boxes */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {q.zones.map((zone, zIdx) => {
                            const zoneItems = q.items.filter(it => assessmentDdAssignments[it.id] === zone);
                            const isDragOver = assessmentDdDragOverZone === zone;
                            const isSelectedActive = Boolean(assessmentDdSelectedItemId);
                            const accent = ZONE_ACCENTS[zIdx % ZONE_ACCENTS.length];

                            return (
                              <div
                                key={zone}
                                onDragOver={(e) => {
                                  e.preventDefault();
                                  e.dataTransfer.dropEffect = 'move';
                                  if (assessmentDdDragOverZone !== zone) {
                                    setAssessmentDdDragOverZone(zone);
                                  }
                                }}
                                onDragLeave={() => {
                                  if (assessmentDdDragOverZone === zone) {
                                    setAssessmentDdDragOverZone(null);
                                  }
                                }}
                                onDrop={(e) => {
                                  e.preventDefault();
                                  setAssessmentDdDragOverZone(null);
                                  const droppedId = e.dataTransfer.getData('text/plain') || assessmentDdSelectedItemId;
                                  if (droppedId && !isDone) {
                                    setAssessmentDdAssignments(prev => ({ ...prev, [droppedId]: zone }));
                                    setAssessmentDdSelectedItemId(null);
                                  }
                                }}
                                onClick={() => {
                                  if (assessmentDdSelectedItemId && !isDone) {
                                    setAssessmentDdAssignments(prev => ({ ...prev, [assessmentDdSelectedItemId]: zone }));
                                    setAssessmentDdSelectedItemId(null);
                                  }
                                }}
                                className={`p-4 rounded-2xl border-2 transition-all min-h-[170px] flex flex-col justify-start ${
                                  isDragOver
                                    ? `bg-indigo-50/90 dark:bg-indigo-950/70 ${accent.border} ring-2 ${accent.ring} scale-[1.01]`
                                    : isSelectedActive && !isDone
                                      ? `bg-indigo-50/30 dark:bg-indigo-950/30 border-dashed ${accent.border} hover:border-indigo-600 cursor-pointer`
                                      : `${accent.border}/40 ${themeMode === 'dark' ? 'bg-slate-900/50' : 'bg-white shadow-3xs'}`
                                }`}
                              >
                                <div className="border-b border-gray-100 dark:border-slate-800 pb-2 mb-3 space-y-1.5">
                                  <div className="flex justify-between items-center">
                                    <span className={`text-xs font-black uppercase tracking-widest flex items-center gap-1.5 ${accent.text}`}>
                                      <span>📂</span>
                                      <span>{zone}</span>
                                    </span>
                                    <span className={`text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border ${accent.text} ${accent.badgeBg}`}>
                                      {zoneItems.length} sorted
                                    </span>
                                  </div>
                                  <p className="text-[11px] font-medium text-slate-500 dark:text-slate-400 leading-snug">
                                    💡 <span className="font-semibold">{getZoneExplanation(zone, q)}</span>
                                  </p>
                                </div>

                                <div className="flex-1 flex flex-col gap-2">
                                  {isSelectedActive && !isDone && (
                                    <div className="p-2.5 rounded-xl border border-dashed border-indigo-400 bg-indigo-50/60 dark:bg-indigo-950/50 text-indigo-700 dark:text-indigo-300 text-xs font-extrabold text-center flex items-center justify-center gap-1.5 animate-pulse">
                                      <ArrowDown className="w-3.5 h-3.5" />
                                      <span>Click to place selected item here</span>
                                    </div>
                                  )}

                                  {zoneItems.length === 0 ? (
                                    !isSelectedActive && (
                                      <div className="flex-1 flex flex-col items-center justify-center border border-dashed border-gray-200 dark:border-slate-800 rounded-xl py-6 text-slate-400 text-[11px] font-semibold text-center space-y-1">
                                        <span>🖐️ Drag items here</span>
                                        <span className="text-[10px] opacity-75">or tap an item above, then tap this box</span>
                                      </div>
                                    )
                                  ) : (
                                    zoneItems.map(item => {
                                      const isItemCorrect = item.correctZone === zone;
                                      let borderStyle = isDone 
                                        ? (isItemCorrect ? 'border-emerald-400 bg-emerald-50/20 text-emerald-800 dark:text-emerald-300' : 'border-rose-400 bg-rose-50/20 text-rose-800 dark:text-rose-300') 
                                        : 'border-indigo-100 dark:border-slate-700 bg-indigo-50/20 dark:bg-slate-800/60 text-slate-800 dark:text-slate-100';

                                      return (
                                        <div key={item.id} className={`p-2.5 rounded-xl border-2 text-xs font-bold space-y-1.5 ${borderStyle}`}>
                                          <div className="flex items-center justify-between gap-2">
                                            <span>{item.text}</span>
                                            {!isDone && (
                                              <button
                                                type="button"
                                                onClick={(e) => {
                                                  e.stopPropagation();
                                                  setAssessmentDdAssignments(prev => {
                                                    const updated = { ...prev };
                                                    delete updated[item.id];
                                                    return updated;
                                                  });
                                                }}
                                                className="text-[10px] font-black text-slate-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 px-1.5 py-0.5 rounded cursor-pointer transition-colors shrink-0"
                                              >
                                                Remove
                                              </button>
                                            )}
                                          </div>
                                          <ItemVisual item={item} />
                                        </div>
                                      );
                                    })
                                  )}
                                </div>
                              </div>
                            );
                          })}
                        </div>

                        {/* Sorter Submit and reset buttons */}
                        <div className="flex items-center gap-3 mt-2">
                          {!isDone ? (() => {
                            const placedCount = q.items.filter(it => assessmentDdAssignments[it.id]).length;
                            const allPlaced = placedCount >= q.items.length;
                            return (
                              <div className="flex items-center gap-3">
                                <button
                                  onClick={() => {
                                    let correct = 0;
                                    q.items.forEach(item => {
                                      if (assessmentDdAssignments[item.id] === item.correctZone) {
                                        correct++;
                                      }
                                    });
                                    setAssessmentDdScore({ correct, total: q.items.length });
                                    setAssessmentDdChecked(true);
                                    onStudentScoreChange(correct * 5);
                                    if (correct === q.items.length) setCelebrateTrigger(t => t + 1);

                                    if (!assessmentCompletedSections.includes('dragdrop')) {
                                      setAssessmentCompletedSections(prev => [...prev, 'dragdrop']);
                                    }
                                  }}
                                  disabled={!allPlaced}
                                  title={allPlaced ? 'Check your categorisation' : `Place all ${q.items.length} items into a category box first — ${q.items.length - placedCount} left`}
                                  className="px-4 py-2 bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 text-white rounded-xl text-xs font-extrabold transition-all cursor-pointer flex items-center gap-1.5 shadow-sm"
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  <span>Check Categorisation</span>
                                </button>
                                {/* Previously the button just silently disabled with
                                    nothing to explain why — a student who'd placed most
                                    but not all items had no way to tell "still missing
                                    some" apart from "this button is broken". */}
                                {!allPlaced && (
                                  <span className="text-[10px] font-bold text-amber-600 dark:text-amber-400">
                                    Place all items first — {placedCount} / {q.items.length} done
                                  </span>
                                )}
                              </div>
                            );
                          })() : (
                            <button
                              onClick={() => {
                                setAssessmentDdAssignments({});
                                setAssessmentDdChecked(false);
                                setAssessmentDdScore(null);
                              }}
                              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-xl text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
                            >
                              <span>Reset Categorise Game</span>
                            </button>
                          )}
                        </div>

                        {/* Post-Check Category Breakdown & Explanations */}
                        {isDone && (
                          <div className="p-4 bg-slate-50 dark:bg-slate-900/80 border border-slate-200 dark:border-slate-800 rounded-2xl space-y-3 animate-fadeIn mt-2">
                            <div className="flex items-center gap-2 text-xs font-black text-slate-800 dark:text-slate-100 uppercase tracking-wider">
                              <Sparkles className="w-4 h-4 text-indigo-500" />
                              <span>Category Explanations &amp; Classification Feedback</span>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 text-xs">
                              {q.zones.map(z => (
                                <div key={z} className="p-3 bg-white dark:bg-slate-800/90 rounded-xl border border-slate-200/80 dark:border-slate-700 space-y-2 shadow-2xs">
                                  <div className="flex items-center justify-between">
                                    <span className="font-black text-indigo-800 dark:text-indigo-300 uppercase tracking-wide text-[11px] flex items-center gap-1">
                                      <span>📂</span> {z}
                                    </span>
                                  </div>
                                  <p className="text-slate-600 dark:text-slate-300 font-medium leading-relaxed text-[11px]">
                                    {getZoneExplanation(z, q)}
                                  </p>
                                  <div className="pt-2 border-t border-slate-100 dark:border-slate-700/60 space-y-1">
                                    <span className="text-[10px] uppercase font-black text-slate-400 tracking-wider">Correct Items for {z}:</span>
                                    <ul className="space-y-1 text-slate-700 dark:text-slate-200 font-semibold text-[11px]">
                                      {q.items.filter(i => i.correctZone === z).map(i => (
                                        <li key={i.id} className="flex items-center gap-1.5 bg-indigo-50/50 dark:bg-indigo-950/40 px-2 py-1 rounded-lg border border-indigo-100/60 dark:border-indigo-900/40">
                                          <span className="text-emerald-500">✓</span>
                                          <span>{i.text}</span>
                                        </li>
                                      ))}
                                    </ul>
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    );
                  })
                )}
              </div>
    </>
  );
}
