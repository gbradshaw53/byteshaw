export type WeaponType = 'laser' | 'saw' | 'ram' | 'shield_pulse';
export type ChassisType = 'spider' | 'tank' | 'hover' | 'biped';
export type EngineCoreType = 'fusion' | 'ion' | 'fission';
export type AuxUtilityType = 'deflector' | 'nanobots' | 'scanners';

export type ConditionType =
  | 'always'
  | 'enemy_front'
  | 'enemy_left'
  | 'enemy_right'
  | 'enemy_rear'
  | 'wall_front'
  | 'wall_left'
  | 'wall_right'
  | 'health_low'
  | 'health_high';

export type ActionType =
  | 'move_forward'
  | 'move_backward'
  | 'turn_left'
  | 'turn_right'
  | 'fire_weapon'
  | 'raise_shield'
  | 'repair'
  | 'wait';

export interface Command {
  id: string;
  type: 'action' | 'conditional' | 'jump';
  actionType: ActionType;
  actionParam?: number;
  conditionType?: ConditionType;
  jumpTargetLine?: number;
}

export interface RobotConfig {
  id: string;
  name: string;
  color: string;
  chassis: ChassisType;
  weapon: WeaponType;
  program: Command[];
  engineCore?: EngineCoreType;
  auxUtility?: AuxUtilityType;
}

export interface RobotState {
  id: string;
  name: string;
  color: string;
  chassis: ChassisType;
  weapon: WeaponType;
  program: Command[];
  engineCore?: EngineCoreType;
  auxUtility?: AuxUtilityType;
  x: number;
  y: number;
  radius: number;
  angle: number;
  health: number;
  maxHealth: number;
  shield: number;
  energy: number;
  maxEnergy: number;
  currentLineIndex: number;
  waitTimer: number;
  weaponCooldown: number;
  shieldActive: boolean;
  sensorDetectedEnemy: boolean;
  sensorDetectedEnemyAngle: number;
  sensorDetectedWall: boolean;
  logs: string[];
  damageDealt: number;
  damageTaken: number;
  kills: number;
  timesFired: number;
  isDead: boolean;
  isDestroyed?: boolean;
  /** In-flight move animation set by compiler.ts's action step, consumed frame-by-frame by updateRobotPhysics. */
  physicsMoveRemaining?: number;
  physicsMoveDir?: 1 | -1;
  /** In-flight turn animation, same pattern as the move fields above. */
  physicsRotateRemaining?: number;
  physicsRotateDir?: 1 | -1;
  /** Set by compiler.ts's fire-weapon action step; spawnProjectile is read (and cleared) by Arena.tsx to spawn the actual projectile. triggerWeaponFire itself isn't currently read anywhere — kept for parity with spawnProjectile in case a future weapon-fire visual/audio cue hooks off it. */
  triggerWeaponFire?: boolean;
  spawnProjectile?: boolean;
}

export interface MatchScore {
  robotId: string;
  robotName: string;
  color: string;
  survivalTime: number;
  damageDealt: number;
  kills: number;
  points: number;
}

export interface RoundResult {
  roundNumber: number;
  winnerName: string;
  winnerColor: string;
  survivalScores: MatchScore[];
}

export interface Obstacle {
  id: string;
  x: number;
  y: number;
  width: number;
  height: number;
  type: 'pillar' | 'hazard' | 'magnetic';
}

export interface Hazard {
  id: string;
  x: number;
  y: number;
  radius: number;
  type: 'mine' | 'trap';
}

export interface GoalTarget {
  id: string;
  x: number;
  y: number;
  radius: number;
  collected: boolean;
}

export interface CombatLogItem {
  id: string;
  timestamp: number;
  message: string;
  type: 'info' | 'combat' | 'system' | 'damage';
}

export interface Projectile {
  id: string;
  sourceRobotId: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  damage: number;
  distanceTraveled: number;
  maxDistance: number;
}

export interface ArenaState {
  arenaWidth: number;
  arenaHeight: number;
  robots: RobotState[];
  obstacles: Obstacle[];
  hazards: Hazard[];
  goals: GoalTarget[];
  projectiles: Projectile[];
  combatLogs: CombatLogItem[];
  roundWinner: string | null;
  gameOver: boolean;
}

export interface TutorialChallenge {
  id: string;
  title: string;
  objective: string;
  difficulty: 'Beginner' | 'Intermediate' | 'Expert';
  targetType: 'navigation' | 'sensing' | 'elimination';
  instructions: string[];
  enemyConfig?: RobotConfig[];
  targetZone?: { x: number; y: number; radius: number };
  playerStart: { x: number; y: number; angle: number };
  maxCommands: number;
  successCondition: (playerState: RobotState, allEntities: RobotState[], elapsedSec: number) => boolean;
}

declare global {
  interface Window {
    showAlert: (title: string, message: string, severity?: 'info' | 'error' | 'success') => Promise<void>;
    showConfirm: (title: string, message: string) => Promise<boolean>;
  }
}
