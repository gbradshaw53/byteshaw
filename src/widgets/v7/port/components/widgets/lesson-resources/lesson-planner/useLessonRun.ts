/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useRef, useState } from 'react';
import { LessonPlannerPhase } from '../../../../types';
import { parseTimingToSeconds } from './lessonPlannerTiming';

interface UseLessonRunParams {
  phases: LessonPlannerPhase[];
  onPhaseChange: (phaseId: string) => void;
  onRunStart: () => void;
}

// Drives the "Run Lesson" live pacing timer: walks through each phase using its
// "timing" field, beeping via the Web Audio API and reporting the active phase
// so the caller can highlight it, until the final phase's time elapses.
export function useLessonRun({ phases, onPhaseChange, onRunStart }: UseLessonRunParams) {
  const [isRunning, setIsRunning] = useState(false);
  const [isPaused, setIsPaused] = useState(false);
  const [runPhaseIndex, setRunPhaseIndex] = useState(0);
  const [runElapsedSec, setRunElapsedSec] = useState(0);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const phaseCardRefs = useRef<Record<string, HTMLDivElement | null>>({});

  useEffect(() => {
    return () => {
      audioCtxRef.current?.close().catch(() => {});
    };
  }, []);

  const getAudioCtx = (): AudioContext | null => {
    try {
      if (!audioCtxRef.current) {
        const AudioCtxCtor = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtxCtor) return null;
        audioCtxRef.current = new AudioCtxCtor();
      }
      if (audioCtxRef.current.state === 'suspended') {
        audioCtxRef.current.resume();
      }
      return audioCtxRef.current;
    } catch {
      return null;
    }
  };

  const playTone = (frequency: number, durationMs: number, delayMs = 0) => {
    const ctx = getAudioCtx();
    if (!ctx) return;
    setTimeout(() => {
      try {
        const oscillator = ctx.createOscillator();
        const gain = ctx.createGain();
        oscillator.type = 'sine';
        oscillator.frequency.value = frequency;
        gain.gain.setValueAtTime(0.0001, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.3, ctx.currentTime + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + durationMs / 1000);
        oscillator.connect(gain);
        gain.connect(ctx.destination);
        oscillator.start();
        oscillator.stop(ctx.currentTime + durationMs / 1000 + 0.05);
      } catch {
        // Web Audio unavailable/blocked — the phase highlight still conveys the alert visually.
      }
    }, delayMs);
  };

  const playPhaseChangeBeep = () => {
    playTone(880, 180, 0);
    playTone(880, 180, 260);
  };

  const playLessonCompleteChime = () => {
    playTone(660, 200, 0);
    playTone(880, 200, 220);
    playTone(1100, 320, 440);
  };

  // Tick the running phase's elapsed time once per second while active and unpaused.
  useEffect(() => {
    if (!isRunning || isPaused) return;
    const id = setInterval(() => setRunElapsedSec((prev) => prev + 1), 1000);
    return () => clearInterval(id);
  }, [isRunning, isPaused]);

  // Detect when the active phase's time is up: beep and advance, or finish the run.
  useEffect(() => {
    if (!isRunning) return;
    const currentPhase = phases[runPhaseIndex];
    if (!currentPhase) return;
    const duration = parseTimingToSeconds(currentPhase.timing);
    if (runElapsedSec < duration) return;

    if (runPhaseIndex < phases.length - 1) {
      playPhaseChangeBeep();
      const nextIndex = runPhaseIndex + 1;
      setRunPhaseIndex(nextIndex);
      setRunElapsedSec(0);
      onPhaseChange(phases[nextIndex].id);
    } else {
      playLessonCompleteChime();
      setIsRunning(false);
      setIsPaused(false);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [runElapsedSec, isRunning, runPhaseIndex, phases]);

  // Keep the active phase's card scrolled into view as the run progresses.
  useEffect(() => {
    if (!isRunning) return;
    const activePhase = phases[runPhaseIndex];
    if (activePhase) {
      phaseCardRefs.current[activePhase.id]?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  }, [runPhaseIndex, isRunning, phases]);

  const startRun = () => {
    if (phases.length === 0) return;
    getAudioCtx(); // Unlock audio playback while still inside this click's user gesture.
    setRunPhaseIndex(0);
    setRunElapsedSec(0);
    setIsRunning(true);
    setIsPaused(false);
    onRunStart();
    onPhaseChange(phases[0].id);
  };

  const pauseRun = () => setIsPaused(true);
  const resumeRun = () => setIsPaused(false);

  const stopRun = () => {
    setIsRunning(false);
    setIsPaused(false);
    setRunPhaseIndex(0);
    setRunElapsedSec(0);
  };

  const skipToNextPhase = () => {
    if (runPhaseIndex >= phases.length - 1) {
      playLessonCompleteChime();
      setIsRunning(false);
      setIsPaused(false);
      return;
    }
    const nextIndex = runPhaseIndex + 1;
    setRunPhaseIndex(nextIndex);
    setRunElapsedSec(0);
    onPhaseChange(phases[nextIndex].id);
  };

  return {
    isRunning,
    isPaused,
    runPhaseIndex,
    runElapsedSec,
    phaseCardRefs,
    startRun,
    pauseRun,
    resumeRun,
    stopRun,
    skipToNextPhase,
  };
}

export type UseLessonRunReturn = ReturnType<typeof useLessonRun>;
