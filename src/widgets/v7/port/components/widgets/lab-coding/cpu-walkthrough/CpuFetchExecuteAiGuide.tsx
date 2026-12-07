/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Sparkles, Loader2, Lightbulb, CheckCircle2, AlertCircle, GraduationCap } from 'lucide-react';
import { CpuArchitectureDiagram } from './CpuArchitectureDiagram';
import { CpuWrittenQuestion, WrittenGrade } from './CpuWrittenQuestion';
import {
  FETCH_EXECUTE_STEPS, FETCH_EXECUTE_STEP_HELP, FETCH_EXECUTE_QUESTIONS,
  FETCH_EXECUTE_STEPS_ZH, FETCH_EXECUTE_STEP_HELP_ZH, FETCH_EXECUTE_QUESTIONS_ZH, CPU_COMPONENT_LABELS_ZH,
} from './cpuWalkthroughContent';
import { useQuestionNav, AssessmentQuestionNav, QuestionDotStatus } from '../../assessments/assessment-block/AssessmentQuestionNav';
import { aiAuthHeaders } from '../../../../utils/aiAuthHeaders';

export interface StepUnderstandingResult {
  understanding: 'strong' | 'ok' | 'shaky';
  feedback: string;
  feedbackZh?: string;
  nextAction: 'advance' | 'reteach';
}

// Same box ids CpuFetchExecuteSimulator.tsx highlights for each of the six
// steps, so the AI Guide's diagram matches the Learn tab's simulator exactly.
const STEP_ACTIVE_PART = ['mar', 'mdr', 'pc', 'cir', 'decoder', 'alu'] as const;

const STAGE_COLORS: Record<string, { badge: string; text: string; ring: string; bg: string }> = {
  Fetch: { badge: 'bg-sky-500', text: 'text-sky-300', ring: 'ring-sky-500/40', bg: 'from-sky-950/60 to-slate-950' },
  Decode: { badge: 'bg-amber-500', text: 'text-amber-300', ring: 'ring-amber-500/40', bg: 'from-amber-950/60 to-slate-950' },
  Execute: { badge: 'bg-emerald-500', text: 'text-emerald-300', ring: 'ring-emerald-500/40', bg: 'from-emerald-950/60 to-slate-950' },
};

// Simple deterministic illustrative register values for "LDA 0" with
// memory[0] = 10 — not a full re-simulation (CpuFetchExecuteSimulator.tsx
// already owns that), just enough that the diagram's numbers visibly
// change in step with whichever stage is currently highlighted.
function valuesAtStep(stepIndex: number) {
  return {
    pc: stepIndex >= 2 ? 1 : 0,
    mar: 0,
    mdr: stepIndex >= 1 ? 10 : 0,
    cir: stepIndex >= 3 ? 10 : 0,
    acc: stepIndex >= 5 ? 10 : 0,
  };
}

interface CpuFetchExecuteAiGuideProps {
  stepAnswers: Record<string, string>;
  onStepAnswerChange: (stepId: string, value: string) => void;
  stepResults: Record<string, StepUnderstandingResult>;
  onStepResult: (stepId: string, result: StepUnderstandingResult) => void;
  writtenAnswers: Record<string, string>;
  onWrittenAnswerChange: (id: string, value: string) => void;
  writtenGrades: Record<string, WrittenGrade>;
  onWrittenGraded: (id: string, grade: WrittenGrade) => void;
  /** Chinese Support toggle (CpuWalkthroughWidget.tsx's header button) —
   * shows Chinese translations of the diagram labels/step text/step-help
   * alongside the English (never replacing it — this is still a GCSE
   * course examined in English), a GCSE command-word glossary on the
   * capstone exam questions, and asks the AI step-check for Chinese
   * feedback alongside the English. */
  showChineseSupport?: boolean;
}

const TOTAL_SCREENS = FETCH_EXECUTE_STEPS.length + 1; // 6 CPU steps + 1 exam-questions capstone

/** AI-guided walkthrough of the fetch-execute cycle: one step at a time,
 * each with the same CPU diagram the Learn tab's simulator uses, a
 * "explain this in your own words" check, and AI feedback that decides
 * whether to encourage the student onward or show them a simpler,
 * analogy-based re-explanation of the SAME step first (FETCH_EXECUTE_
 * STEP_HELP — fixed, accurate content, never AI-generated, see that
 * constant's own doc comment on why). Finishes with the three real
 * AI-marked exam questions this topic already has, answered here feed
 * the SAME writtenAnswers/writtenGrades the plain "Exam Questions" tab
 * uses, so nothing is answered twice. Navigation is never hard-gated —
 * a student (or teacher) can always move on regardless of how a step was
 * judged; the adaptivity is in what's SHOWN at each step, not a lock. */
export function CpuFetchExecuteAiGuide({
  stepAnswers, onStepAnswerChange, stepResults, onStepResult,
  writtenAnswers, onWrittenAnswerChange, writtenGrades, onWrittenGraded,
  showChineseSupport,
}: CpuFetchExecuteAiGuideProps) {
  const nav = useQuestionNav(TOTAL_SCREENS);
  const [checking, setChecking] = useState(false);

  const isExamScreen = nav.index === FETCH_EXECUTE_STEPS.length;
  const step = !isExamScreen ? FETCH_EXECUTE_STEPS[nav.index] : null;
  const stageColors = step ? STAGE_COLORS[step.stage] : STAGE_COLORS.Execute;
  const result = step ? stepResults[step.id] : undefined;
  const draftAnswer = step ? (stepAnswers[step.id] || '') : '';

  const dotStatus = (i: number): QuestionDotStatus => {
    if (i === FETCH_EXECUTE_STEPS.length) {
      const allGraded = FETCH_EXECUTE_QUESTIONS.every((q) => !!writtenGrades[q.id]);
      return allGraded ? 'done' : 'todo';
    }
    const r = stepResults[FETCH_EXECUTE_STEPS[i].id];
    if (!r) return 'todo';
    return r.understanding === 'shaky' ? 'incorrect' : 'correct';
  };

  const handleCheck = async () => {
    if (!step || !draftAnswer.trim() || checking) return;
    setChecking(true);
    try {
      const response = await fetch('/api/grade-cpu-step-understanding', {
        method: 'POST',
        headers: await aiAuthHeaders(),
        body: JSON.stringify({ stepText: step.text, stage: step.stage, studentAnswer: draftAnswer, bilingualSupport: !!showChineseSupport }),
      });
      if (!response.ok) throw new Error('Failed to contact AI guide');
      const data = await response.json();
      onStepResult(step.id, {
        understanding: ['strong', 'ok', 'shaky'].includes(data.understanding) ? data.understanding : 'ok',
        feedback: data.feedback || 'Thanks — recorded.',
        feedbackZh: typeof data.feedbackZh === 'string' ? data.feedbackZh : undefined,
        nextAction: data.nextAction === 'reteach' ? 'reteach' : 'advance',
      });
    } catch {
      onStepResult(step.id, {
        understanding: 'ok',
        feedback: "Your answer was saved! There was a brief connection issue with the AI, so it wasn't checked in detail — feel free to carry on.",
        nextAction: 'advance',
      });
    } finally {
      setChecking(false);
    }
  };

  return (
    <div>
      <div className="flex items-center gap-2 mb-3">
        <Sparkles className="w-4 h-4 text-fuchsia-400 shrink-0" />
        <h2 className="text-lg font-black text-white m-0">AI-Guided Walkthrough</h2>
      </div>
      <p className="text-xs text-slate-400 mb-4">
        Step through Fetch, Decode and Execute one idea at a time. Explain each step in your own words and the AI will tell you if you've got it — or show you an easier way to think about it if you haven't, yet.
      </p>

      <div className="mb-4">
        <AssessmentQuestionNav
          current={nav.index}
          total={TOTAL_SCREENS}
          onPrev={nav.goPrev}
          onNext={nav.goNext}
          onJump={nav.setIndex}
          dotStatus={dotStatus}
          themeMode="dark"
        />
      </div>

      {step && (
        <div className={`rounded-2xl border border-slate-800 bg-gradient-to-br ${stageColors.bg} p-4`}>
          <div className="flex items-center gap-2 mb-3">
            <span className={`px-2.5 py-1 rounded-full text-[10px] font-black uppercase tracking-widest text-white ${stageColors.badge}`}>
              {step.stage}
            </span>
            <span className="text-[11px] font-bold text-slate-400">Step {nav.index + 1} of {FETCH_EXECUTE_STEPS.length}</span>
          </div>

          <p className="text-sm text-slate-200 font-semibold mb-1">{step.text}</p>
          {showChineseSupport && <p className="text-sm text-amber-200/90 mb-3">{FETCH_EXECUTE_STEPS_ZH[step.id]}</p>}

          <div className={`rounded-xl ring-2 ${stageColors.ring} p-2 bg-slate-950/40 mt-3`}>
            <CpuArchitectureDiagram
              activeId={STEP_ACTIVE_PART[nav.index]}
              values={valuesAtStep(nav.index)}
              labelZhById={showChineseSupport ? CPU_COMPONENT_LABELS_ZH : undefined}
            />
          </div>

          <div className="mt-4">
            <label className="block text-xs font-bold text-slate-300 mb-1.5">In your own words, what happens in this step?</label>
            <textarea
              value={draftAnswer}
              onChange={(e) => onStepAnswerChange(step.id, e.target.value)}
              placeholder="Type your explanation here..."
              className="w-full min-h-[80px] bg-slate-900 border border-slate-700 rounded-lg p-2.5 text-sm text-white resize-y"
            />
            <button
              type="button"
              onClick={handleCheck}
              disabled={!draftAnswer.trim() || checking}
              className="inline-flex items-center gap-1.5 mt-2 px-4 py-2 rounded-lg text-xs font-bold bg-fuchsia-600 hover:bg-fuchsia-500 text-white disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
            >
              {checking ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <GraduationCap className="w-3.5 h-3.5" />}
              {checking ? 'Checking…' : result ? 'Check again' : 'Check my understanding'}
            </button>
          </div>

          {result && (
            <div className={`mt-3 rounded-lg p-3 border ${result.understanding === 'shaky' ? 'bg-rose-950/30 border-rose-800' : 'bg-emerald-950/30 border-emerald-700'}`}>
              <div className="flex items-center gap-2">
                {result.understanding === 'shaky' ? <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" /> : <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                <span className={`text-sm font-bold ${result.understanding === 'shaky' ? 'text-rose-300' : 'text-emerald-300'}`}>
                  {result.understanding === 'strong' ? "You've got it!" : result.understanding === 'ok' ? 'Good — makes sense' : "Let's try a different way of thinking about it"}
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-1.5">{result.feedback}</p>
              {showChineseSupport && result.feedbackZh && <p className="text-xs text-amber-200/90 mt-1">{result.feedbackZh}</p>}
              {result.nextAction === 'reteach' && (
                <div className="mt-2.5 flex items-start gap-2 bg-slate-900/60 border border-slate-700 rounded-lg p-2.5">
                  <Lightbulb className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <p className="text-xs text-amber-100">{FETCH_EXECUTE_STEP_HELP[step.id]}</p>
                    {showChineseSupport && <p className="text-xs text-amber-200/70 mt-1">{FETCH_EXECUTE_STEP_HELP_ZH[step.id]}</p>}
                  </div>
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {isExamScreen && (
        <div>
          <h3 className="text-base font-black text-white mb-1">Nice work — now try these exam questions</h3>
          <p className="text-xs text-slate-400 mb-2">Same questions as the Exam Questions tab — answering them here counts there too.</p>
          {FETCH_EXECUTE_QUESTIONS.map((q) => (
            <CpuWrittenQuestion
              key={q.id}
              question={q.question}
              sampleAnswer={q.sampleAnswer}
              hint={q.hint}
              answer={writtenAnswers[q.id] || ''}
              onAnswerChange={(value) => onWrittenAnswerChange(q.id, value)}
              grade={writtenGrades[q.id] || null}
              onGraded={(grade) => onWrittenGraded(q.id, grade)}
              showChineseSupport={showChineseSupport}
              questionZh={FETCH_EXECUTE_QUESTIONS_ZH[q.id]?.question}
              hintZh={FETCH_EXECUTE_QUESTIONS_ZH[q.id]?.hint}
            />
          ))}
        </div>
      )}
    </div>
  );
}
