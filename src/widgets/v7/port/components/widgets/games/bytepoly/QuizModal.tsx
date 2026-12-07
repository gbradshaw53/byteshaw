/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { CheckCircle2, HelpCircle, Sparkles, XCircle } from 'lucide-react';
import { motion } from 'motion/react';
import { findQuizQuestion } from './quizBank';
import { sound } from './soundEffects';
import { PendingQuiz } from './types';

interface QuizModalProps {
  pendingQuiz: PendingQuiz;
  onAnswer: (optionIndex: number) => void;
}

const CONTEXT_COPY: Record<PendingQuiz['context'], string> = {
  card: 'Answer correctly for bonus Bits!',
  buy: 'Answer correctly for a discount on this purchase!',
  debug_escape: 'Answer correctly to escape the Debug Cell for free!',
};

/** A KS3 Computing multiple-choice question — used for quiz-draw cards, the
 * optional answer-for-a-discount purchase flow, and the Debug Cell escape
 * challenge. Reveals the correct answer briefly before continuing so it
 * stays genuinely educational rather than a pure guess. */
export function QuizModal({ pendingQuiz, onAnswer }: QuizModalProps) {
  const [picked, setPicked] = useState<number | null>(null);
  const question = findQuizQuestion(pendingQuiz.questionId);
  if (!question) return null;

  const handlePick = (index: number) => {
    if (picked !== null) return;
    setPicked(index);
    if (index === question.correctIndex) sound.playQuizSuccess();
    else sound.playError();
    setTimeout(() => onAnswer(index), 1400);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-xs">
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="w-full max-w-lg bg-slate-900 border border-cyan-500/50 rounded-2xl shadow-2xl overflow-hidden flex flex-col"
      >
        <div className="bg-gradient-to-r from-indigo-900 to-cyan-900 p-4 border-b border-cyan-500/30 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-cyan-500/20 border border-cyan-400/30 flex items-center justify-center text-cyan-300">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <span className="text-[10px] font-mono font-bold uppercase tracking-wider text-cyan-300 block">KS3 Computer Science Challenge</span>
              <h3 className="text-base font-bold text-white">{CONTEXT_COPY[pendingQuiz.context]}</h3>
            </div>
          </div>
          <span className="px-2 py-0.5 rounded-full text-xs font-semibold bg-cyan-950 text-cyan-200 border border-cyan-800 shrink-0">{question.category}</span>
        </div>

        <div className="p-5 flex flex-col gap-4">
          <div className="flex items-start gap-3 bg-slate-800/80 p-3.5 rounded-xl border border-slate-700">
            <HelpCircle className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
            <p className="text-sm font-semibold text-white leading-relaxed">{question.question}</p>
          </div>

          <div className="grid grid-cols-1 gap-2">
            {question.options.map((option, i) => {
              let style = 'bg-slate-800 hover:bg-slate-750 text-slate-200 border-slate-700 hover:border-slate-600 cursor-pointer';
              if (picked !== null) {
                if (i === question.correctIndex) style = 'bg-emerald-900/60 border-emerald-500 text-emerald-100 font-bold';
                else if (i === picked) style = 'bg-rose-900/60 border-rose-500 text-rose-100';
                else style = 'bg-slate-850/50 border-slate-800 text-slate-500 opacity-60';
              }
              return (
                <button
                  key={i}
                  type="button"
                  onClick={() => handlePick(i)}
                  disabled={picked !== null}
                  className={`w-full text-left p-3 rounded-xl border text-xs sm:text-sm font-medium transition-all duration-150 flex items-center justify-between ${style}`}
                >
                  <div className="flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded-lg bg-slate-700/60 flex items-center justify-center text-xs font-mono font-bold text-slate-300 shrink-0">{String.fromCharCode(65 + i)}</span>
                    <span>{option}</span>
                  </div>
                  {picked !== null && i === question.correctIndex && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                  {picked === i && i !== question.correctIndex && <XCircle className="w-4 h-4 text-rose-400 shrink-0" />}
                </button>
              );
            })}
          </div>

          {picked !== null && (
            <motion.div
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              className={`p-3.5 rounded-xl border text-xs ${picked === question.correctIndex ? 'bg-emerald-950/50 border-emerald-800/80 text-emerald-200' : 'bg-rose-950/40 border-rose-800/70 text-rose-200'}`}
            >
              <div className="font-bold mb-1">{picked === question.correctIndex ? 'Correct!' : 'Not quite'}</div>
              <p className="leading-relaxed opacity-95">{question.explanation}</p>
            </motion.div>
          )}
        </div>
      </motion.div>
    </div>
  );
}
