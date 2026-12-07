/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Part 3 of HEX_CLASH_GAME_HTML's big inline <script> body
// (hexClashGameHtml.ts) — split purely to keep every file under the
// project's 500-line convention; concatenated back together in that file
// via template-literal interpolation, so this is byte-identical to what
// used to be inline there. See hexClashGameHtml.ts's own doc comment for
// why this is one big plain string instead of real React/TS.
export const HEX_CLASH_GAME_SCRIPT_PART3 = `/* ============================================================
   NETWORKED MATCH (cross-device — each player on their own computer)
   ============================================================
   This iframe never talks to the school's server directly (it has no
   auth token and shouldn't need one) — HexClashBlock.tsx owns the actual
   HTTP polling to /api/hex-clash-sessions/... and relays everything in
   and out of here over postMessage. That keeps this file's job to
   exactly what it already does (render + simulate a match), and the
   networking/auth concerns entirely in the React wrapper that already
   has the logged-in user's identity.
   Model: the HOST's client is the only one that ever runs physics.
   Every other joined player's client just captures its own local input,
   sends it up, and renders whatever position/HP snapshot comes back — no
   client-side prediction for v1, so a guest's own movement has a small
   round-trip delay (bounded by the ~100ms broadcast interval below plus
   actual network latency), not the instant feel of the local/CPU mode. */
let NETWORK = null; // {isHost, myUid, players:[{uid,name,themeIndex}]} — set once, from hexclash_init
const remoteInputs = {}; // uid -> latest {left,right,fwd,back,jump,sword,hex,dodge,ai} (host reads these)
let lastNetworkBroadcastAt = 0;
let lastLocalInputSendAt = 0;

window.addEventListener('message', (e)=>{
  const msg = e && e.data;
  if(!msg || typeof msg !== 'object') return;
  if(msg.type === 'hexclash_init'){
    NETWORK = msg.network;
    startNetworkedGame();
  } else if(msg.type === 'hexclash_peer_input' && NETWORK && NETWORK.isHost){
    remoteInputs[msg.uid] = msg.input;
  } else if(msg.type === 'hexclash_snapshot' && NETWORK && !NETWORK.isHost){
    applyNetworkSnapshot(msg);
  } else if(msg.type === 'hexclash_end'){
    gameActive = false;
  }
});

function startNetworkedGame(){
  document.getElementById('startScreen').classList.add('hidden');
  document.getElementById('koScreen').classList.add('hidden');

  fighters.forEach(f=> scene.remove(f.model));
  fighters = [];

  const players = (NETWORK.players || []).slice(0, 4);
  const positions = spawnLayout(players.length);
  players.forEach((p, i)=>{
    const theme = PLAYER_THEMES[i];
    const model = buildFighter(theme.main, theme.accent);
    scene.add(model);
    const isLocal = p.uid === NETWORK.myUid;
    // Every networked player is on their own physical keyboard, so there's
    // no need for 4 different local key layouts here (unlike same-screen
    // local mode) — the one fighter that's actually "me" on THIS client
    // always uses scheme 0; only its own client reads real keys for it,
    // everyone else's copy of that same fighter is host-simulated or
    // snapshot-rendered instead.
    const scheme = isLocal ? CONTROL_SCHEMES[0] : null;
    const f = newFighterState(model, positions[i].x, positions[i].z, theme.hex, p.name, scheme, false, i);
    f.networkUid = p.uid;
    f.isLocalNetwork = isLocal;
    fighters.push(f);
  });

  buildHudAndAbilityDom();
  timeLeft = 60;
  gameActive = true;
}

// Guest-only: overwrite fighters directly from the host's latest
// broadcast instead of computing physics — see the model note above.
function applyNetworkSnapshot(msg){
  const states = msg.states || {};
  const dtEst = 0.1; // matches the host's broadcast interval below
  fighters.forEach(f=>{
    const s = states[f.networkUid];
    if(!s) return;
    // Estimate velocity from the position delta since the last snapshot
    // purely so the walk-cycle animation (driven by curVx/curVz, normally
    // set by updateFighterPhysics — never called on a guest) still plays
    // instead of every remote fighter sliding around leg-less.
    f.curVx = (s.x - f.x) / dtEst;
    f.curVz = (s.z - f.z) / dtEst;
    f.walkPhase += Math.min(Math.hypot(f.curVx, f.curVz), 8) * dtEst * 1.6;
    f.grounded = true;
    f.x = s.x; f.y = s.y; f.z = s.z; f.hp = s.hp; f.alive = s.alive;
    f.facingVisual = s.facing; f.facing = s.facing >= 0 ? 1 : -1;
    f.swingT = s.swingT; f.hexChargeT = s.hexChargeT; f.invuln = s.invuln; f.hitFlash = s.hitFlash;
    if(s.cooldown) f.cooldown = s.cooldown;
  });
  if(typeof msg.timeLeft === 'number') timeLeft = msg.timeLeft;
  if(msg.matchOver && gameActive){
    gameActive = false;
    if(msg.winnerName){
      const winnerFighter = fighters.find(f=>f.name === msg.winnerName);
      announceWinner(msg.winnerName, winnerFighter ? PLAYER_THEMES[winnerFighter.themeIndex].hex : '#ffcc00', false);
    } else {
      announceDraw();
    }
  }

  // A bonus quiz addressed to THIS client's own fighter — shown locally;
  // see startQuizFor's network branch for the host side of this handshake.
  if(msg.pendingQuiz && msg.pendingQuiz.forUid === NETWORK.myUid && !quizActive){
    const myFighter = fighters.find(f=>f.networkUid === NETWORK.myUid);
    if(myFighter) runQuizOverlay(msg.pendingQuiz.question, myFighter, (correct)=>{
      localQuizAnswerPending = { correct, quizId: msg.pendingQuiz.quizId };
    });
  } else if(!msg.pendingQuiz){
    // Host has resolved/cleared it — safe to forget our own pending
    // answer (it's already been delivered and acted on).
    localQuizAnswerPending = null;
  }
}

// Guest-only: reads this client's own real keyboard (always scheme 0 —
// see startNetworkedGame's note) and forwards it to the host via the
// React wrapper, throttled the same as the host's own broadcast so
// neither side floods the polling endpoint between real server ticks.
function captureAndSendLocalInput(){
  if(performance.now() - lastLocalInputSendAt < 80){ return; }
  lastLocalInputSendAt = performance.now();
  const scheme = CONTROL_SCHEMES[0];
  const input = {
    left: !!keys[scheme.move.left], right: !!keys[scheme.move.right],
    fwd: !!keys[scheme.move.fwd], back: !!keys[scheme.move.back],
    jump: !!keys[' '],
    sword: justPressed.has(scheme.ab.sword), hex: justPressed.has(scheme.ab.hex),
    dodge: justPressed.has(scheme.ab.dodge), ai: justPressed.has(scheme.ab.ai),
    // Re-sent on every throttled tick (not a one-off message) until the
    // host's next snapshot confirms the pending quiz is gone — the input
    // PUT is a last-write-wins overwrite, so a single fire-and-forget
    // message here could easily be clobbered by the very next regular
    // input tick before the host ever sees it.
    quizAnswer: localQuizAnswerPending,
  };
  justPressed.clear();
  window.parent.postMessage({ type:'hexclash_input', input }, '*');
}
let localQuizAnswerPending = null; // {correct, quizId} while this guest has answered but the host hasn't confirmed yet

/* ============================================================
   BONUS QUIZ FLOW
   Freezes the whole match (quizActive) while whoever collected the
   pickup answers — simplest fair option for a shared/local screen, and
   for a networked match avoids the host's simulation racing ahead of a
   remote player who's mid-question. See applyNetworkSnapshot above for
   how a quiz addressed to a guest gets there, and the host-side polling
   in animate() below for how a guest's answer gets back.
   ============================================================ */
let quizActive = false;
let pendingQuizNetwork = null; // host-only: {forUid, question, quizId}
let nextQuizId = 1;

function startQuizFor(fighter){
  const question = QUIZ_BANK[Math.floor(Math.random()*QUIZ_BANK.length)];
  if(fighter.isCPU){
    // No one to actually answer on a CPU's behalf — give it decent odds
    // rather than either always succeeding or the pickup just vanishing
    // with nothing happening (which would look like a bug).
    resolveQuiz(fighter, Math.random() < 0.5);
    return;
  }
  if(NETWORK && !fighter.isLocalNetwork){
    // Remote fighter — this client (the host) can't show it locally, so
    // freeze the match and wait for that player's own client to answer
    // (relayed back to us as input.quizAnswer — see the host polling
    // branch in animate()). quizId (not just an incrementing seq) is what
    // actually makes this safe: a guest's answer to quiz A stays cached in
    // input.quizAnswer (last-write-wins PUT) until their next poll
    // confirms it landed, and that poll is on its own ~400ms cadence —
    // without a per-quiz id, a stale answer to quiz A arriving just as
    // quiz B starts could silently resolve B using A's answer.
    quizActive = true;
    pendingQuizNetwork = { forUid: fighter.networkUid, question, quizId: nextQuizId++ };
    return;
  }
  quizActive = true;
  runQuizOverlay(question, fighter, (correct)=>{
    resolveQuiz(fighter, correct);
    quizActive = false;
  });
}

function runQuizOverlay(question, fighter, onAnswer){
  const theme = PLAYER_THEMES[fighter.themeIndex];
  document.getElementById('quizSubject').textContent = question.subject.toUpperCase() + ' BONUS QUESTION';
  document.getElementById('quizFighterName').textContent = fighter.name;
  document.getElementById('quizFighterName').style.color = theme.hex;
  document.getElementById('quizQuestion').textContent = question.q;
  document.getElementById('quizResult').textContent = '';
  const optionsEl = document.getElementById('quizOptions');
  optionsEl.innerHTML = '';

  let answered = false;
  const TIME_LIMIT = 12000;
  const startedAt = performance.now();
  let rafId = null;

  const finish = (correct)=>{
    if(answered) return;
    answered = true;
    if(rafId) cancelAnimationFrame(rafId);
    document.getElementById('quizResult').textContent = correct ? 'CORRECT! BONUS APPLIED' : 'INCORRECT — NO BONUS THIS TIME';
    document.getElementById('quizResult').style.color = correct ? 'var(--green)' : 'var(--red)';
    Array.from(optionsEl.children).forEach(btn=>btn.disabled = true);
    setTimeout(()=>{
      document.getElementById('quizScreen').classList.add('hidden');
      onAnswer(correct);
    }, 1100);
  };

  question.options.forEach((opt, i)=>{
    const btn = document.createElement('button');
    btn.className = 'btn';
    btn.style.fontSize = '12px';
    btn.textContent = opt;
    btn.onclick = ()=> finish(i === question.correct);
    optionsEl.appendChild(btn);
  });

  const tickTimer = ()=>{
    if(answered) return;
    const elapsed = performance.now() - startedAt;
    const pct = Math.max(0, 100 - (elapsed/TIME_LIMIT)*100);
    document.getElementById('quizTimerFill').style.width = pct + '%';
    if(elapsed >= TIME_LIMIT){ finish(false); return; }
    rafId = requestAnimationFrame(tickTimer);
  };
  tickTimer();

  document.getElementById('quizScreen').classList.remove('hidden');
}

function resolveQuiz(fighter, correct){
  if(correct){
    const effect = BONUS_EFFECTS[Math.floor(Math.random()*BONUS_EFFECTS.length)];
    effect.apply(fighter);
    spawnBurst(new THREE.Vector3(fighter.x, 2, fighter.z), 0xffd700, 20);
  }
}

/* ============================================================
   ABILITY ACTIONS
   ============================================================ */
function trySword(f){
  if(f.cooldown.sword > 0 || !f.alive) return;
  f.cooldown.sword = COOLDOWNS.sword;
  f.swingT = 0.28;
  spawnBurst(new THREE.Vector3(f.x + f.facing*0.9, 1.9, f.z), f.color, 6);
}
function tryHex(f){
  if(f.cooldown.hex > 0 || !f.alive) return;
  f.cooldown.hex = COOLDOWNS.hex;
  f.hexChargeT = 0.22;
  f.hexChargeDir = f.facing;
}
function tryDodge(f){
  if(f.cooldown.dodge > 0 || !f.alive) return;
  f.cooldown.dodge = COOLDOWNS.dodge;
  f.invuln = 0.5;
  f.dashV = -f.facing * 12;
  spawnBurst(new THREE.Vector3(f.x, 1.4, f.z), 0xffffff, 16);
  spawnGhostTrail(f);
  setTimeout(()=> spawnGhostTrail(f), 45);
  setTimeout(()=> spawnGhostTrail(f), 90);
}
function tryAiAttack(f){
  if(f.cooldown.ai > 0 || !f.alive) return;
  f.cooldown.ai = COOLDOWNS.ai;
  spawnDroneSwarm(getNearestEnemy(f), f.color, f);
}
`;
