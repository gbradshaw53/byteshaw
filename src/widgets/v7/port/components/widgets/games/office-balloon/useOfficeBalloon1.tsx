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
import { sfx, type Projectile, type Balloon, type FurryMonster, type Particle, type OfficeBalloonQuestWidgetProps } from './officeBalloonEngine';

export function useOfficeBalloon1({ block, onStudentScoreChange, isFullscreen, setIsFullscreen }: OfficeBalloonQuestWidgetProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const containerRef = useRef<HTMLDivElement | null>(null);

  // Game High-Level States
  const [gameState, setGameState] = useState<'menu' | 'playing' | 'question' | 'levelup' | 'gameover' | 'victory'>('menu');
  const [level, setLevel] = useState<number>(1);
  const [score, setScore] = useState<number>(0);
  const [streak, setStreak] = useState<number>(0);
  const [bestStreak, setBestStreak] = useState<number>(0);
  const [highScore, setHighScore] = useState<number>(() => {
    return Number(localStorage.getItem('cs_office_balloon_high_score') || 0);
  });
  const [soundOn, setSoundOn] = useState<boolean>(true);

  // Active Question Modal State
  const [currentQuestion, setCurrentQuestion] = useState<BalloonQuestion | null>(null);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [questionFeedback, setQuestionFeedback] = useState<{ isCorrect: boolean; show: boolean } | null>(null);

  // Game Level Config
  const [balloonsPoppedInLevel, setBalloonsPoppedInLevel] = useState<number>(0);
  const BALLOONS_TO_NEXT_LEVEL = 4; // 4 popped balloons to advance level

  // Game Engine Mutable State Refs (for smooth 60fps canvas loop)
  const engineRef = useRef({
    playerX: 400,
    playerY: 450,
    playerSpeed: 7,
    movingLeft: false,
    movingRight: false,
    shooting: false,
    lastShootTime: 0,
    projectiles: [] as Projectile[],
    balloons: [] as Balloon[],
    monsters: [] as FurryMonster[],
    particles: [] as Particle[],
    nextBalloonId: 1,
    nextMonsterId: 1,
    lastBalloonSpawn: 0,
    animFrame: 0,
    canvasWidth: 800,
    canvasHeight: 500,
  });

  // Toggle Sound FX
  const handleToggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    sfx.enabled = next;
  };

  // Start / Restart Game
  const startGame = (startLevel = 1) => {
    setLevel(startLevel);
    setScore(0);
    setStreak(0);
    setBalloonsPoppedInLevel(0);
    setCurrentQuestion(null);
    setSelectedOption(null);
    setQuestionFeedback(null);

    const eng = engineRef.current;
    eng.projectiles = [];
    eng.balloons = [];
    eng.particles = [];
    eng.monsters = [];
    eng.playerX = eng.canvasWidth / 2;

    // Spawn initial furry monsters based on level
    spawnMonstersForLevel(startLevel);

    setGameState('playing');
  };

  const spawnMonstersForLevel = (lvl: number) => {
    const eng = engineRef.current;
    eng.monsters = [];
    const monsterCount = Math.min(lvl, 4); // 1 to 4 monsters
    const colors = ['#ec4899', '#8b5cf6', '#06b6d4', '#f59e0b'];

    for (let i = 0; i < monsterCount; i++) {
      eng.monsters.push({
        id: eng.nextMonsterId++,
        x: 100 + (i * 180) % (eng.canvasWidth - 200),
        y: 120 + (i * 50) % 180,
        vx: (i % 2 === 0 ? 1 : -1) * (1.2 + lvl * 0.3),
        vy: (Math.random() - 0.5) * 0.8,
        width: 48,
        height: 44,
        color: colors[i % colors.length],
        eyeOffset: 0,
        blinkTimer: Math.random() * 100,
        hairSpikes: 12,
      });
    }
  };

  // Spawn Balloons
  const spawnBalloon = () => {
    const eng = engineRef.current;
    if (eng.balloons.length >= 5) return;

    const balloonTypes: { category: 'office' | 'files' | 'security'; label: string; color: string }[] = [
      { category: 'office', label: 'Word / Docs', color: '#3b82f6' },
      { category: 'office', label: 'Excel / Sheets', color: '#10b981' },
      { category: 'office', label: 'PowerPoint', color: '#f97316' },
      { category: 'files', label: '.docx / .pdf', color: '#8b5cf6' },
      { category: 'files', label: 'Folder Tree', color: '#06b6d4' },
      { category: 'files', label: '3-2-1 Backup', color: '#eab308' },
      { category: 'security', label: 'Password Safe', color: '#ef4444' },
      { category: 'security', label: '2FA Shield', color: '#ec4899' },
      { category: 'security', label: 'Phish Guard', color: '#6366f1' },
    ];

    const pick = balloonTypes[Math.floor(Math.random() * balloonTypes.length)];
    const radius = 24;
    const x = radius + Math.random() * (eng.canvasWidth - radius * 2);
    const y = eng.canvasHeight + radius;
    const vy = -(0.8 + level * 0.25 + Math.random() * 0.4);
    const vx = (Math.random() - 0.5) * 0.6;

    eng.balloons.push({
      id: eng.nextBalloonId++,
      x,
      y,
      vx,
      vy,
      radius,
      color: pick.color,
      category: pick.category,
      label: pick.label,
      wobble: Math.random() * Math.PI * 2,
      wobbleSpeed: 0.04 + Math.random() * 0.03,
    });
  };

  // Particle Explosions
  const createConfetti = (x: number, y: number, color: string) => {
    const eng = engineRef.current;
    for (let i = 0; i < 24; i++) {
      const angle = (Math.PI * 2 * i) / 24 + (Math.random() - 0.5);
      const speed = 2 + Math.random() * 4.5;
      eng.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        radius: 2 + Math.random() * 3,
        color: i % 2 === 0 ? color : '#facc15',
        alpha: 1,
        life: 0,
        maxLife: 30 + Math.random() * 20,
      });
    }
  };

  // Fire Projectile
  const fireProjectile = useCallback(() => {
    const eng = engineRef.current;
    const now = Date.now();
    if (now - eng.lastShootTime < 220) return; // Fire rate limiter

    eng.lastShootTime = now;
    sfx.playLaser();

    eng.projectiles.push({
      x: eng.playerX,
      y: eng.playerY - 20,
      vx: 0,
      vy: -11,
      radius: 4,
      color: '#38bdf8',
    });
  }, []);

  // Keyboard Handlers
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (gameState !== 'playing') return;
      const eng = engineRef.current;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        eng.movingLeft = true;
      }
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        eng.movingRight = true;
      }
      if (e.key === ' ' || e.key === 'ArrowUp' || e.key === 'w' || e.key === 'W') {
        e.preventDefault();
        fireProjectile();
      }
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      const eng = engineRef.current;
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        eng.movingLeft = false;
      }
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        eng.movingRight = false;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('keyup', handleKeyUp);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('keyup', handleKeyUp);
    };
  }, [gameState, fireProjectile]);

  // Main Canvas 60fps Loop
  return { block, onStudentScoreChange, isFullscreen, setIsFullscreen, canvasRef, containerRef, gameState, setGameState, level, setLevel, score, setScore, streak, setStreak, bestStreak, setBestStreak, highScore, setHighScore, soundOn, setSoundOn, currentQuestion, setCurrentQuestion, selectedOption, setSelectedOption, questionFeedback, setQuestionFeedback, balloonsPoppedInLevel, setBalloonsPoppedInLevel, BALLOONS_TO_NEXT_LEVEL, engineRef, handleToggleSound, startGame, spawnMonstersForLevel, spawnBalloon, createConfetti, fireProjectile };
}

export type OfficeBalloon1State = ReturnType<typeof useOfficeBalloon1>;
