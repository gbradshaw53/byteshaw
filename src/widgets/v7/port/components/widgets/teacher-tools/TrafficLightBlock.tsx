/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useMemo, useState } from 'react';
import { TrafficCone, Maximize2, Minimize2, Pencil } from 'lucide-react';
import { CurriculumBlock, TrafficLightData } from '../../../types';

interface TrafficLightBlockProps {
  block: CurriculumBlock;
  isTeacherMode: boolean;
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void;
  /** The app's REAL fullscreen state (InteractiveBlock.tsx) — this widget
   * used to keep its own separate local isFullscreen state and wrap itself
   * in a plain `fixed inset-0`, which rendered trapped inside
   * InteractiveBlock's own animated card wrapper (a CSS transform there
   * creates a new containing block for `position: fixed` descendants,
   * so it covered only the card's own area, not the viewport — reported
   * as "clicked Traffic Light and now stuck", a giant circle wedged into
   * a narrow strip with no visible way out). Using the REAL isFullscreen
   * makes InteractiveBlock itself portal this widget straight to
   * document.body (see its own `if (isFullscreen)` branch), which is
   * the only thing that actually achieves true fullscreen here — this
   * widget no longer needs its own `fixed inset-0`/z-index at all. */
  isFullscreen?: boolean;
  setIsFullscreen?: (val: boolean) => void;
}

const DEFAULT_LABELS = { green: 'Independent Work — Silent', amber: 'Quiet Discussion Allowed', red: 'Stop — Whole Class Attention' };

const LIGHTS: { id: 'green' | 'amber' | 'red'; on: string; off: string; ring: string }[] = [
  { id: 'red', on: 'bg-rose-500 shadow-[0_0_40px_8px_rgba(244,63,94,0.6)]', off: 'bg-rose-950/40', ring: 'ring-rose-400' },
  { id: 'amber', on: 'bg-amber-400 shadow-[0_0_40px_8px_rgba(251,191,36,0.6)]', off: 'bg-amber-950/40', ring: 'ring-amber-300' },
  { id: 'green', on: 'bg-emerald-500 shadow-[0_0_40px_8px_rgba(16,185,129,0.6)]', off: 'bg-emerald-950/40', ring: 'ring-emerald-400' },
];

/** A big classroom noise/behaviour indicator — click a colour to change
 * what's expected right now. Labels are editable since departments word
 * this differently (silent work / partner talk / stop-and-listen). */
export function TrafficLightBlock({ block, isTeacherMode, onUpdateBlock, isFullscreen = false, setIsFullscreen }: TrafficLightBlockProps) {
  const data: TrafficLightData = useMemo(() => block.trafficLightData || { title: 'Classroom Status', status: 'green', labels: DEFAULT_LABELS }, [block.trafficLightData]);
  const labels = data.labels || DEFAULT_LABELS;

  const [isEditingLabels, setIsEditingLabels] = useState(false);

  const persist = (updates: Partial<TrafficLightData>) => {
    onUpdateBlock({ ...block, trafficLightData: { ...data, ...updates } });
  };

  return (
    <div className={`w-full rounded-2xl border border-slate-800 bg-slate-950 shadow-xl overflow-hidden ${isFullscreen ? 'h-full rounded-none flex flex-col' : ''}`}>
      <div className="bg-gradient-to-r from-slate-800 to-slate-900 text-white p-4 flex items-center justify-between gap-3 flex-wrap shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
            <TrafficCone className="w-4.5 h-4.5 text-amber-400" />
          </div>
          <div>
            <span className="text-xs font-black uppercase tracking-wide text-slate-400 block leading-tight">Traffic Light</span>
            <span className="text-sm font-bold">{data.title || 'Classroom Status'}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {isTeacherMode && (
            <button
              type="button"
              onClick={() => setIsEditingLabels((v) => !v)}
              className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 cursor-pointer transition-colors"
              title="Edit labels"
            >
              <Pencil className="w-4 h-4" />
            </button>
          )}
          <button
            type="button"
            onClick={() => setIsFullscreen?.(!isFullscreen)}
            className="p-1.5 rounded-xl bg-white/10 hover:bg-white/20 cursor-pointer transition-colors"
            title={isFullscreen ? 'Exit fullscreen' : 'Show fullscreen'}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      {isTeacherMode && isEditingLabels && (
        <div className="p-4 border-b border-slate-800 bg-slate-900/60 space-y-2">
          {(['red', 'amber', 'green'] as const).map((id) => (
            <div key={id} className="flex items-center gap-2">
              <span className={`w-3 h-3 rounded-full shrink-0 ${id === 'red' ? 'bg-rose-500' : id === 'amber' ? 'bg-amber-400' : 'bg-emerald-500'}`} />
              <input
                type="text"
                value={labels[id]}
                onChange={(e) => persist({ labels: { ...labels, [id]: e.target.value } })}
                className="flex-1 text-xs font-semibold bg-slate-950 border border-slate-700 text-white rounded-lg px-2.5 py-1.5 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>
          ))}
        </div>
      )}

      <div className="flex-1 flex flex-col items-center justify-center gap-6 py-10 px-6">
        <div className="bg-slate-900 rounded-[2rem] border-4 border-slate-800 p-5 flex flex-col gap-5 shadow-2xl">
          {LIGHTS.map((light) => {
            const isActive = data.status === light.id;
            return (
              <button
                key={light.id}
                type="button"
                disabled={!isTeacherMode}
                onClick={() => persist({ status: light.id })}
                className={`rounded-full transition-all ${isFullscreen ? 'w-40 h-40 sm:w-52 sm:h-52' : 'w-20 h-20 sm:w-24 sm:h-24'} ${
                  isActive ? `${light.on} ring-4 ring-offset-4 ring-offset-slate-900 ${light.ring}` : `${light.off} opacity-40`
                } ${isTeacherMode ? 'cursor-pointer hover:opacity-100' : 'cursor-default'}`}
                title={isTeacherMode ? `Set to ${labels[light.id]}` : undefined}
              />
            );
          })}
        </div>

        <div className={`text-center font-black text-white ${isFullscreen ? 'text-4xl sm:text-5xl' : 'text-xl'}`}>
          {labels[data.status]}
        </div>
      </div>
    </div>
  );
}
