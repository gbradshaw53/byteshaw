/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { safeLocalStorageGet, safeLocalStorageSet } from '../../../../utils/safeStorage';
import { saveWidgetProgress, fetchWidgetProgress } from '../../../../utils/widgetProgressSync';
import { isStaffRole } from '../../../../utils/userRoles';
import {
  VON_NEUMANN_INTRO, VON_NEUMANN_BOTTLENECK, VON_NEUMANN_QUIZ, VON_NEUMANN_QUIZ_MAX,
  VON_NEUMANN_QUESTIONS, WRITTEN_QUESTION_MAX,
} from './cpuWalkthroughContent';
import { CpuWrittenQuestion, WrittenGrade } from './CpuWrittenQuestion';
import { CpuArchitectureDiagram } from './CpuArchitectureDiagram';
import { CpuMcqQuiz } from './CpuMcqQuiz';
import vonNeumannPhoto from '../../../../assets/images/john_von_neumann_los_alamos.jpg';

interface PersistedVonNeumannState {
  quizAnswers: Record<string, number>;
  writtenAnswers: Record<string, string>;
  writtenGrades: Record<string, WrittenGrade>;
  savedAt?: number;
}

const VON_NEUMANN_WRITTEN_MAX = VON_NEUMANN_QUESTIONS.length * WRITTEN_QUESTION_MAX;

export type VonNeumannSection = 'intro' | 'activity' | 'question';

interface VonNeumannPageProps {
  section: VonNeumannSection;
  storageKey: string;
  progressKey: string;
  userRole?: string;
  onScoreChange: (score: number) => void;
}

/** Part 2 of the CPU walkthrough — Von Neumann architecture and the stored
 * program concept, split into three tabs (see `section`): an explainer, an
 * MCQ quiz (CpuMcqQuiz.tsx — correctness is objective and known the
 * instant an option is picked, so it's scored immediately, no separate
 * "Check" step required, same reasoning as the Assessment widget's own
 * fix), and several AI-marked exam-style questions (VON_NEUMANN_QUESTIONS). */
export function VonNeumannPage({ section, storageKey, progressKey, userRole, onScoreChange }: VonNeumannPageProps) {
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [writtenAnswers, setWrittenAnswers] = useState<Record<string, string>>({});
  const [writtenGrades, setWrittenGrades] = useState<Record<string, WrittenGrade>>({});
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      let local: PersistedVonNeumannState | null = null;
      try {
        const raw = safeLocalStorageGet(storageKey);
        if (raw) local = JSON.parse(raw);
      } catch { /* corrupt save — treat as none */ }

      const remote = !isStaffRole(userRole) ? await fetchWidgetProgress(progressKey) : { data: null, savedAt: 0 };
      const remoteData = remote.data as PersistedVonNeumannState | null;
      const useRemote = !!remoteData && remote.savedAt > (local?.savedAt || 0);
      const winner = useRemote ? remoteData : local;

      if (!active) return;
      if (winner) {
        setQuizAnswers(winner.quizAnswers || {});
        setWrittenAnswers(winner.writtenAnswers || {});
        setWrittenGrades(winner.writtenGrades || {});
      }
      setLoaded(true);
    })();
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageKey, progressKey, userRole]);

  const quizScore = VON_NEUMANN_QUIZ.reduce((sum, q) => sum + (quizAnswers[q.id] === q.correct ? 1 : 0), 0);
  const writtenScore = Object.keys(writtenGrades).reduce((sum, id) => sum + writtenGrades[id].score, 0);

  useEffect(() => {
    if (!loaded) return;
    const toSave: PersistedVonNeumannState = { quizAnswers, writtenAnswers, writtenGrades, savedAt: Date.now() };
    safeLocalStorageSet(storageKey, JSON.stringify(toSave));
    if (!isStaffRole(userRole)) saveWidgetProgress(progressKey, toSave, toSave.savedAt!);
    onScoreChange(quizScore + writtenScore);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded, quizAnswers, writtenAnswers, writtenGrades, storageKey, progressKey, userRole]);

  if (!loaded) return null;

  return (
    <div className="max-w-2xl">
      <div className="text-[11px] font-bold uppercase tracking-widest text-slate-400 mb-2">Part 2 &middot; Von Neumann Architecture</div>

      {section === 'intro' && (
        <>
          <h2 className="text-xl font-black text-white mb-2">The stored program concept</h2>
          <div className="flex gap-4 items-start mb-3 flex-wrap">
            <figure className="shrink-0 w-24">
              <img src={vonNeumannPhoto} alt="John von Neumann" className="w-24 h-auto rounded-lg border border-slate-700" />
              <figcaption className="text-[9px] text-slate-500 mt-1 leading-tight">John von Neumann, 1903–1957.<br />Photo: Los Alamos National Laboratory (public domain)</figcaption>
            </figure>
            <p className="text-sm text-slate-300 flex-1 min-w-[220px]">{VON_NEUMANN_INTRO}</p>
          </div>

          <div className="bg-slate-900 border border-slate-700 rounded-xl p-4 mb-3">
            <CpuArchitectureDiagram />
          </div>

          <p className="text-sm text-slate-300 whitespace-pre-line">{VON_NEUMANN_BOTTLENECK}</p>
        </>
      )}

      {section === 'activity' && (
        <>
          <h2 className="text-xl font-black text-white mb-2">Quick check</h2>
          <CpuMcqQuiz
            questions={VON_NEUMANN_QUIZ}
            answers={quizAnswers}
            onAnswer={(id, i) => setQuizAnswers((prev) => ({ ...prev, [id]: i }))}
          />
        </>
      )}

      {section === 'question' && (
        <>
          <h2 className="text-xl font-black text-white mb-2">Exam questions</h2>
          {VON_NEUMANN_QUESTIONS.map((q) => (
            <CpuWrittenQuestion
              key={q.id}
              question={q.question}
              sampleAnswer={q.sampleAnswer}
              hint={q.hint}
              answer={writtenAnswers[q.id] || ''}
              onAnswerChange={(value) => setWrittenAnswers((prev) => ({ ...prev, [q.id]: value }))}
              grade={writtenGrades[q.id] || null}
              onGraded={(grade) => setWrittenGrades((prev) => ({ ...prev, [q.id]: grade }))}
            />
          ))}
        </>
      )}

      <p className="text-xs text-slate-500 mt-4">Part score: {quizScore + writtenScore} / {VON_NEUMANN_QUIZ_MAX + VON_NEUMANN_WRITTEN_MAX}</p>
    </div>
  );
}
