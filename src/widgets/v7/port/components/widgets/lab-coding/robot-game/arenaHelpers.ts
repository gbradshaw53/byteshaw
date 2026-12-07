/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { RobotState, RobotConfig, ArenaState, Obstacle, Hazard, GoalTarget, TutorialChallenge } from './types';

export const ARENA_WIDTH = 800;
export const ARENA_HEIGHT = 450;

/**
 * worldWidth/worldHeight let free-play fill however much screen the Arena
 * panel actually has (see Arena.tsx, which measures its own container and
 * passes real pixel dimensions here) instead of always using the fixed
 * 800x450 this arena was originally designed at. Challenge sessions
 * deliberately ignore both and always render at the original 800x450 —
 * every tutorial's playerStart/targetZone/enemy placement (and tut-1's
 * successCondition in presets.ts, which independently hardcodes its own
 * copy of the target coordinates) was authored against that exact fixed
 * layout, so scaling it would silently misplace/mismatch them. Free play
 * has no such puzzle-critical placement, so it's safe to fill any size.
 */
export function createInitialArenaState(
  roster: RobotConfig[],
  challenge?: TutorialChallenge,
  worldWidth: number = ARENA_WIDTH,
  worldHeight: number = ARENA_HEIGHT
): ArenaState {
  const width = challenge ? ARENA_WIDTH : worldWidth;
  const height = challenge ? ARENA_HEIGHT : worldHeight;
  // Scale factors from the original 800x450 layout below, so every default
  // (non-challenge) position keeps the exact same relative layout at any
  // size — 1 when width/height are left at the original ARENA_WIDTH/HEIGHT,
  // so this is a strict no-op for challenge sessions.
  const sx = width / ARENA_WIDTH;
  const sy = height / ARENA_HEIGHT;

  const robots: RobotState[] = roster.map((bot, index) => {
    let startX = (100 + (index % 2) * 600) * sx;
    let startY = (100 + Math.floor(index / 2) * 250) * sy;
    let startAngle = index % 2 === 0 ? 0 : Math.PI;

    if (challenge && index === 0) {
      startX = challenge.playerStart?.x || 100;
      startY = challenge.playerStart?.y || 225;
      startAngle = challenge.playerStart?.angle || 0;
    }

    return {
      id: bot.id,
      name: bot.name,
      color: bot.color,
      chassis: bot.chassis,
      weapon: bot.weapon,
      program: bot.program || [],
      engineCore: bot.engineCore,
      auxUtility: bot.auxUtility,
      x: startX,
      y: startY,
      radius: 18,
      angle: startAngle,
      health: 100,
      maxHealth: 100,
      shield: 50,
      energy: 100,
      maxEnergy: 100,
      currentLineIndex: 0,
      waitTimer: 0,
      weaponCooldown: 0,
      shieldActive: false,
      sensorDetectedEnemy: false,
      sensorDetectedEnemyAngle: 0,
      sensorDetectedWall: false,
      logs: [`Initialized bot ${bot.name} in arena`],
      damageDealt: 0,
      damageTaken: 0,
      kills: 0,
      timesFired: 0,
      isDead: false,
      isDestroyed: false,
    };
  });

  if (challenge && challenge.enemyConfig) {
    challenge.enemyConfig.forEach((enemy: RobotConfig, idx: number) => {
      robots.push({
        id: `dummy-${idx}`,
        name: enemy.name || `Target Dummy ${idx + 1}`,
        color: enemy.color || '#ef4444',
        chassis: enemy.chassis || 'tank',
        weapon: enemy.weapon || 'laser',
        program: enemy.program || [{ id: '1', type: 'action', actionType: 'wait' }],
        x: 650,
        y: 100 + idx * 150,
        radius: 18,
        angle: Math.PI,
        health: 60,
        maxHealth: 60,
        shield: 0,
        energy: 100,
        maxEnergy: 100,
        currentLineIndex: 0,
        waitTimer: 0,
        weaponCooldown: 0,
        shieldActive: false,
        sensorDetectedEnemy: false,
        sensorDetectedEnemyAngle: 0,
        sensorDetectedWall: false,
        logs: [`Enemy target spawned`],
        damageDealt: 0,
        damageTaken: 0,
        kills: 0,
        timesFired: 0,
        isDead: false,
        isDestroyed: false,
      });
    });
  }

  // Positions scale with the arena (sx/sy); the pillar/mine's own size
  // stays constant, same reasoning as robot radius below — more room to
  // fly around them on a bigger arena, not bigger obstacles.
  const obstacles: Obstacle[] = [
    { id: 'obs-1', x: 350 * sx, y: 180 * sy, width: 100, height: 90, type: 'pillar' }
  ];

  const hazards: Hazard[] = [
    { id: 'hz-1', x: 400 * sx, y: 100 * sy, radius: 25, type: 'mine' }
  ];

  const goals: GoalTarget[] = challenge && challenge.targetZone ? [
    { id: 'goal-1', x: challenge.targetZone.x, y: challenge.targetZone.y, radius: challenge.targetZone.radius, collected: false }
  ] : [
    { id: 'goal-1', x: 700 * sx, y: 350 * sy, radius: 20, collected: false }
  ];

  return {
    arenaWidth: width,
    arenaHeight: height,
    robots,
    obstacles,
    hazards,
    goals,
    projectiles: [],
    combatLogs: [],
    roundWinner: null,
    gameOver: false,
  };
}
