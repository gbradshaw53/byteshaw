/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Gamepad2, 
  Sparkles, 
  RotateCcw, 
  Volume2, 
  VolumeX, 
  Trophy, 
  Flame, 
  ShieldCheck, 
  FileText, 
  FileSpreadsheet, 
  Presentation, 
  Folder, 
  Lock, 
  Cloud, 
  CheckCircle2, 
  XCircle, 
  ChevronRight, 
  Maximize2, 
  Minimize2, 
  Zap,
  Info
} from 'lucide-react';
import { CurriculumBlock } from '../../../../types';
import { BALLOON_QUESTIONS, BalloonQuestion } from './officeBalloonQuestions';
import { useOfficeBalloon1 } from './useOfficeBalloon1';
import { useOfficeBalloon2 } from './useOfficeBalloon2';
import { useOfficeBalloon3 } from './useOfficeBalloon3';
import { type Balloon, type OfficeBalloonQuestWidgetProps } from './officeBalloonEngine';
import { OfficeBalloonStage } from './OfficeBalloonStage';


export function OfficeBalloonQuestWidget({
  block,
  onStudentScoreChange,
  isFullscreen,
  setIsFullscreen
}: OfficeBalloonQuestWidgetProps) {
  const s1 = useOfficeBalloon1({ block, onStudentScoreChange, isFullscreen, setIsFullscreen });
  const s2 = useOfficeBalloon2(s1);
  const s = useOfficeBalloon3(s2);
  const { containerRef, soundOn, handleToggleSound, startGame } = s;
  return (
    <div
      ref={containerRef}
      className={`w-full bg-slate-950 text-slate-100 rounded-2xl border border-slate-800 shadow-2xl overflow-hidden font-sans select-none ${
        isFullscreen ? 'fixed inset-0 z-50 rounded-none' : ''
      }`}
    >
      {/* Top Header Bar */}
      <div className="p-4 bg-gradient-to-r from-slate-900 via-indigo-950/70 to-slate-900 border-b border-slate-800 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-gradient-to-tr from-pink-600 via-purple-600 to-indigo-600 text-white shadow-lg shadow-indigo-500/20">
            <Gamepad2 className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h2 className="text-base font-bold text-white tracking-tight">
                Cyber Balloon Quest: Office & Security
              </h2>
              <span className="px-2 py-0.5 rounded-full bg-indigo-500/20 text-indigo-300 text-[10px] font-bold border border-indigo-500/30">
                Year 7 Digital Skills
              </span>
            </div>
            <p className="text-xs text-slate-400 mt-0.5">
              Pop balloons • Answer Office & Cyber Security Questions • Evade Furry Monsters!
            </p>
          </div>
        </div>

        {/* HUD Controls */}
        <div className="flex items-center gap-3">
          <button
            onClick={handleToggleSound}
            className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition"
            title={soundOn ? 'Mute Sound' : 'Enable Sound'}
          >
            {soundOn ? <Volume2 className="w-4 h-4 text-emerald-400" /> : <VolumeX className="w-4 h-4 text-rose-400" />}
          </button>

          {setIsFullscreen && (
            <button
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="p-2 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 transition"
              title={isFullscreen ? 'Exit Fullscreen' : 'Fullscreen'}
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          )}
        </div>
      </div>

      {/* Main Game Stage */}
      <div className="relative p-4 md:p-6 flex flex-col items-center justify-center bg-slate-950">
        <OfficeBalloonStage s={s} />
        {/* Bottom Classroom Controls Guide */}
        <div className="w-full max-w-4xl mt-4 p-3.5 rounded-xl bg-slate-900/80 border border-slate-800 flex flex-wrap items-center justify-between gap-3 text-xs text-slate-400">
          <div className="flex items-center gap-2">
            <Info className="w-4 h-4 text-indigo-400 shrink-0" />
            <span>
              <strong>Controls:</strong> Arrow keys / <strong>A-D</strong> (Move) • <strong>Spacebar / Click</strong> (Fire Laser) • Pop balloons to trigger quiz questions.
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => startGame(1)}
              className="px-3 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-[11px] font-semibold transition"
            >
              Restart Level 1
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
