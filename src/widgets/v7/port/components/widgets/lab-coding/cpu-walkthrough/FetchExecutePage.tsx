/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { safeLocalStorageGet, safeLocalStorageSet } from '../../../../utils/safeStorage';
import { saveWidgetProgress, fetchWidgetProgress } from '../../../../utils/widgetProgressSync';
import { isStaffRole } from '../../../../utils/userRoles';
import {
  FETCH_EXECUTE_INTRO, FETCH_EXECUTE_INTRO_ZH, FETCH_EXECUTE_QUIZ, FETCH_EXECUTE_QUIZ_ZH, FETCH_EXECUTE_QUIZ_MAX, FETCH_EXECUTE_STEPS_MAX,
  FETCH_EXECUTE_QUESTIONS, FETCH_EXECUTE_QUESTIONS_ZH, WRITTEN_QUESTION_MAX,
} from './cpuWalkthroughContent';
import { CpuFetchExecuteOrderActivity } from './CpuFetchExecuteOrderActivity';
import { CpuFetchExecuteSimulator } from './CpuFetchExecuteSimulator';
import { CpuMcqQuiz } from './CpuMcqQuiz';
import { CpuWrittenQuestion, WrittenGrade } from './CpuWrittenQuestion';
import { CpuFetchExecuteAiGuide, StepUnderstandingResult } from './CpuFetchExecuteAiGuide';

interface PersistedFetchExecuteState {
  quizAnswers: Record<string, number>;
  correctCount: number;
  writtenAnswers: Record<string, string>;
  writtenGrades: Record<string, WrittenGrade>;
  /** The AI Guide's own per-step "explain this in your own words" answers/
   * judgements — formative only, deliberately NOT counted in this page's
   * own score (quizScore/correctCount/writtenScore below): these are
   * comprehension scaffolding, not marks. Only the real exam questions the
   * AI Guide's capstone screen shares with writtenAnswers/writtenGrades
   * above actually count. */
  aiGuideAnswers?: Record<string, string>;
  aiGuideResults?: Record<string, StepUnderstandingResult>;
  savedAt?: number;
}

const FETCH_EXECUTE_WRITTEN_MAX = FETCH_EXECUTE_QUESTIONS.length * WRITTEN_QUESTION_MAX;

export type FetchExecuteSection = 'intro' | 'activity' | 'question' | 'ai_guide';

interface FetchExecutePageProps {
  section: FetchExecuteSection;
  storageKey: string;
  progressKey: string;
  userRole?: string;
  onScoreChange: (score: number) => void;
  /** Chinese Support toggle, lifted up to CpuWalkthroughWidget.tsx's own
   * header so it applies consistently across every tab on this page. */
  showChineseSupport?: boolean;
}

/** Part 3 of the CPU walkthrough — the Fetch-Decode-Execute cycle, split
 * into three tabs (see `section`) so each screen shows one thing at a
 * time: the simulator, a warm-up quiz plus the ordering activity, then
 * several exam questions (FETCH_EXECUTE_QUESTIONS). The simulator is built
 * on the same CpuArchitectureDiagram as the other two pages
 * (CpuFetchExecuteSimulator.tsx) rather than a differently-styled widget
 * bolted on. */
export function FetchExecutePage({ section, storageKey, progressKey, userRole, onScoreChange, showChineseSupport }: FetchExecutePageProps) {
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [correctCount, setCorrectCount] = useState(0);
  const [writtenAnswers, setWrittenAnswers] = useState<Record<string, string>>({});
  const [writtenGrades, setWrittenGrades] = useState<Record<string, WrittenGrade>>({});
  const [aiGuideAnswers, setAiGuideAnswers] = useState<Record<string, string>>({});
  const [aiGuideResults, setAiGuideResults] = useState<Record<string, StepUnderstandingResult>>({});
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      let local: PersistedFetchExecuteState | null = null;
      try {
        const raw = safeLocalStorageGet(storageKey);
        if (raw) local = JSON.parse(raw);
      } catch { /* corrupt save — treat as none */ }

      const remote = !isStaffRole(userRole) ? await fetchWidgetProgress(progressKey) : { data: null, savedAt: 0 };
      const remoteData = remote.data as PersistedFetchExecuteState | null;
      const useRemote = !!remoteData && remote.savedAt > (local?.savedAt || 0);
      const winner = useRemote ? remoteData : local;

      if (!active) return;
      if (winner) {
        setQuizAnswers(winner.quizAnswers || {});
        setCorrectCount(winner.correctCount || 0);
        setWrittenAnswers(winner.writtenAnswers || {});
        setWrittenGrades(winner.writtenGrades || {});
        setAiGuideAnswers(winner.aiGuideAnswers || {});
        setAiGuideResults(winner.aiGuideResults || {});
      }
      setLoaded(true);
    })();
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageKey, progressKey, userRole]);

  const quizScore = FETCH_EXECUTE_QUIZ.reduce((sum, q) => sum + (quizAnswers[q.id] === q.correct ? 1 : 0), 0);
  const writtenScore = Object.keys(writtenGrades).reduce((sum, id) => sum + writtenGrades[id].score, 0);

  useEffect(() => {
    if (!loaded) return;
    const toSave: PersistedFetchExecuteState = { quizAnswers, correctCount, writtenAnswers, writtenGrades, aiGuideAnswers, aiGuideResults, savedAt: Date.now() };
    safeLocalStorageSet(storageKey, JSON.stringify(toSave));
    if (!isStaffRole(userRole)) saveWidgetProgress(progressKey, toSave, toSave.savedAt!);
    onScoreChange(quizScore + correctCount + writtenScore);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded, quizAnswers, correctCount, writtenAnswers, writtenGrades, aiGuideAnswers, aiGuideResults, storageKey, progressKey, userRole]);

  if (!loaded) return null;

  return (
    <div className="max-w-2xl">
      <div className="text-[11px] font-bold uppercase tracking-widest text-slate-400 mb-2">Part 3 &middot; Fetch-Execute Cycle</div>

      {section === 'intro' && (
        <>
          <h2 className="text-xl font-black text-white mb-2">Fetch, Decode, Execute</h2>
          <p className="text-sm text-slate-300 mb-1">{FETCH_EXECUTE_INTRO}</p>
          {showChineseSupport && <p className="text-sm text-amber-200/90 mb-3">{FETCH_EXECUTE_INTRO_ZH}</p>}
          <p className="text-xs text-slate-400 mb-3">Click "Next Step" below to watch the CPU actually fetch, decode and execute an instruction — one step at a time.</p>
          <CpuFetchExecuteSimulator showChineseSupport={showChineseSupport} />
        </>
      )}

      {section === 'activity' && (
        <>
          <h2 className="text-xl font-black text-white mb-2">Quick check</h2>
          <CpuMcqQuiz
            questions={FETCH_EXECUTE_QUIZ}
            answers={quizAnswers}
            onAnswer={(id, i) => setQuizAnswers((prev) => ({ ...prev, [id]: i }))}
            translationsZh={showChineseSupport ? FETCH_EXECUTE_QUIZ_ZH : undefined}
          />

          <h2 className="text-xl font-black text-white mb-2 mt-6">Put the steps in order</h2>
          <CpuFetchExecuteOrderActivity correctCount={correctCount} onCorrectStep={() => setCorrectCount((c) => c + 1)} />
        </>
      )}

      {section === 'ai_guide' && (
        <CpuFetchExecuteAiGuide
          stepAnswers={aiGuideAnswers}
          onStepAnswerChange={(stepId, value) => setAiGuideAnswers((prev) => ({ ...prev, [stepId]: value }))}
          stepResults={aiGuideResults}
          onStepResult={(stepId, result) => setAiGuideResults((prev) => ({ ...prev, [stepId]: result }))}
          writtenAnswers={writtenAnswers}
          onWrittenAnswerChange={(id, value) => setWrittenAnswers((prev) => ({ ...prev, [id]: value }))}
          writtenGrades={writtenGrades}
          onWrittenGraded={(id, grade) => setWrittenGrades((prev) => ({ ...prev, [id]: grade }))}
          showChineseSupport={showChineseSupport}
        />
      )}

      {section === 'question' && (
        <>
          <h2 className="text-xl font-black text-white mb-2">Exam questions</h2>
          {FETCH_EXECUTE_QUESTIONS.map((q) => (
            <CpuWrittenQuestion
              key={q.id}
              question={q.question}
              sampleAnswer={q.sampleAnswer}
              hint={q.hint}
              answer={writtenAnswers[q.id] || ''}
              onAnswerChange={(value) => setWrittenAnswers((prev) => ({ ...prev, [q.id]: value }))}
              grade={writtenGrades[q.id] || null}
              onGraded={(grade) => setWrittenGrades((prev) => ({ ...prev, [q.id]: grade }))}
              showChineseSupport={showChineseSupport}
              questionZh={FETCH_EXECUTE_QUESTIONS_ZH[q.id]?.question}
              hintZh={FETCH_EXECUTE_QUESTIONS_ZH[q.id]?.hint}
            />
          ))}
        </>
      )}

      <p className="text-xs text-slate-500 mt-4">Part score: {quizScore + correctCount + writtenScore} / {FETCH_EXECUTE_QUIZ_MAX + FETCH_EXECUTE_STEPS_MAX + FETCH_EXECUTE_WRITTEN_MAX}</p>
    </div>
  );
}
