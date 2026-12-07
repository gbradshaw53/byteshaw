/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { CheckCircle2, XCircle } from 'lucide-react';
import { McqQuestion, McqTranslationZh } from './cpuWalkthroughContent';

interface CpuMcqQuizProps {
  questions: McqQuestion[];
  answers: Record<string, number>;
  onAnswer: (questionId: string, optionIndex: number) => void;
  /** Chinese Support: a translation per question id — shown alongside the
   * English (never replacing it), question/options/feedback all together. */
  translationsZh?: Record<string, McqTranslationZh>;
}

/** A simple multiple-choice "quick check", reused across all three CPU
 * walkthrough parts (previously duplicated inline in VonNeumannPage.tsx) —
 * pulled out once a second and third part needed the exact same MCQ
 * rendering. Correctness is objective and known the instant an option is
 * picked, so it's scored immediately with no separate "Check" step, same
 * reasoning as the Assessment widget's own fix. */
export function CpuMcqQuiz({ questions, answers, onAnswer, translationsZh }: CpuMcqQuizProps) {
  return (
    <div className="space-y-3">
      {questions.map((q) => {
        const selected = answers[q.id];
        const isAnswered = selected !== undefined;
        const zh = translationsZh?.[q.id];
        return (
          <div key={q.id} className="bg-slate-900 border border-slate-700 rounded-xl p-4">
            <p className="font-bold text-white text-sm mb-1">{q.q}</p>
            {zh && <p className="text-amber-200/90 text-sm mb-2">{zh.q}</p>}
            <div className="space-y-2 mt-2">
              {q.opts.map((opt, i) => {
                const isCorrect = i === q.correct;
                const showState = isAnswered && (isCorrect || i === selected);
                return (
                  <button
                    key={i}
                    type="button"
                    disabled={isAnswered}
                    onClick={() => onAnswer(q.id, i)}
                    className={`w-full text-left px-3.5 py-2.5 rounded-lg text-sm border cursor-pointer transition-colors flex items-center justify-between gap-2 ${
                      showState
                        ? isCorrect ? 'bg-emerald-950/30 border-emerald-600 text-emerald-300' : 'bg-rose-950/30 border-rose-600 text-rose-300'
                        : 'bg-slate-800 border-slate-700 text-slate-200 hover:border-slate-500'
                    }`}
                  >
                    <span>{opt}{zh && <span className="block text-xs opacity-80 mt-0.5">{zh.opts[i]}</span>}</span>
                    {showState && (isCorrect ? <CheckCircle2 className="w-4 h-4 shrink-0" /> : <XCircle className="w-4 h-4 shrink-0" />)}
                  </button>
                );
              })}
            </div>
            {isAnswered && (
              <div className="mt-3">
                <p className="text-xs text-slate-400">{q.fb}</p>
                {zh && <p className="text-xs text-amber-200/70 mt-0.5">{zh.fb}</p>}
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}
