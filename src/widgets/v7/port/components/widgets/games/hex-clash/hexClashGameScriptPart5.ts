/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Part 5 of HEX_CLASH_GAME_HTML's big inline <script> body
// (hexClashGameHtml.ts) — split purely to keep every file under the
// project's 500-line convention; concatenated back together in that file
// via template-literal interpolation, so this is byte-identical to what
// used to be inline there. See hexClashGameHtml.ts's own doc comment for
// why this is one big plain string instead of real React/TS.
export const HEX_CLASH_GAME_SCRIPT_PART5 = `/* ============================================================
   RENDER LOOP
   ============================================================ */
function animate(){
  requestAnimationFrame(animate);
  const rawDt = Math.min(clock.getDelta(), 0.05);
  hitStopT = Math.max(0, hitStopT - rawDt);
  const dt = hitStopT > 0 ? rawDt * 0.06 : rawDt;

  drawRain();

  if(gameActive && NETWORK && !NETWORK.isHost){
    // GUEST in a networked match: never simulate — just forward this
    // client's own input upstream and render whatever the host's last
    // broadcast set (applyNetworkSnapshot already wrote it onto fighters).
    captureAndSendLocalInput();
    fighters.forEach(f=>{ if(f.alive) applyModelTransform(f, dt); });
    fighters.forEach((f)=>{
      const light = slotLights[f.themeIndex];
      if(light) light.position.set(f.x, 3, f.z + 2);
    });
    refreshUI(dt);
  } else if(gameActive){
    if(!quizActive){
      handleAbilityInput();

      fighters.forEach(f=>{
        if(!f.alive) return;
        let moveDir = 0, moveDirZ = 0, wantJump = false;
        if(f.isCPU){
          const decision = updateCpuAI(f, dt);
          moveDir = decision.moveDir; moveDirZ = decision.moveDirZ; wantJump = decision.wantJump;
        } else if(NETWORK && !f.isLocalNetwork){
          // Remote human fighter — the host is the only client that ever
          // reaches this branch for someone else's fighter, driven by
          // whatever that player's client last sent up (see
          // captureAndSendLocalInput / the hexclash_peer_input handler).
          const ri = remoteInputs[f.networkUid] || {};
          if(ri.left) moveDir -= 1;
          if(ri.right) moveDir += 1;
          if(ri.fwd) moveDirZ -= 1;
          if(ri.back) moveDirZ += 1;
          wantJump = !!ri.jump;
          if(ri.sword) trySword(f);
          if(ri.hex) tryHex(f);
          if(ri.dodge) tryDodge(f);
          if(ri.ai) tryAiAttack(f);
        } else if(f.scheme){
          const mv = f.scheme.move;
          if(keys[mv.left]) moveDir -= 1;
          if(keys[mv.right]) moveDir += 1;
          if(keys[mv.fwd]) moveDirZ -= 1;
          if(keys[mv.back]) moveDirZ += 1;
          wantJump = !!keys[' '];
        }
        updateFighterPhysics(f, dt, moveDir, wantJump, moveDirZ);
      });

      fighters.forEach(f=>{ if(f.alive) checkMeleeHit(f); });
      updateProjectiles(dt);
      updateDrones(dt);

      if(!bonusPickup){
        bonusSpawnAt -= dt;
        if(bonusSpawnAt <= 0){
          spawnBonusPickup();
          bonusSpawnAt = 10 + Math.random()*8;
        }
      } else {
        updateBonusPickup(dt);
        const collector = checkBonusPickupCollision();
        if(collector) startQuizFor(collector);
      }

      refreshUI(dt);
    } else if(NETWORK && NETWORK.isHost && pendingQuizNetwork){
      // Host is frozen, waiting on a REMOTE player's answer — poll their
      // latest input for a quizAnswer matching THIS quiz specifically
      // (re-sent every tick by that client until this clears it — see
      // captureAndSendLocalInput — and matched by quizId, not just
      // presence, so a stale answer to an earlier quiz can't resolve
      // this one — see startQuizFor's comment on why).
      const ri = remoteInputs[pendingQuizNetwork.forUid];
      if(ri && ri.quizAnswer && ri.quizAnswer.quizId === pendingQuizNetwork.quizId){
        const target = fighters.find(f=>f.networkUid === pendingQuizNetwork.forUid);
        if(target) resolveQuiz(target, ri.quizAnswer.correct);
        pendingQuizNetwork = null;
        quizActive = false;
      }
    }

    fighters.forEach(f=>{ if(f.alive) applyModelTransform(f, dt); });

    fighters.forEach((f,i)=>{
      const light = slotLights[f.themeIndex];
      if(light) light.position.set(f.x, 3, f.z + 2);
    });

    if(NETWORK && NETWORK.isHost && performance.now() - lastNetworkBroadcastAt > 100){
      lastNetworkBroadcastAt = performance.now();
      const states = {};
      fighters.forEach(f=>{
        states[f.networkUid] = {
          x:f.x, y:f.y, z:f.z, hp:f.hp, alive:f.alive, facing:f.facingVisual,
          swingT:f.swingT, hexChargeT:f.hexChargeT, invuln:f.invuln, hitFlash:f.hitFlash,
          cooldown:f.cooldown,
        };
      });
      window.parent.postMessage({
        type:'hexclash_broadcast', states, timeLeft,
        pendingQuiz: pendingQuizNetwork ? { forUid:pendingQuizNetwork.forUid, question:pendingQuizNetwork.question, quizId:pendingQuizNetwork.quizId } : null,
      }, '*');
    }
  }

  updateParticles(dt);
  updateDamageNumbers(rawDt);

  if(camShake > 0.001){
    camera.position.set(
      BASE_CAM_POS.x + (Math.random()-0.5)*camShake*0.7,
      BASE_CAM_POS.y + (Math.random()-0.5)*camShake*0.45,
      BASE_CAM_POS.z
    );
    camShake = Math.max(0, camShake - rawDt*3.2);
  } else {
    camera.position.copy(BASE_CAM_POS);
  }
  camera.lookAt(0, 2.0, 0);

  renderer.render(scene, camera);
}
animate();

/* ============================================================
   RESIZE
   ============================================================ */
window.addEventListener('resize', ()=>{
  camera.aspect = window.innerWidth/window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
  setupRain();
});`;
