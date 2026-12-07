/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Part 4 of HEX_CLASH_GAME_HTML's big inline <script> body
// (hexClashGameHtml.ts) — split purely to keep every file under the
// project's 500-line convention; concatenated back together in that file
// via template-literal interpolation, so this is byte-identical to what
// used to be inline there. See hexClashGameHtml.ts's own doc comment for
// why this is one big plain string instead of real React/TS.
export const HEX_CLASH_GAME_SCRIPT_PART4 = `/* ============================================================
   MAIN UPDATE LOOP
   ============================================================ */
const clock = new THREE.Clock();
const GRAVITY = -24;
const MOVE_SPEED = 6.2;
const JUMP_V = 9.2;

function updateFighterPhysics(f, dt, moveDir, wantJump, moveDirZ){
  if(!f.alive) return;
  const wasGrounded = f.grounded;

  if(f.speedBoostT > 0) f.speedBoostT = Math.max(0, f.speedBoostT - dt);
  if(f.powerBoostT > 0) f.powerBoostT = Math.max(0, f.powerBoostT - dt);
  const moveSpeed = MOVE_SPEED * (f.speedBoostT > 0 ? 1.4 : 1);

  let vx = moveDir * moveSpeed;
  if(Math.abs(f.dashV) > 0.2){
    vx += f.dashV;
    f.dashV *= (1 - Math.min(dt*6,1));
  }
  if(Math.abs(f.knockV) > 0.15){
    vx += f.knockV;
    f.knockV *= (1 - Math.min(dt*7,1));
  }
  f.x += vx * dt;
  f.x = Math.max(ARENA_MIN, Math.min(ARENA_MAX, f.x));
  f.curVx = vx;

  const vz = (moveDirZ || 0) * moveSpeed;
  f.z += vz * dt;
  f.z = Math.max(ARENA_Z_MIN, Math.min(ARENA_Z_MAX, f.z));
  f.curVz = vz;

  f.walkPhase += Math.min(Math.hypot(vx, vz), 8) * dt * 1.6;

  if(wantJump && f.grounded){
    f.vy = JUMP_V;
    f.grounded = false;
    f.squash = 1.28;
  }
  f.vy += GRAVITY * dt;
  f.y += f.vy * dt;
  if(f.y <= 0){
    f.y = 0; f.vy = 0; f.grounded = true;
    if(!wasGrounded){
      f.squash = 0.7;
      spawnBurst(new THREE.Vector3(f.x, 0.15, f.z), 0xaad4ff, 5);
    }
  }
  f.squash += (1 - f.squash) * Math.min(1, dt*9);

  const nearest = getNearestEnemy(f);
  if(nearest){
    f.facing = nearest.x < f.x ? -1 : 1;
  }
  f.facingVisual += (f.facing - f.facingVisual) * Math.min(1, dt*9);

  if(f.hexChargeT > 0){
    f.hexChargeT -= dt;
    if(Math.random() < 0.7) spawnBurst(new THREE.Vector3(f.x + f.hexChargeDir*0.55, 1.9, f.z), f.color, 1);
    if(f.hexChargeT <= 0){
      spawnBurst(new THREE.Vector3(f.x + f.hexChargeDir*0.7, 1.9, f.z), f.color, 12);
      spawnHexBolt(f.x + f.hexChargeDir*0.8, f.hexChargeDir, f.color, f);
    }
  }

  f.cooldown.sword = Math.max(0, f.cooldown.sword - dt);
  f.cooldown.hex = Math.max(0, f.cooldown.hex - dt);
  f.cooldown.dodge = Math.max(0, f.cooldown.dodge - dt);
  f.cooldown.ai = Math.max(0, f.cooldown.ai - dt);
  f.invuln = Math.max(0, f.invuln - dt);
  f.hitFlash = Math.max(0, f.hitFlash - dt);
  if(f.swingT > 0) f.swingT = Math.max(0, f.swingT - dt);
}

function applyDamage(target, dmg, attacker){
  if(target.invuln > 0 || !target.alive) return;
  // Centralised here (rather than at each of sword/hex bolt/drone's own
  // call site) so a "Power Boost" bonus affects every damage source a
  // fighter has consistently, with one rule to maintain.
  if(attacker && attacker.powerBoostT > 0) dmg = Math.round(dmg * 1.5);
  target.hp = Math.max(0, target.hp - dmg);
  target.hitFlash = 0.16;
  const big = dmg >= 14;
  const knockDir = attacker ? (Math.sign(target.x - attacker.x) || target.facing) : 1;
  target.knockV = knockDir * (big ? 8 : 4.5);
  camShake = Math.min(1, camShake + (big ? 0.4 : 0.2));
  hitStopT = Math.max(hitStopT, big ? 0.07 : 0.035);
  spawnDamageNumber(target.x, 2.6, target.z, dmg, big ? '#ffcc00' : '#ff3860');
  spawnBurst(new THREE.Vector3(target.x, 1.8, target.z), 0xff3860, big ? 16 : 10);
  if(target.hp <= 0 && target.alive){
    target.alive = false;
    checkForWinner();
  }
}

function checkForWinner(){
  const alive = fighters.filter(f=>f.alive);
  if(alive.length <= 1 && gameActive){
    gameActive = false;
    if(alive.length === 1){
      announceWinner(alive[0].name, PLAYER_THEMES[alive[0].themeIndex].hex, false);
    } else {
      announceDraw();
    }
  }
}

function announceWinner(name, colorHex, timeout){
  document.getElementById('winnerText').textContent = name + (timeout ? ' WINS ON HP' : ' WINS THE COMPILE-OFF');
  document.getElementById('winnerText').style.color = colorHex;
  document.getElementById('koScreen').classList.remove('hidden');
  notifyNetworkMatchOver(name);
}
function announceDraw(){
  document.getElementById('winnerText').textContent = 'DRAW — MULTIPLE PROCESSES TIED';
  document.getElementById('winnerText').style.color = '#ffcc00';
  document.getElementById('koScreen').classList.remove('hidden');
  notifyNetworkMatchOver(null);
}
// Tells the host's React wrapper the match has ended so it can PATCH the
// shared session doc — every guest's next /state poll then sees
// matchOver/winnerName and shows the same result screen (see
// applyNetworkSnapshot below). A no-op for local (non-network) matches.
function notifyNetworkMatchOver(winnerName){
  if(NETWORK && NETWORK.isHost){
    window.parent.postMessage({ type:'hexclash_matchover', winnerName }, '*');
  }
}

function checkMeleeHit(f){
  if(f.swingT > 0.14 && f.swingT < 0.24 && !f.justHitCheck.sword){
    f.justHitCheck.sword = true;
    const target = getNearestEnemy(f);
    if(target){
      const dist = Math.hypot(f.x - target.x, f.z - target.z);
      const facingCorrect = (target.x - f.x) * f.facing > 0;
      if(dist < 2.1 && facingCorrect){
        applyDamage(target, 12, f);
      }
    }
  }
  if(f.swingT <= 0) f.justHitCheck.sword = false;
}

function updateProjectiles(dt){
  for(let i=projectiles.length-1;i>=0;i--){
    const p = projectiles[i];
    p.mesh.position.x += p.vx*dt;
    p.mesh.rotation.y += dt*10;
    p.mesh.rotation.x += dt*6;
    if(Math.random() < 0.7) spawnBurst(p.mesh.position.clone(), p.mesh.material.color.getHex(), 1);

    let hit = false;
    for(const target of fighters){
      if(target === p.owner || !target.alive) continue;
      const dist = Math.hypot(p.mesh.position.x - target.x, p.mesh.position.z - target.z);
      if(dist < 0.8){
        applyDamage(target, p.damage, p.owner);
        spawnBurst(p.mesh.position.clone(), p.mesh.material.color.getHex(), 14);
        scene.remove(p.mesh);
        projectiles.splice(i,1);
        hit = true;
        break;
      }
    }
    if(hit) continue;
    if(p.mesh.position.x < ARENA_MIN-2 || p.mesh.position.x > ARENA_MAX+2){
      scene.remove(p.mesh);
      projectiles.splice(i,1);
    }
  }
}

function updateDrones(dt){
  for(let i=drones.length-1;i>=0;i--){
    const d = drones[i];
    d.t += dt;
    // re-targets each frame so a swarm launched at one enemy doesn't fly
    // uselessly toward empty air if that fighter is KO'd mid-flight
    const target = getNearestEnemy(d.owner);
    if(!target){ scene.remove(d.mesh); drones.splice(i,1); continue; }
    d.mesh.position.x += (target.x - d.mesh.position.x) * dt * 3.2;
    d.mesh.position.y += (2.0 - d.mesh.position.y) * dt * 3.2;
    d.mesh.position.z += (target.z - d.mesh.position.z) * dt * 3.2;
    d.mesh.rotation.x += dt*8; d.mesh.rotation.y += dt*8;
    const dist = d.mesh.position.distanceTo(new THREE.Vector3(target.x, 2.0, target.z));
    if(dist < 0.55 || d.t > 3){
      if(dist < 0.7 && target.alive) applyDamage(target, d.damage, d.owner);
      spawnBurst(d.mesh.position.clone(), d.mesh.material.color.getHex(), 8);
      scene.remove(d.mesh);
      drones.splice(i,1);
    }
  }
}

function updateParticles(dt){
  for(let i=activeParticles.length-1;i>=0;i--){
    const p = activeParticles[i];
    p.userData.life -= dt;
    p.position.addScaledVector(p.userData.vel, dt);
    p.userData.vel.y += GRAVITY*0.4*dt;
    if(p.userData.isGhost){
      p.material.opacity = Math.max(0, p.userData.life / 0.35) * 0.4;
    } else {
      p.material.opacity = Math.max(0, p.userData.life / 0.7);
      p.rotation.x += dt*10; p.rotation.y += dt*10;
    }
    if(p.userData.life <= 0){
      scene.remove(p);
      activeParticles.splice(i,1);
    }
  }
}

function applyModelTransform(f, dt){
  f.model.position.set(f.x, f.y, f.z);

  f.model.rotation.y = ((1 - f.facingVisual) / 2) * Math.PI;
  const stretchXZ = 1 + (1 - f.squash) * 0.4;
  f.model.scale.set(stretchXZ, f.squash, stretchXZ);

  const u = f.model.userData;
  const speedAmt = f.grounded ? Math.min(1, Math.hypot(f.curVx||0, f.curVz||0) / MOVE_SPEED) : 0;
  const lerpTo = (obj, axis, target, rate) => { obj.rotation[axis] += (target - obj.rotation[axis]) * Math.min(1, rate); };

  if(f.grounded && speedAmt > 0.08){
    const amt = Math.min(1, speedAmt*1.4);
    const swing = Math.sin(f.walkPhase) * 0.6 * amt;
    u.hipL.rotation.x = swing;
    u.hipR.rotation.x = -swing;
    u.kneeL.rotation.x = Math.max(0, Math.sin(f.walkPhase)) * 0.9 * amt;
    u.kneeR.rotation.x = Math.max(0, -Math.sin(f.walkPhase)) * 0.9 * amt;
    lerpTo(u.shoulderL, 'x', -swing*0.9, 0.4);
    lerpTo(u.elbowL, 'x', 0.15 + Math.max(0, Math.sin(f.walkPhase+Math.PI))*0.3, 0.3);
    u.torso.position.y = 1.5 + Math.abs(Math.sin(f.walkPhase))*0.04;
    u.torso.rotation.z = Math.sin(f.walkPhase) * 0.03 * amt;
  } else {
    const idle = Math.sin(performance.now()*0.0022) * 0.02;
    lerpTo(u.hipL, 'x', 0, 0.15);
    lerpTo(u.hipR, 'x', 0, 0.15);
    lerpTo(u.kneeL, 'x', 0.12, 0.12);
    lerpTo(u.kneeR, 'x', 0.12, 0.12);
    lerpTo(u.shoulderL, 'x', 0, 0.15);
    lerpTo(u.elbowL, 'x', 0.15, 0.12);
    u.torso.position.y = 1.5 + idle;
    u.torso.rotation.z *= 0.8;
  }
  if(!f.grounded){
    lerpTo(u.hipL, 'x', 0.35, 0.2);
    lerpTo(u.hipR, 'x', 0.35, 0.2);
    lerpTo(u.kneeL, 'x', 0.7, 0.2);
    lerpTo(u.kneeR, 'x', 0.7, 0.2);
  }

  const pivot = u.armPivotR;
  const swingDur = 0.28;
  const swingProgress = f.swingT > 0 ? (swingDur - f.swingT)/swingDur : 0;
  if(f.swingT > 0){
    pivot.rotation.x = -Math.sin(swingProgress*Math.PI) * 2.3;
    pivot.rotation.z = Math.sin(swingProgress*Math.PI) * 0.3;
    u.elbowR.rotation.x = 0.1 + Math.sin(swingProgress*Math.PI) * 0.5;
    updateSlashTrail(f, swingProgress);
  } else {
    const restSwing = Math.sin(f.walkPhase+Math.PI) * 0.25 * speedAmt;
    lerpTo(pivot, 'x', restSwing, 0.2);
    pivot.rotation.z *= 0.75;
    lerpTo(u.elbowR, 'x', 0.18, 0.15);
    if(u.slash.material.opacity > 0) u.slash.material.opacity = Math.max(0, u.slash.material.opacity - dt*6);
  }

  u.badge.rotation.z += f.hexChargeT > 0 ? 0.14 : 0.02;
  if(f.hexChargeT > 0){
    const pulse = 1 + Math.sin(performance.now()*0.03)*0.15;
    u.badge.scale.setScalar(pulse);
  } else {
    u.badge.scale.setScalar(1);
  }

  let eyeScale = 1, mouthScaleY = 1, eyeIntensity = 1.6;
  if(f.hitFlash > 0){ eyeScale = 0.4; mouthScaleY = 2.4; eyeIntensity = 2.4; }
  else if(f.swingT > 0.14){ eyeScale = 1.35; mouthScaleY = 1.8; }
  else if(f.hexChargeT > 0){ eyeScale = 1.2; eyeIntensity = 2.2 + Math.sin(performance.now()*0.04); }
  else {
    const blink = (Math.sin(performance.now()*0.0015 + f.themeIndex*1.7) > 0.985) ? 0.15 : 1;
    eyeScale = blink;
  }
  u.eyeL.scale.set(1, eyeScale, 1);
  u.eyeR.scale.set(1, eyeScale, 1);
  u.eyeL.material.emissiveIntensity = eyeIntensity;
  u.eyeR.material.emissiveIntensity = eyeIntensity;
  u.mouth.scale.y += (mouthScaleY - u.mouth.scale.y) * 0.3;

  u.baseMats.forEach(m=>{
    if(f.hitFlash > 0){
      m.emissive.setHex(0xffffff);
      m.emissiveIntensity = 1.8;
    } else {
      m.emissive.setHex(m.userData.origEmissiveHex);
      m.emissiveIntensity = m.userData.origIntensity;
    }
  });

  const flick = f.invuln > 0 ? (Math.sin(performance.now()*0.03) > 0 ? 0.25 : 0.9) : 1;
  f.model.traverse(o=>{ if(o.material && o.material.opacity !== undefined && o !== u.slash){ o.material.transparent = true; o.material.opacity = flick; }});
}

function updateSlashTrail(f, progress){
  const u = f.model.userData;
  const segs = f.model.userData.slashSegs;
  const pos = u.slash.geometry.attributes.position;
  const arcStart = -0.2, arcEnd = 1.9;
  const ang = arcStart + (arcEnd-arcStart)*progress;
  const armLen = 0.85, tipLen = 0.45;
  for(let i=0;i<=segs;i++){
    const t = i/segs;
    const a = ang - t*0.9;
    const inner = armLen*0.55;
    const x = Math.sin(a) * (f.facing>0?1:-1);
    const y = 1.85 + Math.cos(a)*0.3;
    pos.setXYZ(i*2, x*inner, y, 0.02);
    pos.setXYZ(i*2+1, x*(inner+tipLen), y*1.0, 0.02);
  }
  pos.needsUpdate = true;
  u.slash.geometry.computeBoundingSphere();
  u.slash.material.opacity = Math.sin(progress*Math.PI) * 0.85;
}

/* ---------------- CPU AI (works for any number of simultaneous bots) ---------------- */
function updateCpuAI(f, dt){
  f.aiTimer = (f.aiTimer || 0) - dt;
  const target = getNearestEnemy(f);
  if(!target) return { moveDir:0, moveDirZ:0, wantJump:false };

  const dist = target.x - f.x;
  const absDist = Math.abs(dist);
  let moveDir = 0;
  if(absDist > 3.2) moveDir = Math.sign(dist);
  else if(absDist < 1.3) moveDir = -Math.sign(dist)*0.4;

  const distZ = target.z - f.z;
  let moveDirZ = Math.abs(distZ) > 0.6 ? Math.sign(distZ) * 0.6 : 0;

  if(f.aiTimer <= 0){
    f.aiTimer = 0.35 + Math.random()*0.4;
    const r = Math.random();
    if(absDist < 2.2 && r < 0.55) trySword(f);
    else if(absDist < 7 && r < 0.8) tryHex(f);
    else if(r < 0.9 && f.cooldown.ai <= 0) tryAiAttack(f);
    if(target.swingT > 0.1 && Math.random() < 0.5) tryDodge(f);
    if(Math.random() < 0.3) moveDirZ = (Math.random()-0.5)*1.6;
  }
  return { moveDir, moveDirZ, wantJump: Math.random()<0.003 };
}

/* ---------------- Ability key edge-triggers (human fighters only) ---------------- */
function handleAbilityInput(){
  fighters.forEach(f=>{
    if(f.isCPU || !f.scheme) return;
    const ab = f.scheme.ab;
    if(justPressed.has(ab.sword)) trySword(f);
    if(justPressed.has(ab.hex)) tryHex(f);
    if(justPressed.has(ab.dodge)) tryDodge(f);
    if(justPressed.has(ab.ai)) tryAiAttack(f);
  });
  justPressed.clear();
}

/* ---------------- UI refresh ---------------- */
function refreshUI(dt){
  fighters.forEach((f,i)=>{
    const bar = document.getElementById('hp_'+i);
    if(!bar) return;
    bar.style.width = f.hp + '%';
    if(f.hp < 30) bar.style.background = 'linear-gradient(90deg,#8a0020,#ff3860)';
  });

  // A guest client never decides the clock or the winner itself — both
  // come from the host's broadcast (applyNetworkSnapshot) so every
  // client agrees on the same outcome instead of two clients racing to
  // independently call time on slightly different local clocks.
  const isAuthoritative = !(NETWORK && !NETWORK.isHost);
  if(isAuthoritative){
    timeLeft = Math.max(0, timeLeft - dt);
  }
  document.getElementById('timer').textContent = Math.ceil(timeLeft);
  if(isAuthoritative && timeLeft <= 0 && gameActive){
    gameActive = false;
    const alive = fighters.filter(f=>f.alive);
    const maxHp = Math.max(...alive.map(f=>f.hp));
    const leaders = alive.filter(f=>f.hp === maxHp);
    if(leaders.length === 1){
      announceWinner(leaders[0].name, PLAYER_THEMES[leaders[0].themeIndex].hex, true);
    } else {
      announceDraw();
    }
  }

  fighters.forEach((f,i)=>{
    if(f.isCPU) return;
    ['sword','hex','dodge','ai'].forEach(ab=>{
      const el = document.getElementById('cd_'+i+'_'+ab);
      if(!el) return;
      const max = COOLDOWNS[ab];
      const pct = Math.min(100, (f.cooldown[ab] / max) * 100);
      el.style.height = pct + '%';
    });
  });
}
`;
