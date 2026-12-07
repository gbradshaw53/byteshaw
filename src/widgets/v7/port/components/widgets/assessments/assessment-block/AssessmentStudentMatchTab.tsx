/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Trash2, GripVertical, Info, Target } from 'lucide-react';
import { CurriculumBlock } from '../../../../types';
import { AssessmentState } from './useAssessmentState';
import { AssessmentCorrectCelebration } from './AssessmentCorrectCelebration';

interface AssessmentStudentMatchTabProps {
  block: CurriculumBlock;
  onStudentScoreChange: (points: number) => void;
  state: AssessmentState;
}

export function AssessmentStudentMatchTab({ block, onStudentScoreChange, state }: AssessmentStudentMatchTabProps) {
  const {
    assessmentMatchSelectedKeyword, setAssessmentMatchSelectedKeyword,
    assessmentMatchSelectedDefinition, setAssessmentMatchSelectedDefinition,
    assessmentMatchDragOverDefinition, setAssessmentMatchDragOverDefinition,
    assessmentMatchPairs, setAssessmentMatchPairs,
    assessmentMatchChecked, setAssessmentMatchChecked,
    assessmentMatchScore, setAssessmentMatchScore,
    assessmentCompletedSections, setAssessmentCompletedSections,
  } = state;
  const [celebrateTrigger, setCelebrateTrigger] = useState(0);
  if (!block.assessmentData) return null;

  // Pairs a term with a definition — shared by the click flow (select a
  // term, click a definition) and the drag flow (drag a term, drop it on a
  // definition) so the two never drift into subtly different behaviour.
  const createPair = (keyword: string, definition: string) => {
    setAssessmentMatchPairs(prev => ({ ...prev, [keyword]: definition }));
    setAssessmentMatchSelectedKeyword(null);
    setAssessmentMatchSelectedDefinition(null);
  };

  return (
    <>
      <AssessmentCorrectCelebration trigger={celebrateTrigger} />
              <div className="space-y-6">
                {(!block.assessmentData.matchQuestions || block.assessmentData.matchQuestions.length === 0) ? (
                  <div className="text-center py-8 text-slate-400 text-xs font-semibold">No keyword match challenges available.</div>
                ) : (
                  block.assessmentData.matchQuestions.map((q) => {
                    const isDone = assessmentMatchChecked;
                    const score = assessmentMatchScore;

                    return (
                      <div key={q.id} className="space-y-4">
                        <div className="p-4 bg-gradient-to-br from-fuchsia-50 to-indigo-50 dark:from-fuchsia-950/30 dark:to-indigo-950/30 border border-fuchsia-100 dark:border-fuchsia-900/50 rounded-2xl">
                          <p className="text-sm font-extrabold text-fuchsia-900 dark:text-fuchsia-200">{q.instruction}</p>
                          {score && (
                            <p className="text-sm font-black text-emerald-600 dark:text-emerald-400 mt-1">Score: {score.correct} / {score.total} Matched Correctly!</p>
                          )}
                        </div>

                        {!isDone && (
                          <div className="p-3.5 bg-indigo-50/80 dark:bg-indigo-950/40 border border-indigo-200/90 dark:border-indigo-800/60 rounded-2xl flex items-start gap-3 shadow-3xs">
                            <Info className="w-4 h-4 text-indigo-600 dark:text-indigo-400 shrink-0 mt-0.5" />
                            <p className="text-xs text-indigo-950 dark:text-indigo-200 leading-relaxed">
                              <strong>Drag</strong> a term straight onto its definition. On a touchscreen, <strong>tap a term</strong> to select it, then tap its definition.
                            </p>
                          </div>
                        )}

                        {/* Terms and definitions selection panels */}
                        {!isDone && (
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div className="p-4 rounded-2xl border border-dashed border-fuchsia-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-900/40 space-y-2.5">
                              <span className="text-[10px] font-black uppercase tracking-wider text-fuchsia-600 dark:text-fuchsia-400">Terms</span>
                              <div className="flex flex-wrap gap-2">
                                {q.pairs.map(p => {
                                  const isMatched = !!assessmentMatchPairs[p.keyword];
                                  const isSelected = assessmentMatchSelectedKeyword === p.keyword;

                                  return (
                                    // A plain div, not a <button> — native HTML5
                                    // drag-and-drop on form controls (button/input/
                                    // select) is notoriously unreliable across
                                    // browsers (the element's own default
                                    // mousedown/active-state handling can swallow
                                    // the browser's drag-gesture detection before
                                    // it ever fires onDragStart), which is why
                                    // this was reported as "can't drag and drop"
                                    // even after adding the handlers below. The
                                    // Categorise tab's own working drag source is
                                    // a div for the same reason — matched exactly.
                                    <div
                                      key={p.id}
                                      draggable={!isMatched}
                                      onDragStart={(e) => {
                                        if (isMatched) return;
                                        e.dataTransfer.setData('text/plain', p.keyword);
                                        e.dataTransfer.effectAllowed = 'move';
                                        setAssessmentMatchSelectedKeyword(p.keyword);
                                      }}
                                      onClick={() => { if (!isMatched) setAssessmentMatchSelectedKeyword(p.keyword); }}
                                      className={`inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border-2 text-xs font-bold transition-all ${isMatched ? 'cursor-default' : 'cursor-grab active:cursor-grabbing'} ${
                                        isMatched
                                          ? 'bg-slate-200 dark:bg-slate-800 border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-600 opacity-50'
                                          : isSelected
                                          ? 'bg-gradient-to-r from-fuchsia-600 to-indigo-600 border-fuchsia-700 text-white shadow-md scale-105'
                                          : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:border-fuchsia-400 hover:shadow-sm'
                                      }`}
                                    >
                                      {!isMatched && <GripVertical className="w-3 h-3 opacity-60 shrink-0" />}
                                      {p.keyword}
                                    </div>
                                  );
                                })}
                              </div>
                            </div>

                            <div className="space-y-1 col-span-1 flex-1">
                              <div className="p-4 rounded-2xl border border-dashed border-indigo-200 dark:border-slate-700 bg-slate-50/60 dark:bg-slate-900/40 space-y-2.5 h-full">
                                <span className="text-[10px] font-black uppercase tracking-wider text-indigo-600 dark:text-indigo-400">Definitions — drop a term here</span>
                                <div className="flex flex-col gap-1.5">
                                  {q.pairs.map(p => {
                                    const isMatched = Object.values(assessmentMatchPairs).includes(p.definition);
                                    const isSelected = assessmentMatchSelectedDefinition === p.definition;
                                    const isDragOver = assessmentMatchDragOverDefinition === p.definition;

                                    return (
                                      // A div, not a <button> — same reasoning as
                                      // the draggable term above: a disabled/
                                      // enabled form control's own default event
                                      // handling isn't a risk worth taking on a
                                      // drop target either, and this matches
                                      // Categorise's own proven zone-box pattern
                                      // (also a div) exactly.
                                      <div
                                        key={p.id}
                                        onDragOver={(e) => {
                                          if (isMatched) return;
                                          e.preventDefault();
                                          e.dataTransfer.dropEffect = 'move';
                                          if (assessmentMatchDragOverDefinition !== p.definition) setAssessmentMatchDragOverDefinition(p.definition);
                                        }}
                                        onDragLeave={() => {
                                          if (assessmentMatchDragOverDefinition === p.definition) setAssessmentMatchDragOverDefinition(null);
                                        }}
                                        onDrop={(e) => {
                                          e.preventDefault();
                                          setAssessmentMatchDragOverDefinition(null);
                                          if (isMatched) return;
                                          const keyword = e.dataTransfer.getData('text/plain') || assessmentMatchSelectedKeyword;
                                          if (keyword) createPair(keyword, p.definition);
                                        }}
                                        onClick={() => {
                                          if (!assessmentMatchSelectedKeyword || isMatched) return;
                                          createPair(assessmentMatchSelectedKeyword, p.definition);
                                        }}
                                        className={`text-left px-3.5 py-2.5 rounded-xl border-2 text-xs font-semibold transition-all flex items-start gap-2 ${isMatched ? 'cursor-default' : 'cursor-pointer'} ${
                                          isMatched
                                            ? 'bg-slate-200 dark:bg-slate-800 border-slate-200 dark:border-slate-800 text-slate-400 dark:text-slate-600 opacity-50'
                                            : isDragOver
                                            ? 'bg-emerald-50 dark:bg-emerald-950/40 border-emerald-500 ring-2 ring-emerald-300 dark:ring-emerald-800 scale-[1.02]'
                                            : isSelected
                                            ? 'bg-indigo-600 border-indigo-700 text-white shadow-md'
                                            : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:border-indigo-300'
                                        }`}
                                      >
                                        {!isMatched && <Target className="w-3.5 h-3.5 shrink-0 mt-0.5 opacity-50" />}
                                        <span>{p.definition}</span>
                                      </div>
                                    );
                                  })}
                                </div>
                              </div>
                            </div>
                          </div>
                        )}

                        {/* Created matches list */}
                        <div className="space-y-2">
                          <span className="text-[10px] font-black uppercase tracking-wider text-slate-400">Your Term Pairings</span>
                          {Object.keys(assessmentMatchPairs).length === 0 ? (
                            <div className="text-center py-6 border border-dashed border-slate-200 dark:border-slate-700 rounded-2xl text-slate-400 text-xs font-semibold">
                              Drag a term onto its description — or tap a term then tap its definition!
                            </div>
                          ) : (
                            <div className="space-y-2">
                              {Object.entries(assessmentMatchPairs).map(([term, def]) => {
                                const actualPair = q.pairs.find(p => p.keyword === term);
                                const isCorrect = actualPair && actualPair.definition === def;

                                let matchBorder = isDone
                                  ? (isCorrect ? 'border-emerald-400 bg-emerald-50/40 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-300' : 'border-rose-400 bg-rose-50/40 dark:bg-rose-950/20 text-rose-700 dark:text-rose-300')
                                  : 'border-indigo-200 bg-indigo-50/30 dark:bg-indigo-950/20 dark:border-indigo-800 text-indigo-950 dark:text-indigo-200';

                                return (
                                  <div key={term} className={`p-3 rounded-xl border-2 flex items-center justify-between text-xs font-bold ${matchBorder}`}>
                                    <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                                      <span className="text-white px-2.5 py-1 bg-gradient-to-r from-fuchsia-600 to-indigo-600 rounded-lg font-black">{term}</span>
                                      <span className="text-slate-500 dark:text-slate-400 font-medium">matches</span>
                                      <span className="text-slate-700 dark:text-slate-300 font-semibold">{def}</span>
                                    </div>
                                    {!isDone && (
                                      <button
                                        onClick={() => {
                                          setAssessmentMatchPairs(prev => {
                                            const updated = { ...prev };
                                            delete updated[term];
                                            return updated;
                                          });
                                        }}
                                        className="text-red-500 hover:bg-red-50 dark:hover:bg-red-950/40 p-1 rounded cursor-pointer"
                                      >
                                        <Trash2 className="w-3.5 h-3.5" />
                                      </button>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>

                        {/* Sorter Match actions */}
                        <div className="flex items-center gap-3 pt-2">
                          {!isDone ? (
                            <button
                              onClick={() => {
                                let correct = 0;
                                q.pairs.forEach(pair => {
                                  if (assessmentMatchPairs[pair.keyword] === pair.definition) {
                                    correct++;
                                  }
                                });
                                setAssessmentMatchScore({ correct, total: q.pairs.length });
                                setAssessmentMatchChecked(true);
                                onStudentScoreChange(correct * 8);
                                if (correct === q.pairs.length) setCelebrateTrigger(t => t + 1);

                                if (!assessmentCompletedSections.includes('match')) {
                                  setAssessmentCompletedSections(prev => [...prev, 'match']);
                                }
                              }}
                              disabled={Object.keys(assessmentMatchPairs).length < q.pairs.length}
                              className="px-5 py-2 bg-gradient-to-r from-fuchsia-600 to-indigo-600 hover:from-fuchsia-500 hover:to-indigo-500 disabled:opacity-50 text-white rounded-xl text-sm font-bold transition-all cursor-pointer flex items-center gap-1.5 shadow-sm"
                            >
                              <span>Verify Matchings</span>
                            </button>
                          ) : (
                            <button
                              onClick={() => {
                                setAssessmentMatchPairs({});
                                setAssessmentMatchChecked(false);
                                setAssessmentMatchScore(null);
                                setAssessmentMatchSelectedKeyword(null);
                                setAssessmentMatchSelectedDefinition(null);
                              }}
                              className="px-4 py-1.5 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 rounded-lg text-xs font-bold transition-all cursor-pointer flex items-center gap-1.5"
                            >
                              <span>Reset Matching Board</span>
                            </button>
                          )}
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
    </>
  );
}
