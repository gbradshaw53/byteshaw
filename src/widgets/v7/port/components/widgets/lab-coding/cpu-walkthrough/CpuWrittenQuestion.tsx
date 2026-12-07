/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { CheckCircle2, Sparkles, Loader2, Languages } from 'lucide-react';
import { WRITTEN_QUESTION_MAX } from './cpuWalkthroughContent';
import { findCommandWords } from './gcseCommandWords';
import { aiAuthHeaders } from '../../../../utils/aiAuthHeaders';

export interface WrittenGrade {
  score: number;
  feedback: string;
  feedbackZh?: string;
}

interface CpuWrittenQuestionProps {
  question: string;
  sampleAnswer: string;
  /** A short, always-visible guiding line shown under the question —
   * lighter-weight scaffolding than a collapsible sentence-starter box
   * (tried and removed earlier): just enough steer that the question
   * isn't a completely blank ask, without hiding it behind a click. */
  hint: string;
  answer: string;
  onAnswerChange: (value: string) => void;
  grade: WrittenGrade | null;
  onGraded: (grade: WrittenGrade) => void;
  /** Chinese Support: shows a Chinese translation of the question/hint
   * (when given) and, always once enabled, a glossary of any GCSE "command
   * words" (Describe/Explain/etc.) detected in the English question —
   * these trip up EAL students independently of the Computer Science
   * content itself, since the word IS the instruction. Also asks the AI
   * grading endpoint for Chinese feedback alongside the English. */
  showChineseSupport?: boolean;
  questionZh?: string;
  hintZh?: string;
}

/** One AI-marked written question, reused identically across all three CPU
 * walkthrough pages (Components/Von Neumann/Fetch-Execute) — graded via the
 * same /api/grade-written-response endpoint Block Coding Basics' own
 * reflection uses, 0-5 marks against a sample answer. A one-time hand-in:
 * the textarea locks once graded, same "one clear finish moment" reasoning
 * as everywhere else in this app that AI-grades free text. */
export function CpuWrittenQuestion({ question, sampleAnswer, hint, answer, onAnswerChange, grade, onGraded, showChineseSupport, questionZh, hintZh }: CpuWrittenQuestionProps) {
  const [isGrading, setIsGrading] = useState(false);
  const commandWords = showChineseSupport ? findCommandWords(question) : [];

  const handleGrade = async () => {
    if (!answer.trim() || grade || isGrading) return;
    setIsGrading(true);
    try {
      const response = await fetch('/api/grade-written-response', {
        method: 'POST',
        headers: await aiAuthHeaders(),
        body: JSON.stringify({ question, studentResponse: answer, sampleAnswer, bilingualSupport: !!showChineseSupport }),
      });
      if (!response.ok) throw new Error('Failed to contact grading service');
      const result = await response.json();
      onGraded({
        score: Math.max(0, Math.min(WRITTEN_QUESTION_MAX, typeof result.score === 'number' ? result.score : 0)),
        feedback: result.feedback || 'Response evaluated successfully.',
        feedbackZh: typeof result.feedbackZh === 'string' ? result.feedbackZh : undefined,
      });
    } catch (err) {
      console.error('CPU walkthrough written question grading error:', err);
      onGraded({
        score: 3,
        feedback: 'Your answer was received and saved! There was a brief connection issue with the AI, so a standard passing mark has been awarded.',
      });
    } finally {
      setIsGrading(false);
    }
  };

  return (
    <div className="bg-slate-900 border border-slate-700 rounded-xl p-4 mt-5">
      <div className="flex items-center justify-between gap-2">
        <h4 className="text-sm font-bold text-white m-0">Exam-style question</h4>
        <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Worth {WRITTEN_QUESTION_MAX} marks &middot; AI-marked</span>
      </div>
      <p className="text-xs text-slate-400 mt-1.5 mb-1">{question}</p>
      {showChineseSupport && questionZh && <p className="text-xs text-amber-200/90 mb-1">{questionZh}</p>}
      <p className="text-[11px] text-amber-400/90 italic mb-2">{hint}</p>
      {showChineseSupport && hintZh && <p className="text-[11px] text-amber-200/70 italic mb-2">{hintZh}</p>}

      {showChineseSupport && commandWords.length > 0 && (
        <div className="mb-2.5 space-y-1">
          {commandWords.map((c) => (
            <div key={c.word} className="flex items-start gap-1.5 bg-indigo-950/40 border border-indigo-800/60 rounded-lg px-2.5 py-1.5">
              <Languages className="w-3.5 h-3.5 text-indigo-300 shrink-0 mt-0.5" />
              <p className="text-[11px] text-indigo-200">
                <span className="font-black">{c.word}</span> <span className="text-indigo-300">({c.zh})</span> — {c.meaning}
              </p>
            </div>
          ))}
        </div>
      )}

      <textarea
        value={answer}
        onChange={(e) => onAnswerChange(e.target.value)}
        disabled={!!grade}
        placeholder="Type your answer here..."
        className="w-full min-h-[110px] bg-slate-800 border border-slate-700 rounded-lg p-2.5 text-sm text-white resize-y disabled:opacity-70 disabled:cursor-not-allowed"
      />

      {grade ? (
        <div className="mt-3 bg-emerald-950/30 border border-emerald-700 rounded-lg p-3">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
            <span className="text-sm font-bold text-emerald-300">{grade.score}/{WRITTEN_QUESTION_MAX} marks</span>
          </div>
          <p className="text-xs text-slate-300 mt-1.5">{grade.feedback}</p>
          {grade.feedbackZh && <p className="text-xs text-amber-200/90 mt-1">{grade.feedbackZh}</p>}
        </div>
      ) : (
        <button
          type="button"
          onClick={handleGrade}
          disabled={!answer.trim() || isGrading}
          className="inline-flex items-center gap-1.5 mt-3 px-4 py-2 rounded-lg text-xs font-bold bg-purple-600 hover:bg-purple-500 text-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
        >
          {isGrading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
          {isGrading ? 'Marking...' : 'Submit for AI marking'}
        </button>
      )}
    </div>
  );
}
