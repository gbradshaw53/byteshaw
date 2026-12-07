// Split out of OfficeBalloonQuestWidget.tsx (copied from CompshawV7) to keep files under 500 lines.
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
import type { OfficeBalloonState } from './useOfficeBalloon3';
import { type Balloon } from './officeBalloonEngine';

export function OfficeBalloonStage({ s }: { s: OfficeBalloonState }) {
  const { block, canvasRef, gameState, setGameState, level, score, streak, bestStreak, highScore, currentQuestion, selectedOption, questionFeedback, startGame, handleAnswerQuestion, handleCanvasClick, handleCanvasMouseMove } = s;
  return (
    <>
        {/* Game Stats HUD Banner */}
        <div className="w-full max-w-4xl grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
          <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-indigo-500/20 text-indigo-400">
              <Trophy className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Score</span>
              <div className="text-base font-black text-indigo-300 font-mono">{score}</div>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-pink-500/20 text-pink-400">
              <Flame className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Streak Combo</span>
              <div className="text-base font-black text-pink-300 font-mono">{streak}x ({streak > 0 ? `+${streak * 50}%` : '1x'})</div>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-emerald-500/20 text-emerald-400">
              <Zap className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Level</span>
              <div className="text-base font-black text-emerald-300 font-mono">Level {level} / 5</div>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-slate-900/90 border border-slate-800 flex items-center gap-3">
            <div className="p-2 rounded-lg bg-amber-500/20 text-amber-400">
              <ShieldCheck className="w-4 h-4" />
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">High Score</span>
              <div className="text-base font-black text-amber-300 font-mono">{highScore}</div>
            </div>
          </div>
        </div>

        {/* Canvas Game Arena */}
        <div className="relative w-full max-w-4xl aspect-[16/10] bg-slate-900 rounded-2xl overflow-hidden border-2 border-indigo-500/30 shadow-2xl">
          <canvas
            ref={canvasRef}
            width={800}
            height={500}
            onClick={handleCanvasClick}
            onMouseMove={handleCanvasMouseMove}
            className="w-full h-full block cursor-crosshair"
          />

          {/* OVERLAY: START MENU */}
          {gameState === 'menu' && (
            <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center space-y-5 animate-fadeIn">
              <div className="p-4 rounded-2xl bg-gradient-to-tr from-pink-600 via-indigo-600 to-purple-600 text-white shadow-2xl shadow-indigo-500/30 animate-bounce">
                <Gamepad2 className="w-12 h-12" />
              </div>

              <div className="space-y-1">
                <h3 className="text-2xl md:text-3xl font-black tracking-tight text-white">
                  Cyber Balloon Quest
                </h3>
                <p className="text-xs md:text-sm text-slate-300 max-w-md mx-auto">
                  Year 7 Office Applications, File Management & Cyber Security Challenge
                </p>
              </div>

              {/* Instructions Guide */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left max-w-lg w-full text-xs">
                <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                  <span className="text-pink-400 font-bold block mb-1">1. Move & Aim</span>
                  <p className="text-slate-400 text-[11px]">
                    Use <strong>Arrow Keys / A-D</strong> or mouse cursor to move the student hero.
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                  <span className="text-indigo-400 font-bold block mb-1">2. Pop & Answer</span>
                  <p className="text-slate-400 text-[11px]">
                    Press <strong>Spacebar</strong> or Click to fire lasers. Pop balloons to get quiz questions!
                  </p>
                </div>
                <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                  <span className="text-amber-400 font-bold block mb-1">3. Watch Furry Bugs!</span>
                  <p className="text-slate-400 text-[11px]">
                    Furry monsters bounce around and deflect your shots. Time your attacks carefully!
                  </p>
                </div>
              </div>

              <button
                onClick={() => startGame(1)}
                className="px-8 py-3.5 rounded-xl bg-gradient-to-r from-pink-600 via-indigo-600 to-purple-600 hover:from-pink-500 hover:to-purple-500 text-white font-bold text-sm shadow-xl shadow-indigo-600/30 transition transform hover:scale-105 active:scale-95 flex items-center gap-2"
              >
                <Sparkles className="w-4 h-4" />
                <span>Start Mission (Level 1)</span>
              </button>
            </div>
          )}

          {/* OVERLAY: QUESTION MODAL */}
          {gameState === 'question' && currentQuestion && (
            <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-20 animate-fadeIn">
              <div className="w-full max-w-lg p-5 md:p-6 rounded-2xl bg-slate-900 border border-indigo-500/50 shadow-2xl space-y-4">
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-pink-500/20 text-pink-300 text-xs font-bold border border-pink-500/30">
                      {currentQuestion.topic}
                    </span>
                    <span className="text-xs text-slate-400 font-mono">
                      Level {currentQuestion.level} • {currentQuestion.points} pts
                    </span>
                  </div>

                  {streak > 0 && (
                    <span className="text-xs font-bold text-amber-400 flex items-center gap-1">
                      <Flame className="w-3.5 h-3.5" />
                      {streak}x Combo Active!
                    </span>
                  )}
                </div>

                <h4 className="text-sm md:text-base font-bold text-white leading-snug">
                  {currentQuestion.question}
                </h4>

                {/* Option Buttons */}
                <div className="space-y-2">
                  {currentQuestion.options.map((opt, idx) => {
                    const isSelected = selectedOption === idx;
                    const isCorrect = idx === currentQuestion.correctAnswer;
                    let btnClass = 'bg-slate-950 hover:bg-slate-800 border-slate-800 text-slate-200';

                    if (selectedOption !== null) {
                      if (isCorrect) {
                        btnClass = 'bg-emerald-950/90 border-emerald-500 text-emerald-200 shadow-lg';
                      } else if (isSelected) {
                        btnClass = 'bg-rose-950/90 border-rose-500 text-rose-200 shadow-lg';
                      } else {
                        btnClass = 'bg-slate-950/50 border-slate-900 text-slate-500 opacity-50';
                      }
                    }

                    return (
                      <button
                        key={idx}
                        disabled={selectedOption !== null}
                        onClick={() => handleAnswerQuestion(idx)}
                        className={`w-full p-3 rounded-xl border text-left text-xs font-medium transition flex items-center justify-between gap-3 ${btnClass}`}
                      >
                        <span>{opt}</span>
                        {selectedOption !== null && isCorrect && <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />}
                        {selectedOption !== null && isSelected && !isCorrect && <XCircle className="w-4 h-4 text-rose-400 shrink-0" />}
                      </button>
                    );
                  })}
                </div>

                {/* Feedback Explanation */}
                {questionFeedback && questionFeedback.show && (
                  <div
                    className={`p-3 rounded-xl border text-xs leading-relaxed animate-fadeIn ${
                      questionFeedback.isCorrect
                        ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-300'
                        : 'bg-rose-950/60 border-rose-500/40 text-rose-300'
                    }`}
                  >
                    <strong>{questionFeedback.isCorrect ? '✓ Correct Answer!' : '✗ Not quite!'}</strong>{' '}
                    {currentQuestion.explanation}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* OVERLAY: LEVEL UP */}
          {gameState === 'levelup' && (
            <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center space-y-4 animate-fadeIn">
              <div className="p-4 rounded-2xl bg-gradient-to-tr from-emerald-500 to-indigo-600 text-white shadow-2xl shadow-emerald-500/30 animate-bounce">
                <Trophy className="w-10 h-10" />
              </div>

              <div className="space-y-1">
                <h3 className="text-2xl font-black text-white">Level Complete!</h3>
                <p className="text-xs text-slate-300">
                  Advancing to <strong>Level {level}</strong>! More balloons & furry guardian monsters ahead!
                </p>
              </div>

              <button
                onClick={() => setGameState('playing')}
                className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-lg transition flex items-center gap-1.5"
              >
                <span>Continue Level {level}</span>
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* OVERLAY: VICTORY */}
          {gameState === 'victory' && (
            <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center space-y-4 animate-fadeIn">
              <div className="p-4 rounded-2xl bg-gradient-to-tr from-amber-500 via-pink-500 to-indigo-600 text-white shadow-2xl shadow-amber-500/30 animate-bounce">
                <Trophy className="w-12 h-12" />
              </div>

              <div className="space-y-1">
                <h3 className="text-2xl md:text-3xl font-black text-white">
                  🎉 Master Cyber Defender!
                </h3>
                <p className="text-xs text-slate-300 max-w-sm mx-auto">
                  You conquered all 5 levels of Office Applications, File Organization, and Cyber Security!
                </p>
              </div>

              <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-xs font-mono space-y-1">
                <div>Final Score: <strong className="text-amber-300 text-sm">{score}</strong></div>
                <div>Best Combo Streak: <strong className="text-pink-300">{bestStreak}x</strong></div>
              </div>

              <button
                onClick={() => startGame(1)}
                className="px-6 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white font-bold text-xs shadow-lg transition flex items-center gap-1.5"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Play Again</span>
              </button>
            </div>
          )}
        </div>

    </>
  );
}
