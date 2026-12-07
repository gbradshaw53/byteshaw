/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { safeLocalStorageGet, safeLocalStorageSet } from '../../../../utils/safeStorage';
import { saveWidgetProgress, fetchWidgetProgress } from '../../../../utils/widgetProgressSync';
import { isStaffRole } from '../../../../utils/userRoles';
import {
  COMPONENTS_INTRO, COMPONENTS_QUIZ, COMPONENTS_QUIZ_MAX, COMPONENTS_MAX,
  COMPONENTS_QUESTIONS, WRITTEN_QUESTION_MAX,
} from './cpuWalkthroughContent';
import { CpuArchitectureDiagram } from './CpuArchitectureDiagram';
import { CpuComponentsMatchActivity } from './CpuComponentsMatchActivity';
import { CpuMcqQuiz } from './CpuMcqQuiz';
import cpuDiePhoto from '../../../../assets/images/intel_8086_cpu_die.jpg';
import { CpuWrittenQuestion, WrittenGrade } from './CpuWrittenQuestion';

interface PersistedComponentsState {
  quizAnswers: Record<string, number>;
  matchedIds: string[];
  writtenAnswers: Record<string, string>;
  writtenGrades: Record<string, WrittenGrade>;
  savedAt?: number;
}

const COMPONENTS_WRITTEN_MAX = COMPONENTS_QUESTIONS.length * WRITTEN_QUESTION_MAX;

export type ComponentsSection = 'intro' | 'activity' | 'question';

interface CpuComponentsPageProps {
  section: ComponentsSection;
  storageKey: string;
  progressKey: string;
  userRole?: string;
  onScoreChange: (score: number) => void;
}

/** Part 1 of the CPU walkthrough — the CPU's core components, split into
 * three tabs (see `section`): a short explainer with the diagram, a warm-
 * up quiz plus the diagram-matching activity, then several AI-marked exam-
 * style questions (COMPONENTS_QUESTIONS). Persists to localStorage AND a
 * server backup (widgetProgressSync.ts), reconciled by savedAt on load,
 * same pattern as every other scored widget in this app. */
export function CpuComponentsPage({ section, storageKey, progressKey, userRole, onScoreChange }: CpuComponentsPageProps) {
  const [quizAnswers, setQuizAnswers] = useState<Record<string, number>>({});
  const [matchedIds, setMatchedIds] = useState<Set<string>>(new Set());
  const [writtenAnswers, setWrittenAnswers] = useState<Record<string, string>>({});
  const [writtenGrades, setWrittenGrades] = useState<Record<string, WrittenGrade>>({});
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      let local: PersistedComponentsState | null = null;
      try {
        const raw = safeLocalStorageGet(storageKey);
        if (raw) local = JSON.parse(raw);
      } catch { /* corrupt save — treat as none */ }

      const remote = !isStaffRole(userRole) ? await fetchWidgetProgress(progressKey) : { data: null, savedAt: 0 };
      const remoteData = remote.data as PersistedComponentsState | null;
      const useRemote = !!remoteData && remote.savedAt > (local?.savedAt || 0);
      const winner = useRemote ? remoteData : local;

      if (!active) return;
      if (winner) {
        setQuizAnswers(winner.quizAnswers || {});
        setMatchedIds(new Set(winner.matchedIds || []));
        setWrittenAnswers(winner.writtenAnswers || {});
        setWrittenGrades(winner.writtenGrades || {});
      }
      setLoaded(true);
    })();
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [storageKey, progressKey, userRole]);

  const quizScore = COMPONENTS_QUIZ.reduce((sum, q) => sum + (quizAnswers[q.id] === q.correct ? 1 : 0), 0);
  const writtenScore = Object.keys(writtenGrades).reduce((sum, id) => sum + writtenGrades[id].score, 0);

  useEffect(() => {
    if (!loaded) return;
    const toSave: PersistedComponentsState = { quizAnswers, matchedIds: Array.from(matchedIds), writtenAnswers, writtenGrades, savedAt: Date.now() };
    safeLocalStorageSet(storageKey, JSON.stringify(toSave));
    if (!isStaffRole(userRole)) saveWidgetProgress(progressKey, toSave, toSave.savedAt!);
    onScoreChange(quizScore + matchedIds.size + writtenScore);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [loaded, quizAnswers, matchedIds, writtenAnswers, writtenGrades, storageKey, progressKey, userRole]);

  if (!loaded) return null;

  return (
    <div className="max-w-2xl">
      <div className="text-[11px] font-bold uppercase tracking-widest text-slate-400 mb-2">Part 1 &middot; Components</div>

      {section === 'intro' && (
        <>
          <h2 className="text-xl font-black text-white mb-2">Inside the CPU</h2>
          <p className="text-sm text-slate-300 mb-4">{COMPONENTS_INTRO}</p>

          <div className="flex gap-4 items-start mb-4 flex-wrap">
            <figure className="shrink-0 w-32">
              <img src={cpuDiePhoto} alt="Photo of an Intel 8086 CPU die, showing its internal circuitry" className="w-32 h-auto rounded-lg border border-slate-700" />
              <figcaption className="text-[9px] text-slate-500 mt-1 leading-tight">
                An Intel 8086 CPU with its casing removed, showing the actual circuitry inside.<br />
                Photo: Pdesousa359, <a href="https://creativecommons.org/licenses/by-sa/3.0/" target="_blank" rel="noopener noreferrer" className="underline">CC BY-SA 3.0</a>
              </figcaption>
            </figure>
            <p className="text-xs text-slate-400 flex-1 min-w-[220px]">This is what's actually inside a real CPU — all those components are etched into a tiny piece of silicon like this one.</p>
          </div>

          <div className="bg-slate-900 border border-slate-700 rounded-xl p-4">
            <CpuArchitectureDiagram />
          </div>
        </>
      )}

      {section === 'activity' && (
        <>
          <h2 className="text-xl font-black text-white mb-2">Quick check</h2>
          <CpuMcqQuiz
            questions={COMPONENTS_QUIZ}
            answers={quizAnswers}
            onAnswer={(id, i) => setQuizAnswers((prev) => ({ ...prev, [id]: i }))}
          />

          <h2 className="text-xl font-black text-white mb-2 mt-6">Match each component to what it does</h2>
          <CpuComponentsMatchActivity
            matchedIds={matchedIds}
            onMatch={(id) => setMatchedIds((prev) => new Set(prev).add(id))}
          />
        </>
      )}

      {section === 'question' && (
        <>
          <h2 className="text-xl font-black text-white mb-2">Exam questions</h2>
          {COMPONENTS_QUESTIONS.map((q) => (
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

      <p className="text-xs text-slate-500 mt-4">Part score: {quizScore + matchedIds.size + writtenScore} / {COMPONENTS_QUIZ_MAX + COMPONENTS_MAX + COMPONENTS_WRITTEN_MAX}</p>
    </div>
  );
}
