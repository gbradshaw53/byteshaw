/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { CPU_COMPONENTS } from './cpuWalkthroughContent';
import { CpuArchitectureDiagram } from './CpuArchitectureDiagram';

interface CpuComponentsMatchActivityProps {
  matchedIds: Set<string>;
  onMatch: (id: string) => void;
}

/** Tap a part of the CPU diagram, then tap the definition it belongs to —
 * tap-based rather than drag-based, same reasoning as Block Coding Basics'
 * own Sort activity: native HTML5 drag is unreliable across browsers/
 * devices. The diagram itself IS the term picker, rather than a separate
 * row of plain text buttons, so the activity actually looks like the CPU
 * it's teaching. */
export function CpuComponentsMatchActivity({ matchedIds, onMatch }: CpuComponentsMatchActivityProps) {
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [shakeId, setShakeId] = useState<string | null>(null);
  const [shuffledDefs] = useState(() => [...CPU_COMPONENTS].sort(() => Math.random() - 0.5));

  const handleDefinitionTap = (defId: string) => {
    if (selectedId === null) return;
    if (selectedId === defId) {
      onMatch(selectedId);
      setSelectedId(null);
    } else {
      setShakeId(defId);
      setTimeout(() => setShakeId(null), 400);
    }
  };

  return (
    <div>
      <div className="bg-slate-900 border border-slate-700 rounded-xl p-4">
        <CpuArchitectureDiagram selectedId={selectedId} matchedIds={matchedIds} onSelectPart={setSelectedId} />
      </div>

      <div className="grid sm:grid-cols-2 gap-2.5 mt-3.5">
        {shuffledDefs.map((c) => {
          const isMatched = matchedIds.has(c.id);
          return (
            <button
              key={c.id}
              type="button"
              onClick={() => handleDefinitionTap(c.id)}
              disabled={isMatched}
              className={`text-left border-2 border-dashed rounded-xl p-3 text-xs transition-colors ${
                isMatched
                  ? 'border-emerald-700 bg-emerald-950/20 text-emerald-300 cursor-default'
                  : shakeId === c.id
                  ? 'border-rose-500 text-slate-300 cursor-pointer'
                  : 'border-slate-700 hover:border-slate-500 text-slate-300 cursor-pointer'
              }`}
            >
              {isMatched && <span className="font-bold text-emerald-400">{c.term}: </span>}
              {c.definition}
            </button>
          );
        })}
      </div>
      <p className="text-xs text-slate-500 mt-3">{matchedIds.size} of {CPU_COMPONENTS.length} matched correctly</p>
    </div>
  );
}
