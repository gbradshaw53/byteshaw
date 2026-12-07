/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useMemo, useState } from 'react';
import { Timer, Play, Pause, RotateCcw, Maximize2, Minimize2, Volume2 } from 'lucide-react';
import { CurriculumBlock, ClassroomTimerData } from '../../../types';

interface ClassroomTimerBlockProps {
  block: CurriculumBlock;
  isTeacherMode: boolean;
  onUpdateBlock: (updatedBlock: CurriculumBlock) => void;
  /** The app's REAL fullscreen state (InteractiveBlock.tsx) — see
   * TrafficLightBlock.tsx's identical prop for why this widget's own
   * previous local isFullscreen state + `fixed inset-0` rendered trapped
   * inside InteractiveBlock's animated card wrapper instead of actually
   * covering the viewport. */
  isFullscreen?: boolean;
  setIsFullscreen?: (val: boolean) => void;
}

const PRESETS = [
  { label: '1 min', seconds: 60 },
  { label: '3 min', seconds: 180 },
  { label: '5 min', seconds: 300 },
  { label: '10 min', seconds: 600 },
  { label: '20 min', seconds: 1200 },
];

function formatClock(totalSeconds: number): string {
  const s = Math.max(0, Math.round(totalSeconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const sec = s % 60;
  const mm = h > 0 ? String(m).padStart(2, '0') : String(m);
  const ss = String(sec).padStart(2, '0');
  return h > 0 ? `${h}:${mm}:${ss}` : `${mm}:${ss}`;
}

/** Derives elapsed-since-start (seconds) from an absolute startedAt
 * timestamp rather than a per-client interval count, so the timer reads
 * correctly even right after a reload while still running — same
 * approach as the Whiteboard Session's shared timer. */
function elapsedSince(startedAt?: string): number {
  if (!startedAt) return 0;
  return Math.max(0, (Date.now() - new Date(startedAt).getTime()) / 1000);
}

/** A big, fullscreen-friendly countdown/stopwatch for the front of the
 * room — flashes and beeps once when a countdown reaches zero. */
export function ClassroomTimerBlock({ block, isTeacherMode, onUpdateBlock, isFullscreen = false, setIsFullscreen }: ClassroomTimerBlockProps) {
  const data: ClassroomTimerData = useMemo(() => block.classroomTimerData || { title: 'Classroom Timer', mode: 'countdown', durationSeconds: 300, isRunning: false, bankedSeconds: 0 }, [block.classroomTimerData]);

  const [, forceTick] = useState(0);
  const [hasAlerted, setHasAlerted] = useState(false);

  const persist = (updates: Partial<ClassroomTimerData>) => {
    onUpdateBlock({ ...block, classroomTimerData: { ...data, ...updates } });
  };

  // Re-render every second while running so the displayed clock ticks —
  // the actual value is always freshly derived, never drifting.
  useEffect(() => {
    if (!data.isRunning) return;
    const interval = setInterval(() => forceTick((t) => t + 1), 1000);
    return () => clearInterval(interval);
  }, [data.isRunning]);

  const totalElapsed = (data.bankedSeconds || 0) + (data.isRunning ? elapsedSince(data.startedAt) : 0);
  const remaining = data.mode === 'countdown' ? Math.max(0, data.durationSeconds - totalElapsed) : totalElapsed;
  const isDone = data.mode === 'countdown' && remaining <= 0;

  useEffect(() => {
    if (isDone && data.isRunning && !hasAlerted) {
      setHasAlerted(true);
      persist({ isRunning: false, bankedSeconds: data.durationSeconds, startedAt: undefined });
      try {
        // A short two-tone beep — no audio asset needed, works offline.
        const AudioCtx = (window as any).AudioContext || (window as any).webkitAudioContext;
        if (AudioCtx) {
          const ctx = new AudioCtx();
          [880, 660].forEach((freq, i) => {
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.frequency.value = freq;
            osc.connect(gain);
            gain.connect(ctx.destination);
            gain.gain.setValueAtTime(0.15, ctx.currentTime + i * 0.35);
            gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + i * 0.35 + 0.3);
            osc.start(ctx.currentTime + i * 0.35);
            osc.stop(ctx.currentTime + i * 0.35 + 0.3);
          });
        }
      } catch { /* audio unsupported/blocked — visual pulse still shows */ }
    }
    if (!isDone) setHasAlerted(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isDone, data.isRunning]);

  const handleStart = () => persist({ isRunning: true, startedAt: new Date().toISOString() });
  const handlePause = () => persist({ isRunning: false, bankedSeconds: totalElapsed, startedAt: undefined });
  const handleReset = (newDuration?: number) => {
    setHasAlerted(false);
    persist({ isRunning: false, bankedSeconds: 0, startedAt: undefined, durationSeconds: newDuration ?? data.durationSeconds });
  };

  const clockDisplay = data.mode === 'countdown' ? formatClock(remaining) : formatClock(totalElapsed);

  const content = (
    <div className={`w-full rounded-2xl border overflow-hidden shadow-xl ${
      isDone ? 'border-rose-400 dark:border-rose-600' : 'border-slate-300 dark:border-slate-700'
    } bg-white dark:bg-slate-900 ${isFullscreen ? 'h-full rounded-none flex flex-col' : ''}`}>
      <div className="bg-gradient-to-r from-amber-500 to-orange-600 text-white p-4 flex items-center justify-between gap-3 flex-wrap shrink-0">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-white/15 flex items-center justify-center shrink-0">
            <Timer className="w-4.5 h-4.5" />
          </div>
          <div>
            <span className="text-xs font-black uppercase tracking-wide text-amber-100 block leading-tight">Classroom Timer</span>
            <span className="text-sm font-bold">{data.title || 'Classroom Timer'}</span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          {isTeacherMode && (
            <div className="flex items-center gap-1 bg-white/15 rounded-lg p-0.5">
              <button
                type="button"
                onClick={() => { setHasAlerted(false); onUpdateBlock({ ...block, classroomTimerData: { ...data, mode: 'countdown', isRunning: false, bankedSeconds: 0, startedAt: undefined } }); }}
                className={`px-2 py-1 rounded-md text-[11px] font-bold cursor-pointer transition-colors ${data.mode === 'countdown' ? 'bg-white/25' : ''}`}
                title="Countdown mode"
              >
                Countdown
              </button>
              <button
                type="button"
                onClick={() => { setHasAlerted(false); onUpdateBlock({ ...block, classroomTimerData: { ...data, mode: 'stopwatch', isRunning: false, bankedSeconds: 0, startedAt: undefined } }); }}
                className={`px-2 py-1 rounded-md text-[11px] font-bold cursor-pointer transition-colors ${data.mode === 'stopwatch' ? 'bg-white/25' : ''}`}
                title="Stopwatch mode"
              >
                Stopwatch
              </button>
            </div>
          )}
          <button
            type="button"
            onClick={() => setIsFullscreen?.(!isFullscreen)}
            className="p-1.5 rounded-xl bg-white/15 hover:bg-white/25 cursor-pointer transition-colors"
            title={isFullscreen ? 'Exit fullscreen' : 'Show fullscreen'}
          >
            {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
          </button>
        </div>
      </div>

      <div className={`flex-1 flex flex-col items-center justify-center gap-5 p-8 ${isDone ? 'bg-rose-50 dark:bg-rose-950/30 animate-pulse' : ''}`}>
        <div className={`font-mono font-black tabular-nums tracking-tight ${isFullscreen ? 'text-[18vw] leading-none' : 'text-6xl sm:text-7xl'} ${isDone ? 'text-rose-600 dark:text-rose-400' : 'text-slate-900 dark:text-white'}`}>
          {clockDisplay}
        </div>
        {isDone && (
          <div className="flex items-center gap-1.5 text-rose-600 dark:text-rose-400 font-black text-sm uppercase tracking-wider">
            <Volume2 className="w-4 h-4" /> Time's Up!
          </div>
        )}

        {isTeacherMode && (
          <>
            {data.mode === 'countdown' && !data.isRunning && totalElapsed === 0 && (
              <div className="flex flex-wrap items-center justify-center gap-2">
                {PRESETS.map((p) => (
                  <button
                    key={p.seconds}
                    type="button"
                    onClick={() => handleReset(p.seconds)}
                    className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-colors cursor-pointer ${
                      data.durationSeconds === p.seconds
                        ? 'bg-amber-500 border-amber-400 text-slate-950'
                        : 'bg-slate-100 dark:bg-slate-800 border-slate-200 dark:border-slate-700 text-slate-600 dark:text-slate-300 hover:bg-slate-200 dark:hover:bg-slate-700'
                    }`}
                  >
                    {p.label}
                  </button>
                ))}
              </div>
            )}

            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => (data.isRunning ? handlePause() : handleStart())}
                disabled={isDone}
                className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-amber-500 to-orange-600 hover:from-amber-400 hover:to-orange-500 disabled:opacity-50 text-white rounded-2xl text-sm font-black shadow-lg cursor-pointer transition-all"
              >
                {data.isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                {data.isRunning ? 'Pause' : 'Start'}
              </button>
              <button
                type="button"
                onClick={() => handleReset()}
                className="inline-flex items-center gap-1.5 px-3.5 py-3 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-600 dark:text-slate-300 rounded-2xl text-xs font-bold cursor-pointer transition-colors"
              >
                <RotateCcw className="w-3.5 h-3.5" /> Reset
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );

  return content;
}
