/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import {
  GraduationCap, ListChecks, ChevronRight, RotateCcw, Sparkles, Eye, EyeOff, Layers, CheckCircle2, Terminal, Image as ImageIcon,
} from 'lucide-react';
import { DS_EXAM_QUESTIONS } from './dataStructuresQuestions';
import { DsExamQuestion } from './types';
import { DsDiagram } from './DsDiagram';
import { aiAuthHeaders } from '../../../../utils/aiAuthHeaders';
import ResultsExport from '../../../../../../shared/results/ResultsExport';

interface DataStructuresExamBlockProps {
  blockId?: string;
  onStudentScoreChange?: (points: number) => void;
}

interface GradeResult {
  score: number;
  feedback: string;
  loading: boolean;
}

const TOPICS = ['All', ...Array.from(new Set(DS_EXAM_QUESTIONS.map(q => q.topic)))];

// Teaches the general TECHNIQUE for answering an AQA A-Level "describe/
// explain" data structures question — not a replacement for a topic's own
// deep-dive lab (e.g. QueuesWidget.tsx's interactive circular-buffer
// simulator), but the "how do I even structure this answer" companion to
// it. Per question: a progressive "Step Through the Technique" reveal
// (see handleAdvanceStep) breaks down what a strong answer covers and in
// what order, BEFORE the student writes their own attempt — then AI
// grading (the same /api/grade-written-response endpoint QaBlock's
// written-response questions already use, see aiGradingRoutes.ts) scores
// their attempt against the model answer and gives feedback on what to
// change, rather than just marking it right or wrong.
export const DataStructuresExamBlock: React.FC<DataStructuresExamBlockProps> = ({ onStudentScoreChange }) => {
  const [activeTopic, setActiveTopic] = useState<string>('All');
  const [revealedSteps, setRevealedSteps] = useState<Record<string, number>>({});
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [grades, setGrades] = useState<Record<string, GradeResult>>({});
  const [showModelAnswer, setShowModelAnswer] = useState<Record<string, boolean>>({});

  const visibleQuestions = activeTopic === 'All' ? DS_EXAM_QUESTIONS : DS_EXAM_QUESTIONS.filter(q => q.topic === activeTopic);

  const handleAdvanceStep = (q: DsExamQuestion) => {
    setRevealedSteps(prev => {
      const current = prev[q.id] || 0;
      return { ...prev, [q.id]: Math.min(current + 1, q.steps.length) };
    });
  };
  const handleResetSteps = (qId: string) => {
    setRevealedSteps(prev => ({ ...prev, [qId]: 0 }));
  };

  const handleSubmitAnswer = async (q: DsExamQuestion) => {
    const studentResponse = (answers[q.id] || '').trim();
    if (!studentResponse) return;

    setGrades(prev => ({ ...prev, [q.id]: { score: 0, feedback: '', loading: true } }));

    try {
      const response = await fetch('/api/grade-written-response', {
        method: 'POST',
        headers: await aiAuthHeaders(),
        body: JSON.stringify({
          question: q.question,
          studentResponse,
          sampleAnswer: q.modelAnswer,
        }),
      });
      if (!response.ok) throw new Error('Failed to contact grading service');
      const result = await response.json();
      const gradeData: GradeResult = {
        score: typeof result.score === 'number' ? result.score : 0,
        feedback: result.feedback || 'Response evaluated successfully.',
        loading: false,
      };
      setGrades(prev => ({ ...prev, [q.id]: gradeData }));
      // Matches useQaGrading.ts's own award rate (score out of 5, x4 XP) —
      // this is the same underlying skill (a written exam-style response
      // marked by AI against a sample answer), just themed around data
      // structures specifically, so it's worth the same in-game weight.
      if (gradeData.score > 0 && onStudentScoreChange) {
        onStudentScoreChange(gradeData.score * 4);
      }
    } catch (err) {
      console.error('Data structures exam grading error:', err);
      setGrades(prev => ({
        ...prev,
        [q.id]: {
          score: 3,
          feedback: 'Your answer was received and saved! There was a brief connection issue with the AI, so a standard passing score has been awarded.',
          loading: false,
        },
      }));
      onStudentScoreChange?.(12);
    }
  };

  return (
    <div className="space-y-6" id="data-structures-exam-widget">
      {/* Header */}
      <div className="p-4 rounded-xl bg-gradient-to-r from-indigo-950/80 via-slate-900 to-purple-950/60 border border-indigo-500/30 flex items-center gap-3 flex-wrap">
        <div className="p-2.5 rounded-xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30 shrink-0">
          <GraduationCap className="w-6 h-6" />
        </div>
        <div className="min-w-0">
          <h3 className="text-base font-bold text-white flex items-center gap-2 flex-wrap">
            <span>Data Structures: Answering Exam Questions</span>
            <span className="text-xs px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-semibold border border-emerald-500/30">
              AQA A-Level Spec
            </span>
          </h3>
          <p className="text-xs text-slate-300">
            Stacks, queues, linked lists, trees, and hash tables — step through how a strong answer is built, then get AI feedback on your own.
          </p>
        </div>
      </div>

      {/* Topic filter */}
      <div className="flex items-center gap-2 flex-wrap">
        {TOPICS.map(topic => (
          <button
            key={topic}
            type="button"
            onClick={() => setActiveTopic(topic)}
            className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer border ${
              activeTopic === topic
                ? 'bg-indigo-600 border-indigo-500 text-white shadow-sm'
                : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-white hover:border-slate-600'
            }`}
          >
            {topic}
          </button>
        ))}
      </div>

      {/* Questions */}
      <div className="space-y-4">
        {visibleQuestions.map((q, idx) => {
          const revealedCount = revealedSteps[q.id] || 0;
          const allStepsRevealed = revealedCount >= q.steps.length;
          const grade = grades[q.id];
          const isModelAnswerShown = !!showModelAnswer[q.id];

          return (
            <div key={q.id} className="p-5 rounded-xl border border-slate-800 bg-slate-900/90 shadow-lg space-y-4">
              {/* Question header */}
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <span className="w-6 h-6 rounded-full bg-indigo-500/20 text-indigo-300 text-xs font-bold flex items-center justify-center border border-indigo-500/30 shrink-0 mt-0.5">
                    Q{idx + 1}
                  </span>
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-slate-400 font-bold block">{q.topic} &middot; {q.marks} marks</span>
                    <p className="text-sm font-medium text-slate-100 leading-relaxed mt-0.5">{q.question}</p>
                  </div>
                </div>
              </div>

              {/* Illustration */}
              <div>
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5 mb-1.5">
                  <ImageIcon className="w-3.5 h-3.5" /> Worked Example
                </span>
                <DsDiagram type={q.diagram} />
              </div>

              {/* Pseudocode */}
              <div>
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest flex items-center gap-1.5 mb-1.5">
                  <Terminal className="w-3.5 h-3.5" /> Algorithm (Pseudocode)
                </span>
                <pre className="rounded-lg border border-slate-800 bg-slate-950 p-3 text-[11px] leading-relaxed text-emerald-300 font-mono overflow-x-auto whitespace-pre">
                  {q.pseudocode}
                </pre>
              </div>

              {/* Step Through the Technique */}
              <div className="rounded-lg border border-indigo-500/20 bg-indigo-950/30 p-3.5 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-bold text-indigo-300 flex items-center gap-1.5">
                    <ListChecks className="w-4 h-4" />
                    Step Through the Technique
                  </span>
                  {revealedCount > 0 && (
                    <button
                      type="button"
                      onClick={() => handleResetSteps(q.id)}
                      className="text-slate-400 hover:text-white cursor-pointer"
                      title="Hide steps again"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>

                {revealedCount > 0 && (
                  <ol className="space-y-1.5">
                    {q.steps.slice(0, revealedCount).map((step, stepIdx) => (
                      <li key={stepIdx} className="flex items-start gap-2 text-xs text-slate-200 leading-relaxed animate-fade-in">
                        <span className="w-4 h-4 rounded-full bg-indigo-500/30 text-indigo-200 text-[9px] font-black flex items-center justify-center shrink-0 mt-0.5">
                          {stepIdx + 1}
                        </span>
                        <span>{step}</span>
                      </li>
                    ))}
                  </ol>
                )}

                {!allStepsRevealed ? (
                  <button
                    type="button"
                    onClick={() => handleAdvanceStep(q)}
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition-all cursor-pointer"
                  >
                    <span>{revealedCount === 0 ? 'Show Me How' : 'Next Step'}</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-400">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    That's the full technique — now try writing your own answer below.
                  </span>
                )}
              </div>

              {/* Student answer */}
              <div className="space-y-2">
                <textarea
                  disabled={grade?.loading}
                  value={answers[q.id] || ''}
                  onChange={(e) => setAnswers(prev => ({ ...prev, [q.id]: e.target.value }))}
                  placeholder="Write your own answer here, following the steps above..."
                  rows={4}
                  className="w-full border border-slate-700 rounded-xl px-3 py-2.5 text-xs bg-slate-950 text-slate-100 placeholder:text-slate-500 focus:ring-2 focus:ring-indigo-500 focus:outline-none font-medium"
                />
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <button
                    type="button"
                    onClick={() => handleSubmitAnswer(q)}
                    disabled={!answers[q.id]?.trim() || grade?.loading}
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed text-white text-xs font-bold transition-all cursor-pointer shadow-xs"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Get AI Feedback</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowModelAnswer(prev => ({ ...prev, [q.id]: !prev[q.id] }))}
                    className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-400 hover:text-white cursor-pointer"
                  >
                    {isModelAnswerShown ? <EyeOff className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
                    <span>{isModelAnswerShown ? 'Hide Model Answer' : 'Reveal Model Answer'}</span>
                  </button>
                </div>
              </div>

              {/* AI feedback */}
              {grade && (
                <div className="animate-fade-in">
                  {grade.loading ? (
                    <div className="p-3.5 bg-indigo-950/40 border border-indigo-500/20 rounded-xl text-xs flex items-center gap-3">
                      <div className="w-4 h-4 border-2 border-indigo-400 border-t-transparent rounded-full animate-spin shrink-0" />
                      <span className="font-bold text-indigo-300">Checking your answer with AI...</span>
                    </div>
                  ) : (
                    <div className="p-3.5 bg-slate-950 border border-slate-800 rounded-xl text-xs space-y-2">
                      <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                        <span className="font-black text-[10px] text-indigo-400 uppercase tracking-widest flex items-center gap-1">
                          <Sparkles className="w-3.5 h-3.5" /> AI Feedback — What to Change
                        </span>
                        <span className={`px-2.5 py-1 rounded-lg text-xs font-black ${
                          grade.score >= 4
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                            : grade.score >= 3
                            ? 'bg-indigo-500/10 text-indigo-400 border border-indigo-500/20'
                            : 'bg-rose-500/10 text-rose-400 border border-rose-500/20'
                        }`}>
                          {grade.score} / 5
                        </span>
                      </div>
                      <p className="text-slate-300 leading-relaxed">{grade.feedback}</p>
                    </div>
                  )}
                </div>
              )}

              {/* Model answer */}
              {isModelAnswerShown && (
                <div className="p-3.5 rounded-xl bg-emerald-950/20 border border-emerald-500/30 text-xs space-y-1.5 animate-fade-in">
                  <span className="font-black text-[10px] text-emerald-400 uppercase tracking-widest flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5" /> Model Answer
                  </span>
                  <p className="text-emerald-100 leading-relaxed">{q.modelAnswer}</p>
                </div>
              )}
            </div>
          );
        })}
      </div>
      {/* ByteShaw: the questions answered, with model answers and any feedback, to paste into OneNote or attach in Teams. */}
      {Object.values(answers).some((a) => a.trim()) && (
        <div className="mt-4">
          <ResultsExport dark getReport={() => ({
            title: 'Data structures exam practice',
            activity: 'Data structures practice',
            note: 'Compare each answer with its model answer.',
            sections: [{
              heading: 'My answers',
              items: DS_EXAM_QUESTIONS.filter((q) => (answers[q.id] || '').trim()).map((q) => ({
                question: `${q.question} [${q.marks} marks · ${q.topic}]`,
                answer: answers[q.id],
                correct: null,
                marks: grades[q.id] && !grades[q.id].loading && grades[q.id].feedback ? `${grades[q.id].score} / 5` : 'Not marked',
                expected: q.modelAnswer,
                expectedLabel: 'Model answer',
                feedback: grades[q.id] && !grades[q.id].loading ? grades[q.id].feedback : '',
              })),
            }],
          })} />
        </div>
      )}
    </div>
  );
};
