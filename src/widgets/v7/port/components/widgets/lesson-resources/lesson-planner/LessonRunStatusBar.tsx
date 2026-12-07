/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Play, Pause, SkipForward, StopCircle } from 'lucide-react';
import { LessonPlannerPhase } from '../../../../types';
import { parseTimingToSeconds, formatMMSS } from './lessonPlannerTiming';

interface LessonRunStatusBarProps {
  phases: LessonPlannerPhase[];
  runPhaseIndex: number;
  runElapsedSec: number;
  isPaused: boolean;
  onPause: () => void;
  onResume: () => void;
  onSkip: () => void;
  onStop: () => void;
}

// Sticky status bar shown while a lesson is live: current phase, countdown,
// overall progress, and pacing controls.
export function LessonRunStatusBar({
  phases,
  runPhaseIndex,
  runElapsedSec,
  isPaused,
  onPause,
  onResume,
  onSkip,
  onStop,
}: LessonRunStatusBarProps) {
  const currentPhase = phases[runPhaseIndex];
  if (!currentPhase) return null;

  const duration = parseTimingToSeconds(currentPhase.timing);
  const remaining = Math.max(duration - runElapsedSec, 0);
  const totalDuration = phases.reduce((sum, p) => sum + parseTimingToSeconds(p.timing), 0);
  const elapsedBeforeCurrent = phases.slice(0, runPhaseIndex).reduce((sum, p) => sum + parseTimingToSeconds(p.timing), 0);
  const overallElapsed = elapsedBeforeCurrent + runElapsedSec;
  const overallPct = totalDuration > 0 ? Math.min((overallElapsed / totalDuration) * 100, 100) : 0;
  const phasePct = duration > 0 ? Math.min((runElapsedSec / duration) * 100, 100) : 0;

  return (
    <div className="sticky top-0 z-20 bg-emerald-950/95 backdrop-blur-md border-b border-emerald-500/40 px-4 sm:px-6 py-3 space-y-2 shadow-lg">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="relative flex h-2.5 w-2.5 shrink-0">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
            <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500" />
          </span>
          <div>
            <span className="text-[10px] font-black text-emerald-300 uppercase tracking-widest">
              Now Running &bull; Phase {runPhaseIndex + 1} of {phases.length}{isPaused ? ' — Paused' : ''}
            </span>
            <div className="text-sm font-black text-white">{currentPhase.phaseName}</div>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-right">
            <div className="text-[10px] font-bold text-emerald-300/80 uppercase tracking-wider">Time Left in Phase</div>
            <div className={`text-xl font-black font-mono ${remaining <= 10 ? 'text-rose-400 animate-pulse' : 'text-white'}`}>
              {formatMMSS(remaining)}
            </div>
          </div>
          <div className="flex items-center gap-1.5">
            {isPaused ? (
              <button onClick={onResume} className="p-2 bg-emerald-500 hover:bg-emerald-400 text-slate-950 rounded-xl cursor-pointer" title="Resume">
                <Play className="w-4 h-4" />
              </button>
            ) : (
              <button onClick={onPause} className="p-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl cursor-pointer" title="Pause">
                <Pause className="w-4 h-4" />
              </button>
            )}
            <button onClick={onSkip} className="p-2 bg-slate-800 hover:bg-slate-700 text-white rounded-xl cursor-pointer" title="Skip to next phase">
              <SkipForward className="w-4 h-4" />
            </button>
            <button onClick={onStop} className="p-2 bg-rose-600/80 hover:bg-rose-600 text-white rounded-xl cursor-pointer" title="Stop lesson run">
              <StopCircle className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      <div className="space-y-1">
        <div className="h-1.5 bg-emerald-950 rounded-full overflow-hidden border border-emerald-900">
          <div className="h-full bg-emerald-400 transition-all duration-1000 ease-linear" style={{ width: `${phasePct}%` }} />
        </div>
        <div className="flex items-center justify-between text-[9px] font-bold text-emerald-400/70 uppercase tracking-wider">
          <span>Lesson Progress</span>
          <span>{formatMMSS(overallElapsed)} / {formatMMSS(totalDuration)}</span>
        </div>
        <div className="h-1 bg-slate-800 rounded-full overflow-hidden">
          <div className="h-full bg-emerald-600 transition-all duration-1000 ease-linear" style={{ width: `${overallPct}%` }} />
        </div>
      </div>
    </div>
  );
}
