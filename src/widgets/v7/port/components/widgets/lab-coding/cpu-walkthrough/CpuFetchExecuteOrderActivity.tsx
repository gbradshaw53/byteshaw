/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { FETCH_EXECUTE_STEPS } from './cpuWalkthroughContent';

const STAGE_COLORS: Record<string, string> = {
  Fetch: 'text-sky-400 border-sky-700 bg-sky-950/20',
  Decode: 'text-amber-400 border-amber-700 bg-amber-950/20',
  Execute: 'text-emerald-400 border-emerald-700 bg-emerald-950/20',
};

interface CpuFetchExecuteOrderActivityProps {
  /** How many steps have been correctly placed so far, in order — the
   * source of truth lives in the parent (FetchExecutePage.tsx) so it
   * survives a reload/reconciliation the same way every other activity's
   * progress does. */
  correctCount: number;
  onCorrectStep: () => void;
}

/** Tap the six fetch-decode-execute steps in the correct order — tap-based
 * rather than drag-based, same reasoning as every other activity in this
 * widget. Tapping the right NEXT step advances; tapping any other step
 * shakes it without penalty (the student can just keep trying), matching
 * Block Coding Basics' Sort activity's own forgiving-retry feel. */
export function CpuFetchExecuteOrderActivity({ correctCount, onCorrectStep }: CpuFetchExecuteOrderActivityProps) {
  const [shuffled] = useState(() => [...FETCH_EXECUTE_STEPS].sort(() => Math.random() - 0.5));
  const [shakeId, setShakeId] = useState<string | null>(null);

  const placedIds = new Set(FETCH_EXECUTE_STEPS.slice(0, correctCount).map((s) => s.id));
  const nextCorrectId = FETCH_EXECUTE_STEPS[correctCount]?.id;
  const isDone = correctCount >= FETCH_EXECUTE_STEPS.length;

  const handleTap = (id: string) => {
    if (placedIds.has(id) || isDone) return;
    if (id === nextCorrectId) {
      onCorrectStep();
    } else {
      setShakeId(id);
      setTimeout(() => setShakeId(null), 400);
    }
  };

  return (
    <div>
      <div className="bg-slate-900 border border-slate-700 rounded-xl p-3.5 min-h-[70px]">
        {correctCount === 0 && <p className="text-xs text-slate-500 mb-2">Your ordered sequence will build up here as you tap the correct next step below.</p>}
        <ol className="space-y-1.5">
          {FETCH_EXECUTE_STEPS.slice(0, correctCount).map((step, i) => (
            <li key={step.id} className={`text-xs rounded-lg px-3 py-2 border ${STAGE_COLORS[step.stage]}`}>
              <span className="font-mono font-bold mr-2">{i + 1}.</span>
              <span className="font-bold mr-1">[{step.stage}]</span>
              {step.text}
            </li>
          ))}
        </ol>
        {isDone && <p className="text-xs text-emerald-400 font-bold mt-2">Correct order — nice work!</p>}
      </div>

      {!isDone && (
        <div className="flex flex-col gap-2 mt-3.5">
          {shuffled.filter((s) => !placedIds.has(s.id)).map((step) => (
            <button
              key={step.id}
              type="button"
              onClick={() => handleTap(step.id)}
              className={`text-left rounded-lg px-3 py-2.5 text-xs border cursor-pointer transition-colors bg-slate-800 ${
                shakeId === step.id ? 'border-rose-500' : 'border-slate-700 hover:border-slate-500 text-slate-200'
              }`}
            >
              {step.text}
            </button>
          ))}
        </div>
      )}
      <p className="text-xs text-slate-500 mt-3">{correctCount} of {FETCH_EXECUTE_STEPS.length} placed in the correct order</p>
    </div>
  );
}
