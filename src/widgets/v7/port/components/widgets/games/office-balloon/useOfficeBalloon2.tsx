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
import type { OfficeBalloon1State } from './useOfficeBalloon1';
import { sfx, type Balloon } from './officeBalloonEngine';

export function useOfficeBalloon2(prev: OfficeBalloon1State) {
  const { onStudentScoreChange, canvasRef, gameState, setGameState, level, setLevel, score, setScore, streak, setStreak, bestStreak, setBestStreak, highScore, setHighScore, currentQuestion, setCurrentQuestion, selectedOption, setSelectedOption, setQuestionFeedback, balloonsPoppedInLevel, setBalloonsPoppedInLevel, BALLOONS_TO_NEXT_LEVEL, engineRef, spawnMonstersForLevel, fireProjectile } = prev;
  const triggerQuestionForBalloon = (b: Balloon) => {
    // Filter questions by level & category
    const matchingQuestions = BALLOON_QUESTIONS.filter(
      (q) => q.level === level && (q.category === b.category || Math.random() > 0.4)
    );

    const questionPool = matchingQuestions.length > 0 ? matchingQuestions : BALLOON_QUESTIONS;
    const q = questionPool[Math.floor(Math.random() * questionPool.length)];

    setCurrentQuestion(q);
    setSelectedOption(null);
    setQuestionFeedback(null);
    setGameState('question');
  };

  // Handle Question Answer Selection
  const handleAnswerQuestion = (optIdx: number) => {
    if (!currentQuestion || selectedOption !== null) return;
    setSelectedOption(optIdx);

    const isCorrect = optIdx === currentQuestion.correctAnswer;
    setQuestionFeedback({ isCorrect, show: true });

    if (isCorrect) {
      sfx.playCorrect();
      const streakMultiplier = 1 + streak * 0.5; // +50% per streak count
      const gainedScore = Math.round(currentQuestion.points * streakMultiplier);

      const nextScore = score + gainedScore;
      const nextStreak = streak + 1;
      const nextPopped = balloonsPoppedInLevel + 1;

      setScore(nextScore);
      setStreak(nextStreak);
      if (nextStreak > bestStreak) setBestStreak(nextStreak);

      if (nextScore > highScore) {
        setHighScore(nextScore);
        localStorage.setItem('cs_office_balloon_high_score', String(nextScore));
      }

      // Award student XP points
      if (onStudentScoreChange) {
        onStudentScoreChange(Math.round(gainedScore / 10));
      }

      setBalloonsPoppedInLevel(nextPopped);

      // Check level up condition
      setTimeout(() => {
        if (nextPopped >= BALLOONS_TO_NEXT_LEVEL) {
          if (level >= 5) {
            // Victory!
            sfx.playLevelUp();
            setGameState('victory');
          } else {
            // Advance to next level
            sfx.playLevelUp();
            setLevel((prev) => prev + 1);
            setBalloonsPoppedInLevel(0);
            spawnMonstersForLevel(level + 1);
            setGameState('levelup');
          }
        } else {
          setGameState('playing');
        }
      }, 1600);
    } else {
      sfx.playWrong();
      setStreak(0); // Reset combo streak

      setTimeout(() => {
        setGameState('playing');
      }, 2500);
    }
  };

  // Canvas Touch & Click Shooting
  const handleCanvasClick = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (gameState !== 'playing') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const clickX = ((e.clientX - rect.left) / rect.width) * engineRef.current.canvasWidth;
    engineRef.current.playerX = clickX;
    fireProjectile();
  };

  const handleCanvasMouseMove = (e: React.MouseEvent<HTMLCanvasElement>) => {
    if (gameState !== 'playing') return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const moveX = ((e.clientX - rect.left) / rect.width) * engineRef.current.canvasWidth;
    engineRef.current.playerX = Math.max(30, Math.min(engineRef.current.canvasWidth - 30, moveX));
  };

  return { ...prev, triggerQuestionForBalloon, handleAnswerQuestion, handleCanvasClick, handleCanvasMouseMove };
}

export type OfficeBalloon2State = ReturnType<typeof useOfficeBalloon2>;
