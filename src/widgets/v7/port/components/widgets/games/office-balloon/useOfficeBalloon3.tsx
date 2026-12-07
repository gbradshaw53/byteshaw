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
import type { OfficeBalloon2State } from './useOfficeBalloon2';
import { sfx, type Projectile, type Balloon } from './officeBalloonEngine';

export function useOfficeBalloon3(prev: OfficeBalloon2State) {
  const { canvasRef, gameState, level, engineRef, spawnBalloon, createConfetti, triggerQuestionForBalloon } = prev;
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let isRunning = true;
    const eng = engineRef.current;

    const gameLoop = () => {
      if (!isRunning) return;

      // Clear & Draw Cyber Grid Background
      ctx.fillStyle = '#090d16';
      ctx.fillRect(0, 0, eng.canvasWidth, eng.canvasHeight);

      // Draw faint neon grid lines
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.07)';
      ctx.lineWidth = 1;
      for (let x = 0; x < eng.canvasWidth; x += 40) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, eng.canvasHeight);
        ctx.stroke();
      }
      for (let y = 0; y < eng.canvasHeight; y += 40) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(eng.canvasWidth, y);
        ctx.stroke();
      }

      if (gameState === 'playing') {
        // 1. Update Player Movement
        if (eng.movingLeft) {
          eng.playerX = Math.max(30, eng.playerX - eng.playerSpeed);
        }
        if (eng.movingRight) {
          eng.playerX = Math.min(eng.canvasWidth - 30, eng.playerX + eng.playerSpeed);
        }

        // 2. Spawn Balloons
        const now = Date.now();
        if (now - eng.lastBalloonSpawn > 1800 - level * 180) {
          eng.lastBalloonSpawn = now;
          spawnBalloon();
        }

        // 3. Update & Draw Furry Monsters
        eng.monsters.forEach((m) => {
          m.x += m.vx;
          m.y += m.vy;

          // Bounce off left/right edges
          if (m.x < 30) {
            m.x = 30;
            m.vx = Math.abs(m.vx);
          } else if (m.x > eng.canvasWidth - 30) {
            m.x = eng.canvasWidth - 30;
            m.vx = -Math.abs(m.vx);
          }

          // Gentle vertical bob
          if (m.y < 80) {
            m.y = 80;
            m.vy = Math.abs(m.vy);
          } else if (m.y > 240) {
            m.y = 240;
            m.vy = -Math.abs(m.vy);
          }

          // Draw Furry Monster Body
          ctx.save();
          ctx.translate(m.x, m.y);

          // Fuzzy Spikes/Hair
          ctx.fillStyle = m.color;
          for (let i = 0; i < m.hairSpikes; i++) {
            const angle = (Math.PI * 2 * i) / m.hairSpikes;
            const spikeX = Math.cos(angle) * (m.width / 2 + 4);
            const spikeY = Math.sin(angle) * (m.height / 2 + 4);
            ctx.beginPath();
            ctx.arc(spikeX, spikeY, 7, 0, Math.PI * 2);
            ctx.fill();
          }

          // Main body blob
          ctx.beginPath();
          ctx.ellipse(0, 0, m.width / 2, m.height / 2, 0, 0, Math.PI * 2);
          ctx.fill();

          // Monster Glowing Eyes
          ctx.fillStyle = '#ffffff';
          ctx.beginPath();
          ctx.arc(-9, -4, 6, 0, Math.PI * 2);
          ctx.arc(9, -4, 6, 0, Math.PI * 2);
          ctx.fill();

          // Pupils tracking student
          const pupilX = (eng.playerX - m.x) * 0.015;
          ctx.fillStyle = '#0f172a';
          ctx.beginPath();
          ctx.arc(-9 + Math.max(-2, Math.min(2, pupilX)), -4, 3, 0, Math.PI * 2);
          ctx.arc(9 + Math.max(-2, Math.min(2, pupilX)), -4, 3, 0, Math.PI * 2);
          ctx.fill();

          // Cute Monster Smile / Fangs
          ctx.strokeStyle = '#ffffff';
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(0, 5, 6, 0.2, Math.PI - 0.2);
          ctx.stroke();

          ctx.restore();
        });

        // 4. Update & Draw Balloons
        for (let bIdx = eng.balloons.length - 1; bIdx >= 0; bIdx--) {
          const b = eng.balloons[bIdx];
          b.wobble += b.wobbleSpeed;
          b.x += b.vx + Math.sin(b.wobble) * 0.6;
          b.y += b.vy;

          // Remove if floated off top
          if (b.y < -b.radius * 2) {
            eng.balloons.splice(bIdx, 1);
            continue;
          }

          // Draw Balloon String
          ctx.strokeStyle = 'rgba(255, 255, 255, 0.4)';
          ctx.lineWidth = 1.2;
          ctx.beginPath();
          ctx.moveTo(b.x, b.y + b.radius);
          ctx.quadraticCurveTo(b.x - 4, b.y + b.radius + 10, b.x + 2, b.y + b.radius + 20);
          ctx.stroke();

          // Draw Glowing Balloon Body
          ctx.save();
          ctx.fillStyle = b.color;
          ctx.shadowColor = b.color;
          ctx.shadowBlur = 10;
          ctx.beginPath();
          ctx.ellipse(b.x, b.y, b.radius, b.radius * 1.15, 0, 0, Math.PI * 2);
          ctx.fill();

          // Balloon Highlight Reflection
          ctx.fillStyle = 'rgba(255, 255, 255, 0.4)';
          ctx.beginPath();
          ctx.ellipse(b.x - 7, b.y - 7, 5, 8, -Math.PI / 4, 0, Math.PI * 2);
          ctx.fill();

          // Label inside balloon
          ctx.shadowBlur = 0;
          ctx.fillStyle = '#ffffff';
          ctx.font = 'bold 9px sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText(b.label, b.x, b.y + 3);

          ctx.restore();
        }

        // 5. Update & Draw Projectiles (Laser Beams)
        for (let pIdx = eng.projectiles.length - 1; pIdx >= 0; pIdx--) {
          const p = eng.projectiles[pIdx];
          p.x += p.vx;
          p.y += p.vy;

          // Check boundary
          if (p.y < -10) {
            eng.projectiles.splice(pIdx, 1);
            continue;
          }

          // Draw Projectile
          ctx.save();
          ctx.fillStyle = p.color;
          ctx.shadowColor = p.color;
          ctx.shadowBlur = 8;
          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();

          // Check Monster Collision (Monster deflecting shots!)
          let deflected = false;
          for (const m of eng.monsters) {
            const dx = p.x - m.x;
            const dy = p.y - m.y;
            const dist = Math.hypot(dx, dy);
            if (dist < m.width / 2 + p.radius) {
              sfx.playDeflect();
              createConfetti(p.x, p.y, m.color);
              eng.projectiles.splice(pIdx, 1);
              deflected = true;
              break;
            }
          }
          if (deflected) continue;

          // Check Balloon Collision (Pop!)
          for (let bIdx = eng.balloons.length - 1; bIdx >= 0; bIdx--) {
            const b = eng.balloons[bIdx];
            const dx = p.x - b.x;
            const dy = p.y - b.y;
            const dist = Math.hypot(dx, dy);

            if (dist < b.radius + p.radius) {
              // POPPED!
              sfx.playPop();
              createConfetti(b.x, b.y, b.color);
              eng.balloons.splice(bIdx, 1);
              eng.projectiles.splice(pIdx, 1);

              // Trigger Question Popup for this level & category
              triggerQuestionForBalloon(b);
              break;
            }
          }
        }

        // 6. Update & Draw Particles
        for (let i = eng.particles.length - 1; i >= 0; i--) {
          const pt = eng.particles[i];
          pt.x += pt.vx;
          pt.y += pt.vy;
          pt.life++;
          pt.alpha = 1 - pt.life / pt.maxLife;

          if (pt.life >= pt.maxLife) {
            eng.particles.splice(i, 1);
            continue;
          }

          ctx.save();
          ctx.globalAlpha = pt.alpha;
          ctx.fillStyle = pt.color;
          ctx.beginPath();
          ctx.arc(pt.x, pt.y, pt.radius, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
        }

        // 7. Draw Student Hero Character (Female Student Avatar with Slingshot/Blaster)
        drawStudentHero(ctx, eng.playerX, eng.playerY);
      }

      eng.animFrame = requestAnimationFrame(gameLoop);
    };

    eng.animFrame = requestAnimationFrame(gameLoop);

    return () => {
      isRunning = false;
      cancelAnimationFrame(engineRef.current.animFrame);
    };
  }, [gameState, level]);

  // Draw Student Character Function
  const drawStudentHero = (ctx: CanvasRenderingContext2D, px: number, py: number) => {
    ctx.save();
    ctx.translate(px, py);

    // Glow aura around student
    const auraGrad = ctx.createRadialGradient(0, 0, 5, 0, 0, 32);
    auraGrad.addColorStop(0, 'rgba(56, 189, 248, 0.3)');
    auraGrad.addColorStop(1, 'rgba(56, 189, 248, 0)');
    ctx.fillStyle = auraGrad;
    ctx.beginPath();
    ctx.arc(0, 0, 32, 0, Math.PI * 2);
    ctx.fill();

    // Student Hair Back (Ponytail / Cute Locks)
    ctx.fillStyle = '#7c2d12'; // Warm brown ponytail
    ctx.beginPath();
    ctx.ellipse(-12, -18, 7, 14, -Math.PI / 6, 0, Math.PI * 2);
    ctx.ellipse(12, -18, 7, 14, Math.PI / 6, 0, Math.PI * 2);
    ctx.fill();

    // Student School Uniform Jacket (Teal/Indigo)
    ctx.fillStyle = '#3730a3';
    ctx.beginPath();
    ctx.roundRect(-14, -8, 28, 24, 6);
    ctx.fill();

    // Shirt Collar & Tie
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(-6, -8);
    ctx.lineTo(0, 2);
    ctx.lineTo(6, -8);
    ctx.fill();

    ctx.fillStyle = '#ec4899'; // Pink school tie
    ctx.beginPath();
    ctx.moveTo(-2.5, -4);
    ctx.lineTo(2.5, -4);
    ctx.lineTo(1.5, 6);
    ctx.lineTo(0, 9);
    ctx.lineTo(-1.5, 6);
    ctx.fill();

    // Student Face
    ctx.fillStyle = '#fed7aa';
    ctx.beginPath();
    ctx.arc(0, -18, 12, 0, Math.PI * 2);
    ctx.fill();

    // Hair Bangs
    ctx.fillStyle = '#7c2d12';
    ctx.beginPath();
    ctx.arc(0, -20, 12, Math.PI, Math.PI * 2);
    ctx.arc(0, -18, 11, Math.PI * 1.15, Math.PI * 1.85);
    ctx.fill();

    // Eyes & Cheerful Smile
    ctx.fillStyle = '#0f172a';
    ctx.beginPath();
    ctx.arc(-4, -18, 2, 0, Math.PI * 2);
    ctx.arc(4, -18, 2, 0, Math.PI * 2);
    ctx.fill();

    // Blush
    ctx.fillStyle = 'rgba(244, 114, 182, 0.6)';
    ctx.beginPath();
    ctx.arc(-7, -14, 2.5, 0, Math.PI * 2);
    ctx.arc(7, -14, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Hands holding Cyber Energy Blaster
    ctx.fillStyle = '#38bdf8'; // Glowing blaster
    ctx.shadowColor = '#38bdf8';
    ctx.shadowBlur = 8;
    ctx.beginPath();
    ctx.roundRect(-4, -30, 8, 16, 3);
    ctx.fill();

    // Blaster Nozzle Spark
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(0, -31, 3, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  };

  // Trigger Question Popup
  return { ...prev, drawStudentHero };
}

export type OfficeBalloonState = ReturnType<typeof useOfficeBalloon3>;
