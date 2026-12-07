import { RobotState, Command, Obstacle, RobotConfig, ArenaState, Hazard, GoalTarget, Projectile } from './types';
import { audio } from '../../../../lib/audio';
import { ARENA_WIDTH, ARENA_HEIGHT, createInitialArenaState } from './arenaHelpers';

export { ARENA_WIDTH, ARENA_HEIGHT, createInitialArenaState };

export function normalizeAngle(angle: number): number {
  while (angle > Math.PI) angle -= 2 * Math.PI;
  while (angle < -Math.PI) angle += 2 * Math.PI;
  return angle;
}

export function evaluateCondition(
  robot: RobotState,
  allRobots: RobotState[],
  condition: string,
  obstacles?: Obstacle[]
): boolean {
  if (robot.isDead) return false;
  const radarDistance = 250;

  switch (condition) {
    case 'always':
      return true;
    case 'health_low':
      return robot.health < robot.maxHealth * 0.4;
    case 'health_high':
      return robot.health > robot.maxHealth * 0.8;
    case 'wall_front': {
      const fx = robot.x + Math.cos(robot.angle) * 65;
      const fy = robot.y + Math.sin(robot.angle) * 65;
      const hitWall = fx < 15 || fx > ARENA_WIDTH - 15 || fy < 15 || fy > ARENA_HEIGHT - 15;
      if (hitWall) return true;

      if (obstacles && obstacles.length > 0) {
        for (const obs of obstacles) {
          const dx = fx - obs.x;
          const dy = fy - obs.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < Math.max(obs.width, obs.height) / 2 + 15) return true;
        }
      }
      return false;
    }
    case 'wall_left': {
      const lx = robot.x + Math.cos(robot.angle - Math.PI / 2) * 55;
      const ly = robot.y + Math.sin(robot.angle - Math.PI / 2) * 55;
      const hitWall = lx < 15 || lx > ARENA_WIDTH - 15 || ly < 15 || ly > ARENA_HEIGHT - 15;
      if (hitWall) return true;

      if (obstacles && obstacles.length > 0) {
        for (const obs of obstacles) {
          const dx = lx - obs.x;
          const dy = ly - obs.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < Math.max(obs.width, obs.height) / 2 + 15) return true;
        }
      }
      return false;
    }
    case 'wall_right': {
      const rx = robot.x + Math.cos(robot.angle + Math.PI / 2) * 55;
      const ry = robot.y + Math.sin(robot.angle + Math.PI / 2) * 55;
      const hitWall = rx < 15 || rx > ARENA_WIDTH - 15 || ry < 15 || ry > ARENA_HEIGHT - 15;
      if (hitWall) return true;

      if (obstacles && obstacles.length > 0) {
        for (const obs of obstacles) {
          const dx = rx - obs.x;
          const dy = ry - obs.y;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < Math.max(obs.width, obs.height) / 2 + 15) return true;
        }
      }
      return false;
    }
    case 'enemy_front':
    case 'enemy_left':
    case 'enemy_right':
    case 'enemy_rear': {
      let detected = false;
      for (const other of allRobots) {
        if (other.id === robot.id || other.isDead) continue;
        const dx = other.x - robot.x;
        const dy = other.y - robot.y;
        const distance = Math.sqrt(dx * dx + dy * dy);
        if (distance > radarDistance) continue;

        const absoluteAngle = Math.atan2(dy, dx);
        const relativeAngle = normalizeAngle(absoluteAngle - robot.angle);

        if (condition === 'enemy_front' && Math.abs(relativeAngle) <= Math.PI / 6) {
          detected = true;
          break;
        }
        if (condition === 'enemy_left' && relativeAngle < -Math.PI / 6 && relativeAngle >= -Math.PI * 0.6) {
          detected = true;
          break;
        }
        if (condition === 'enemy_right' && relativeAngle > Math.PI / 6 && relativeAngle <= Math.PI * 0.6) {
          detected = true;
          break;
        }
        if (condition === 'enemy_rear' && Math.abs(relativeAngle) > Math.PI * 0.6) {
          detected = true;
          break;
        }
      }
      return detected;
    }
    default:
      return false;
  }
}

export function stepRobotProgram(
  robot: RobotState,
  allRobots: RobotState[],
  obstacles?: Obstacle[],
  hazards?: Hazard[]
): RobotState {
  if (robot.isDead || robot.isDestroyed) return robot;

  if (robot.waitTimer > 0) {
    robot.waitTimer--;
    return robot;
  }

  if (robot.energy < robot.maxEnergy) {
    robot.energy = Math.min(robot.maxEnergy, robot.energy + 0.5);
  }

  if (robot.shieldActive && robot.waitTimer === 0) {
    robot.shieldActive = false;
  }

  const { program } = robot;
  if (!program || program.length === 0) {
    robot.currentLineIndex = 0;
    robot.waitTimer = 5;
    return robot;
  }

  let loopGrip = 0;
  const maxEvaluationsPerTick = 6;

  while (loopGrip < maxEvaluationsPerTick) {
    if (robot.currentLineIndex < 0 || robot.currentLineIndex >= program.length) {
      robot.currentLineIndex = 0;
    }

    const command = program[robot.currentLineIndex];
    
    if (command.type === 'action') {
      executeAction(robot, command);
      robot.currentLineIndex = (robot.currentLineIndex + 1) % program.length;
      break;
    } 
    
    else if (command.type === 'conditional') {
      const conditionIsMet = evaluateCondition(robot, allRobots, command.conditionType || 'always', obstacles);
      
      if (conditionIsMet) {
        if (command.actionType && command.actionType !== 'wait') {
          executeAction(robot, {
            id: 'temp-action',
            type: 'action',
            actionType: command.actionType,
            actionParam: command.actionParam
          });
        }
        const targetLine = command.jumpTargetLine ?? 1;
        robot.currentLineIndex = Math.max(0, Math.min(program.length - 1, targetLine - 1));
        robot.waitTimer = 3; 
        break;
      } else {
        robot.currentLineIndex = (robot.currentLineIndex + 1) % program.length;
        loopGrip++;
      }
    } 
    
    else if (command.type === 'jump') {
      const targetLine = command.jumpTargetLine ?? 1;
      robot.currentLineIndex = Math.max(0, Math.min(program.length - 1, targetLine - 1));
      robot.waitTimer = 2;
      break;
    } 
    
    else {
      robot.currentLineIndex = (robot.currentLineIndex + 1) % program.length;
      break;
    }
  }

  if (loopGrip >= maxEvaluationsPerTick) {
    robot.waitTimer = 1;
  }

  return robot;
}

function executeAction(robot: RobotState, command: Partial<Command>): void {
  const param = command.actionParam ?? 25;

  switch (command.actionType) {
    case 'move_forward': {
      const steps = Math.max(10, Math.min(300, param));
      robot.waitTimer = Math.ceil(steps / 3);
      robot.logs.unshift(`Moving forward ${steps}px`);
      robot.physicsMoveRemaining = steps;
      robot.physicsMoveDir = 1;
      break;
    }
    case 'move_backward': {
      const steps = Math.max(10, Math.min(300, param));
      robot.waitTimer = Math.ceil(steps / 3);
      robot.logs.unshift(`Reversing ${steps}px`);
      robot.physicsMoveRemaining = steps;
      robot.physicsMoveDir = -1;
      break;
    }
    case 'turn_left': {
      const deg = Math.max(5, Math.min(180, param));
      const rad = -(deg * Math.PI) / 180;
      robot.waitTimer = Math.max(2, Math.ceil(deg / 15));
      robot.logs.unshift(`Turning left ⟲ ${deg}°`);
      robot.physicsRotateRemaining = Math.abs(rad);
      robot.physicsRotateDir = -1;
      break;
    }
    case 'turn_right': {
      const deg = Math.max(5, Math.min(180, param));
      const rad = (deg * Math.PI) / 180;
      robot.waitTimer = Math.max(2, Math.ceil(deg / 15));
      robot.logs.unshift(`Turning right ⟳ ${deg}°`);
      robot.physicsRotateRemaining = Math.abs(rad);
      robot.physicsRotateDir = 1;
      break;
    }
    case 'fire_weapon': {
      if (robot.energy >= 15) {
        robot.energy -= 15;
        robot.weaponCooldown = 25;
        robot.waitTimer = 8;
        robot.timesFired++;
        robot.triggerWeaponFire = true;
        robot.spawnProjectile = true;
        robot.logs.unshift(`BOOM! Fired ${robot.weapon.toUpperCase()}`);
        audio.playLaser();
      } else {
        robot.logs.unshift(`No energy to fire weapon!`);
        robot.waitTimer = 5;
      }
      break;
    }
    case 'raise_shield': {
      if (robot.energy >= 10) {
        robot.energy -= 10;
        robot.shieldActive = true;
        robot.waitTimer = 20;
        robot.logs.unshift(`Shields Activated 🛡️`);
        audio.playShieldBlock();
      } else {
        robot.logs.unshift(`Low energy for shields!`);
        robot.waitTimer = 5;
      }
      break;
    }
    case 'repair': {
      if (robot.energy >= 25) {
        robot.energy -= 25;
        const healAmt = 15;
        robot.health = Math.min(robot.maxHealth, robot.health + healAmt);
        robot.waitTimer = 30;
        robot.logs.unshift(`🛠️ Repaired +15 HP`);
      } else {
        robot.logs.unshift(`Low energy for repairs!`);
        robot.waitTimer = 5;
      }
      break;
    }
    case 'wait':
    default: {
      const waitTicks = Math.max(1, Math.min(30, param));
      robot.waitTimer = waitTicks;
      robot.logs.unshift(`Waiting ${waitTicks} cycles...`);
      break;
    }
  }

  if (robot.logs.length > 20) {
    robot.logs = robot.logs.slice(0, 20);
  }
}

export function updateRobotPhysics(
  robots: RobotState[],
  obstacles: Obstacle[],
  hazards: Hazard[],
  goals: GoalTarget[],
  arenaWidth: number,
  arenaHeight: number
): RobotState[] {
  return robots.map(robot => {
    if (robot.isDead || robot.isDestroyed) return robot;

    if (robot.physicsMoveRemaining && robot.physicsMoveRemaining > 0) {
      const speed = 3;
      const step = Math.min(speed, robot.physicsMoveRemaining);
      const direction = robot.physicsMoveDir || 1;
      
      const dx = Math.cos(robot.angle) * step * direction;
      const dy = Math.sin(robot.angle) * step * direction;
      
      const nextX = robot.x + dx;
      const nextY = robot.y + dy;
      
      const withinBounds = 
        nextX >= robot.radius && 
        nextX <= arenaWidth - robot.radius &&
        nextY >= robot.radius && 
        nextY <= arenaHeight - robot.radius;

      let hitsObstacle = false;
      let hitObstacleRef: Obstacle | null = null;
      if (obstacles && obstacles.length > 0) {
        for (const obs of obstacles) {
          const obsCenterX = obs.x + obs.width / 2;
          const obsCenterY = obs.y + obs.height / 2;
          const dist = Math.hypot(nextX - obsCenterX, nextY - obsCenterY);
          if (dist < Math.max(obs.width, obs.height) / 2 + robot.radius) {
            hitsObstacle = true;
            hitObstacleRef = obs;
            break;
          }
        }
      }

      if (withinBounds && !hitsObstacle) {
        robot.x = nextX;
        robot.y = nextY;
      } else {
        robot.physicsMoveRemaining = 0;
        if (hitsObstacle && hitObstacleRef) {
          robot.health = Math.max(0, robot.health - 2);
          robot.logs.unshift(`COLLISION! Hit Obstacle!`);
          audio.playRam();
        } else {
          robot.health = Math.max(0, robot.health - 2);
          robot.logs.unshift(`CRASH! Hit wall!`);
          audio.playRam();
        }
      }
      
      robot.physicsMoveRemaining -= step;
    }

    if (robot.physicsRotateRemaining && robot.physicsRotateRemaining > 0) {
      const rotateSpeed = 0.08;
      const step = Math.min(rotateSpeed, robot.physicsRotateRemaining);
      const direction = robot.physicsRotateDir || 1;
      
      robot.angle = normalizeAngle(robot.angle + step * direction);
      robot.physicsRotateRemaining -= step;
    }

    if (robot.weaponCooldown > 0) {
      robot.weaponCooldown--;
    }

    if (robot.health <= 0 && !robot.isDestroyed) {
      robot.isDead = true;
      robot.isDestroyed = true;
      audio.playExplosion();
    }

    robot.x = Math.max(robot.radius, Math.min(arenaWidth - robot.radius, robot.x));
    robot.y = Math.max(robot.radius, Math.min(arenaHeight - robot.radius, robot.y));

    return robot;
  });
}

export function updateArenaSimulation(
  robots: RobotState[],
  projectiles: Projectile[],
  obstacles: Obstacle[],
  hazards: Hazard[],
  arenaWidth: number,
  arenaHeight: number
): { updatedRobots: RobotState[]; updatedProjectiles: Projectile[] } {
  const activeProjectiles: Projectile[] = [];

  for (const proj of projectiles) {
    proj.x += proj.vx;
    proj.y += proj.vy;
    proj.distanceTraveled += Math.hypot(proj.vx, proj.vy);

    if (proj.x < 0 || proj.x > arenaWidth || proj.y < 0 || proj.y > arenaHeight || proj.distanceTraveled >= proj.maxDistance) {
      continue;
    }

    let hitObstacle = false;
    if (obstacles) {
      for (const obs of obstacles) {
        if (proj.x >= obs.x && proj.x <= obs.x + obs.width && proj.y >= obs.y && proj.y <= obs.y + obs.height) {
          hitObstacle = true;
          break;
        }
      }
    }
    if (hitObstacle) {
      audio.playLaser();
      continue;
    }

    let hitRobot = false;
    for (const robot of robots) {
      if (robot.isDestroyed || robot.id === proj.sourceRobotId) continue;
      const dist = Math.hypot(robot.x - proj.x, robot.y - proj.y);
      if (dist < robot.radius + proj.radius) {
        hitRobot = true;
        const actualDamage = robot.shieldActive ? Math.round(proj.damage * 0.2) : proj.damage;
        robot.health = Math.max(0, robot.health - actualDamage);
        robot.damageTaken += actualDamage;

        const sourceBot = robots.find(r => r.id === proj.sourceRobotId);
        if (sourceBot) {
          sourceBot.damageDealt += actualDamage;
        }

        if (robot.shieldActive) {
          robot.logs.unshift(`SHIELD BLOCK! Absorbed projectile damage.`);
          audio.playShieldBlock();
        } else {
          robot.logs.unshift(`HIT! Took ${actualDamage} damage from ${sourceBot?.name || 'Enemy'}`);
          audio.playExplosion();
        }

        if (robot.health <= 0 && !robot.isDestroyed) {
          robot.isDead = true;
          robot.isDestroyed = true;
          if (sourceBot) {
            sourceBot.kills++;
          }
          audio.playExplosion();
          robot.logs.unshift(`DECOMMISSIONED by ${sourceBot?.name || 'Combat'}`);
        }
        break;
      }
    }

    if (!hitRobot) {
      activeProjectiles.push(proj);
    }
  }

  const updatedRobots = updateRobotPhysics(robots, obstacles, hazards, [], arenaWidth, arenaHeight);

  return {
    updatedRobots,
    updatedProjectiles: activeProjectiles
  };
}
