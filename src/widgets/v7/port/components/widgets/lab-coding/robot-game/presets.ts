import { RobotConfig, TutorialChallenge, Command } from './types';

export const BOT_PRESETS: RobotConfig[] = [
  {
    id: 'preset-ram',
    name: 'SwiftRam',
    color: '#ef4444',
    chassis: 'tank',
    weapon: 'ram',
    program: [
      { id: 'ram-1', type: 'conditional', conditionType: 'enemy_front', actionType: 'fire_weapon', jumpTargetLine: 4 },
      { id: 'ram-2', type: 'action', actionType: 'move_forward', actionParam: 30 },
      { id: 'ram-3', type: 'jump', actionType: 'wait', jumpTargetLine: 1 },
      { id: 'ram-4', type: 'action', actionType: 'fire_weapon', actionParam: 0 },
      { id: 'ram-5', type: 'action', actionType: 'move_forward', actionParam: 60 },
      { id: 'ram-6', type: 'jump', actionType: 'wait', jumpTargetLine: 1 }
    ],
  },
  {
    id: 'preset-sniper',
    name: 'LaserSentry',
    color: '#3b82f6',
    chassis: 'spider',
    weapon: 'laser',
    program: [
      { id: 'snip-1', type: 'conditional', conditionType: 'enemy_front', actionType: 'fire_weapon', jumpTargetLine: 4 },
      { id: 'snip-2', type: 'action', actionType: 'turn_right', actionParam: 15 },
      { id: 'snip-3', type: 'jump', actionType: 'wait', jumpTargetLine: 1 },
      { id: 'snip-4', type: 'action', actionType: 'fire_weapon', actionParam: 0 },
      { id: 'snip-5', type: 'action', actionType: 'raise_shield', actionParam: 0 },
      { id: 'snip-6', type: 'action', actionType: 'wait', actionParam: 1 },
      { id: 'snip-7', type: 'jump', actionType: 'wait', jumpTargetLine: 1 }
    ],
  },
  {
    id: 'preset-spinner',
    name: 'SawBlade',
    color: '#f59e0b',
    chassis: 'hover',
    weapon: 'saw',
    program: [
      { id: 'spin-1', type: 'conditional', conditionType: 'enemy_front', actionType: 'fire_weapon', jumpTargetLine: 4 },
      { id: 'spin-2', type: 'conditional', conditionType: 'enemy_left', actionType: 'turn_left', jumpTargetLine: 5 },
      { id: 'spin-3', type: 'conditional', conditionType: 'enemy_right', actionType: 'turn_right', jumpTargetLine: 6 },
      { id: 'spin-4', type: 'action', actionType: 'move_forward', actionParam: 25 },
      { id: 'spin-5', type: 'action', actionType: 'fire_weapon', actionParam: 0 },
      { id: 'spin-6', type: 'action', actionType: 'turn_right', actionParam: 15 },
      { id: 'spin-7', type: 'jump', actionType: 'wait', jumpTargetLine: 1 }
    ],
  },
  {
    id: 'preset-crawler',
    name: 'WallPatrol',
    color: '#10b981',
    chassis: 'biped',
    weapon: 'shield_pulse',
    program: [
      { id: 'crawl-1', type: 'conditional', conditionType: 'wall_front', actionType: 'turn_right', jumpTargetLine: 4 },
      { id: 'crawl-2', type: 'action', actionType: 'move_forward', actionParam: 25 },
      { id: 'crawl-3', type: 'jump', actionType: 'wait', jumpTargetLine: 1 },
      { id: 'crawl-4', type: 'action', actionType: 'turn_right', actionParam: 90 },
      { id: 'crawl-5', type: 'action', actionType: 'move_forward', actionParam: 30 },
      { id: 'crawl-6', type: 'action', actionType: 'raise_shield', actionParam: 0 },
      { id: 'crawl-7', type: 'jump', actionType: 'wait', jumpTargetLine: 1 }
    ],
  }
];

export const TUTORIALS: TutorialChallenge[] = [
  {
    id: 'tut-1',
    title: 'Basic Navigation',
    objective: 'Reach the golden repair node in the center of the arena',
    difficulty: 'Beginner',
    targetType: 'navigation',
    instructions: [
      'Your robot starts at coordinates (150, 150) facing East (0°).',
      'The target is located at (450, 300).',
      'Add commands to move forward and steer the robot towards the target!',
      'Tip: Use Move Forward and Turn Right to align towards the golden target zone.'
    ],
    targetZone: { x: 450, y: 300, radius: 25 },
    playerStart: { x: 150, y: 150, angle: 0 },
    maxCommands: 4,
    successCondition: (playerState, _, elapsedSec) => {
      const dx = playerState.x - 450;
      const dy = playerState.y - 300;
      return Math.sqrt(dx * dx + dy * dy) < (25 + playerState.radius);
    }
  },
  {
    id: 'tut-2',
    title: 'Adaptive Sensing',
    objective: 'Deploy sensors to avoid crashing into walls and hit the training dummy',
    difficulty: 'Intermediate',
    targetType: 'sensing',
    instructions: [
      'A stationary training dummy is positioned on the other side of the arena.',
      'There is a simulated wall boundary. You must use the conditional block "IF wall_front" to turn away, find the dummy, and fire!',
      'Add a rule: IF wall_front JUMP TO some turning line, else keep moving and firing.'
    ],
    enemyConfig: [
      {
        id: 'dummy-target',
        name: 'Training Dummy',
        color: '#6b7280',
        chassis: 'tank',
        weapon: 'laser',
        program: [
          { id: 'd-1', type: 'action', actionType: 'wait', actionParam: 2 }
        ]
      }
    ],
    playerStart: { x: 100, y: 300, angle: 0 },
    maxCommands: 6,
    successCondition: (_, allEntities, elapsedSec) => {
      const dummy = allEntities.find((e) => e.id === 'dummy-target');
      return !!(dummy && (dummy.isDead || dummy.health <= 0));
    }
  },
  {
    id: 'tut-3',
    title: 'The Ultimate Duel',
    objective: 'Destroy the aggressive "ChargeBot" using reactive shield and weapons!',
    difficulty: 'Expert',
    targetType: 'elimination',
    instructions: [
      'The aggressive ChargeBot will charge directly at you of sight.',
      'You must program your robot to defend yourself using shields when they are nearby, or outsmart them by circling!',
      'Focal Points: Conditionals like "IF enemy_front" to Fire, and "IF health_low" to Deploy repairs or shields.'
    ],
    enemyConfig: [
      {
        id: 'duel-enemy',
        name: 'ChargeBot Jr',
        color: '#ef4444',
        chassis: 'tank',
        weapon: 'ram',
        program: [
          { id: 'chg-1', type: 'conditional', conditionType: 'enemy_front', actionType: 'fire_weapon', jumpTargetLine: 3 },
          { id: 'chg-2', type: 'jump', actionType: 'wait', jumpTargetLine: 5 },
          { id: 'chg-3', type: 'action', actionType: 'fire_weapon', actionParam: 0 },
          { id: 'chg-4', type: 'action', actionType: 'move_forward', actionParam: 50 },
          { id: 'chg-5', type: 'action', actionType: 'move_forward', actionParam: 20 },
          { id: 'chg-6', type: 'action', actionType: 'turn_left', actionParam: 10 },
          { id: 'chg-7', type: 'jump', actionType: 'wait', jumpTargetLine: 1 }
        ]
      }
    ],
    playerStart: { x: 150, y: 200, angle: 0 },
    maxCommands: 10,
    successCondition: (_, allEntities) => {
      const enemy = allEntities.find((e) => e.id === 'duel-enemy');
      return !!(enemy && (enemy.isDead || enemy.health <= 0));
    }
  }
];
