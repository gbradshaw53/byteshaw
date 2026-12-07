/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Part 2 of HEX_CLASH_GAME_HTML's big inline <script> body
// (hexClashGameHtml.ts) — split purely to keep every file under the
// project's 500-line convention; concatenated back together in that file
// via template-literal interpolation, so this is byte-identical to what
// used to be inline there. See hexClashGameHtml.ts's own doc comment for
// why this is one big plain string instead of real React/TS.
export const HEX_CLASH_GAME_SCRIPT_PART2 = `/* ============================================================
   PARTICLE / PROJECTILE HELPERS
   ============================================================ */
const activeParticles = [];
function spawnBurst(pos, color, count=14){
  for(let i=0;i<count;i++){
    const geo = new THREE.TetrahedronGeometry(0.07);
    const mat = new THREE.MeshBasicMaterial({ color, transparent:true, opacity:1 });
    const m = new THREE.Mesh(geo, mat);
    m.position.copy(pos);
    const ang = Math.random()*Math.PI*2;
    const speed = 1.5 + Math.random()*2.5;
    m.userData.vel = new THREE.Vector3(Math.cos(ang)*speed, Math.random()*3+1, Math.sin(ang)*speed*0.4);
    m.userData.life = 0.6 + Math.random()*0.3;
    scene.add(m);
    activeParticles.push(m);
  }
}

function spawnGhostTrail(f){
  const geo = new THREE.BoxGeometry(0.8, 1.9, 0.5);
  const mat = new THREE.MeshBasicMaterial({ color: f.color, transparent:true, opacity:0.4, depthWrite:false });
  const m = new THREE.Mesh(geo, mat);
  m.position.set(f.x, 1.2, f.z);
  m.rotation.y = f.facing > 0 ? 0 : Math.PI;
  scene.add(m);
  activeParticles.push(Object.assign(m, { userData:{ vel:new THREE.Vector3(0,0.3,0), life:0.35, isGhost:true } }));
}

const projectiles = []; // hex charger bolts
function spawnHexBolt(fromX, dir, color, owner){
  const geo = new THREE.OctahedronGeometry(0.28,0);
  const mat = new THREE.MeshStandardMaterial({ color, emissive:color, emissiveIntensity:1.6, transparent:true, opacity:0.95 });
  const m = new THREE.Mesh(geo, mat);
  m.position.set(fromX, 1.9, owner.z);
  scene.add(m);
  projectiles.push({ mesh:m, vx: dir*9, owner, damage:14 });
}

const drones = []; // AI attack swarm
function spawnDroneSwarm(target, color, owner){
  if(!target) return;
  for(let i=0;i<5;i++){
    setTimeout(()=>{
      if(!gameActive) return;
      const geo = new THREE.IcosahedronGeometry(0.16,0);
      const mat = new THREE.MeshStandardMaterial({ color, emissive:color, emissiveIntensity:2 });
      const m = new THREE.Mesh(geo, mat);
      const startX = target.x + (Math.random()-0.5)*6;
      m.position.set(startX, 6+Math.random()*2, target.z + (Math.random()-0.5)*1.5);
      scene.add(m);
      drones.push({ mesh:m, owner, damage:5, t:0 });
    }, i*110);
  }
}

/* ============================================================
   FIGHTER STATE
   ============================================================ */
const ARENA_MIN = -9.4, ARENA_MAX = 9.4;
const ARENA_Z_MIN = -5.2, ARENA_Z_MAX = 5.2;

function newFighterState(model, x, z, color, name, scheme, isCPU, themeIndex){
  return {
    model, x, y:0, z, vy:0, vx:0, grounded:true,
    hp:100, maxHp:100, color, name, scheme, isCPU, themeIndex,
    facing:1, facingVisual:1,
    swingT:0,
    invuln:0,
    dashV:0,
    walkPhase:0,
    squash:1,
    wasGrounded:true,
    hitFlash:0,
    knockV:0,
    hexChargeT:0,
    hexChargeDir:1,
    cooldown:{ sword:0, hex:0, dodge:0, ai:0 },
    justHitCheck:{ sword:false },
    alive:true,
    speedBoostT:0, // >0 while a "Speed Boost" bonus is active (see BONUS_EFFECTS)
    powerBoostT:0  // >0 while a "Power Boost" bonus is active
  };
}

const COOLDOWNS = { sword:0.55, hex:1.8, dodge:2.6, ai:5.5 };

/* Nearest-living-enemy lookup — every place the original 1v1 code used a
   fixed \`f.opponent\` now calls this instead, since a free-for-all always
   has to pick a target rather than assume there's only one other fighter. */
function getNearestEnemy(f){
  let best = null, bestDist = Infinity;
  for(const other of fighters){
    if(other === f || !other.alive) continue;
    const d = Math.hypot(other.x - f.x, other.z - f.z);
    if(d < bestDist){ bestDist = d; best = other; }
  }
  return best;
}

/* ============================================================
   BONUS PICKUPS — a glowing object spawns periodically; whichever
   fighter walks into it answers a random quiz question for a random
   bonus effect. Only ever spawned/collected on the authoritative side
   (local mode, or the host in a networked match — see checkBonusPickup's
   call site in animate()) — a guest just sees whatever the host's
   broadcast/snapshot already reflects, same as everything else physical.
   ============================================================ */
let bonusPickup = null; // { mesh, spawnedAt }
let bonusSpawnAt = 6; // seconds of match-time until the first one appears

function spawnBonusPickup(){
  const geo = new THREE.OctahedronGeometry(0.42, 0);
  const mat = new THREE.MeshStandardMaterial({ color:0xffd700, emissive:0xffd700, emissiveIntensity:1.8, metalness:0.3, roughness:0.2, transparent:true, opacity:0.95 });
  const mesh = new THREE.Mesh(geo, mat);
  const margin = 2.5;
  mesh.position.set(
    (Math.random()*2-1) * (ARENA_MAX - margin),
    1.6,
    (Math.random()*2-1) * (ARENA_Z_MAX - margin)
  );
  scene.add(mesh);

  const ringGeo = new THREE.TorusGeometry(0.65, 0.05, 8, 20);
  const ringMat = new THREE.MeshBasicMaterial({ color:0xffd700, transparent:true, opacity:0.6 });
  const ring = new THREE.Mesh(ringGeo, ringMat);
  ring.rotation.x = Math.PI/2;
  mesh.add(ring);

  bonusPickup = { mesh, spawnedAt: performance.now() };
}

function updateBonusPickup(dt){
  if(!bonusPickup) return;
  const t = performance.now() * 0.002;
  bonusPickup.mesh.rotation.y += dt * 1.6;
  bonusPickup.mesh.rotation.x += dt * 0.8;
  bonusPickup.mesh.position.y = 1.6 + Math.sin(t) * 0.25;
  spawnBurst(bonusPickup.mesh.position.clone(), 0xffd700, 1);
}

function removeBonusPickup(){
  if(!bonusPickup) return;
  scene.remove(bonusPickup.mesh);
  bonusPickup = null;
}

// Only meaningful on the authoritative side (local, or host). Returns the
// fighter that just walked into the active pickup, if any, and clears it.
function checkBonusPickupCollision(){
  if(!bonusPickup) return null;
  for(const f of fighters){
    if(!f.alive) continue;
    const d = Math.hypot(f.x - bonusPickup.mesh.position.x, f.z - bonusPickup.mesh.position.z);
    if(d < 1.3){
      removeBonusPickup();
      return f;
    }
  }
  return null;
}

/* ============================================================
   INPUT
   ============================================================ */
const keys = {};
const justPressed = new Set();
const preventDefaultKeys = new Set([' ','ArrowUp','ArrowDown','ArrowLeft','ArrowRight']);
window.addEventListener('keydown', (e)=>{
  if(preventDefaultKeys.has(e.key)) e.preventDefault();
  if(!keys[e.key]) justPressed.add(e.key);
  keys[e.key] = true;
});
window.addEventListener('keyup', (e)=>{ keys[e.key] = false; });

let fighters = [];
let gameActive = false;
let timeLeft = 60;

/* ============================================================
   FIGHTER SETUP SCREEN ("invite" up to 3 more into the match)
   ============================================================ */
// slotConfigs[0] is always 'human' (you) and can't be turned off.
// slots 1-3 (fighters 2-4) each cycle Empty -> CPU -> Human -> Empty.
const slotConfigs = [
  { mode:'human', name: DEFAULT_NAMES[0] },
  { mode:'cpu', name: DEFAULT_NAMES[1] },
  { mode:'empty', name: DEFAULT_NAMES[2] },
  { mode:'empty', name: DEFAULT_NAMES[3] },
];

function cycleMode(slotIdx){
  if(slotIdx === 0) return; // slot 1 is always you
  const order = ['empty','cpu','human'];
  const cur = order.indexOf(slotConfigs[slotIdx].mode);
  slotConfigs[slotIdx].mode = order[(cur+1) % order.length];
  renderSetupGrid();
}

function renderSetupGrid(){
  const grid = document.getElementById('setupGrid');
  grid.innerHTML = '';
  slotConfigs.forEach((slot, i)=>{
    const theme = PLAYER_THEMES[i];
    const scheme = CONTROL_SCHEMES[i];
    const card = document.createElement('div');
    card.className = 'slot-card';
    card.style.borderColor = slot.mode === 'empty' ? 'rgba(255,255,255,0.12)' : theme.hex;

    const modesRow = i === 0 ? '' : \`
      <div class="slot-modes">
        <button type="button" class="btn small \${slot.mode==='empty'?'active':''}" data-cycle="\${i}">EMPTY</button>
        <button type="button" class="btn small \${slot.mode==='cpu'?'active':''}" data-cycle="\${i}">CPU</button>
        <button type="button" class="btn small \${slot.mode==='human'?'active':''}" data-cycle="\${i}">HUMAN</button>
      </div>\`;

    const nameField = slot.mode === 'empty' ? '' : \`
      <input type="text" class="slot-name-input" maxlength="18" data-nameidx="\${i}" value="\${slot.name}" \${slot.mode==='cpu' ? 'placeholder="CPU name"' : 'placeholder="Player name"'}>
      \${slot.mode==='human' ? \`<div class="slot-scheme">\${scheme.label}</div>\` : '<div class="slot-scheme">CPU-controlled</div>'}
    \`;

    card.innerHTML = \`
      <h4><span class="slot-swatch" style="background:\${theme.hex}"></span>FIGHTER \${i+1}\${i===0?' (YOU)':''}</h4>
      \${modesRow}
      \${nameField}
    \`;
    grid.appendChild(card);
  });

  grid.querySelectorAll('[data-cycle]').forEach(btn=>{
    btn.onclick = ()=> cycleMode(parseInt(btn.getAttribute('data-cycle'),10));
  });
  grid.querySelectorAll('[data-nameidx]').forEach(input=>{
    input.oninput = ()=>{
      const idx = parseInt(input.getAttribute('data-nameidx'),10);
      slotConfigs[idx].name = input.value.slice(0,18) || DEFAULT_NAMES[idx];
    };
  });

  const activeCount = slotConfigs.filter(s=>s.mode!=='empty').length;
  document.getElementById('setupWarning').textContent = activeCount < 2 ? 'Add at least one more fighter to start.' : '';
}
renderSetupGrid();

document.getElementById('btnStart').onclick = ()=>{
  const activeCount = slotConfigs.filter(s=>s.mode!=='empty').length;
  if(activeCount < 2) { renderSetupGrid(); return; }
  startGame();
};
document.getElementById('btnRematch').onclick = ()=> startGame();
document.getElementById('btnResetup').onclick = ()=>{
  document.getElementById('koScreen').classList.add('hidden');
  document.getElementById('startScreen').classList.remove('hidden');
  renderSetupGrid();
};
document.getElementById('helpToggle').onclick = (e)=> e.target.classList.add('hidden');

/* Evenly spaced spawn points around the arena for however many fighters
   are actually in this match (2 lines up left/right same as the original
   1v1 layout; 3-4 spread around a circle so nobody starts back-to-back
   against the same wall). */
function spawnLayout(n){
  if(n === 2) return [{x:-4,z:0},{x:4,z:0}];
  const radius = 5.5;
  const pts = [];
  for(let i=0;i<n;i++){
    const ang = (Math.PI*2*i)/n - Math.PI/2;
    pts.push({ x: Math.cos(ang)*radius, z: Math.sin(ang)*radius*0.7 });
  }
  return pts;
}

function buildHudAndAbilityDom(){
  const hud = document.getElementById('hud');
  hud.querySelectorAll('.hp-block').forEach(el=>el.remove());
  const centerHud = document.getElementById('centerHud');
  fighters.forEach((f,i)=>{
    const theme = PLAYER_THEMES[f.themeIndex];
    const block = document.createElement('div');
    block.className = 'hp-block';
    block.innerHTML = \`
      <div class="fighter-name glow-text" style="color:\${theme.hex}">\${f.name}\${f.isCPU ? ' [CPU]' : ''}</div>
      <div class="hp-bar-outer"><div class="hp-bar-inner" id="hp_\${i}" style="background:linear-gradient(90deg,\${'#'+theme.main.toString(16).padStart(6,'0')},\${theme.hex});box-shadow:0 0 12px \${theme.hex};width:100%;"></div></div>
    \`;
    hud.insertBefore(block, centerHud);
  });

  const abilityWrap = document.getElementById('abilityWrap');
  abilityWrap.innerHTML = '';
  fighters.forEach((f,i)=>{
    if(f.isCPU) return;
    // In a networked match this client only has one keyboard controlling
    // exactly one of these fighters — showing every player's ability bar
    // would be both wrong (nothing here reads a remote player's keys) and
    // confusing (whose cooldowns am I even looking at?).
    if(NETWORK && !f.isLocalNetwork) return;
    const theme = PLAYER_THEMES[f.themeIndex];
    const scheme = f.scheme;
    const group = document.createElement('div');
    group.className = 'ability-group';
    group.style.borderColor = theme.hex;
    const abilities = [['sword','⚔'],['hex','⬡'],['dodge','⚡'],['ai','◈']];
    group.innerHTML = \`<span class="glabel" style="color:\${theme.hex}">\${f.name.split(' ')[0]}</span>\` +
      abilities.map(([key,icon])=>
        \`<div class="ability" style="border-color:\${theme.hex};color:\${theme.hex};text-shadow:0 0 6px \${theme.hex};">\${icon}<span class="key">\${displayKey(scheme.ab[key])}</span><div class="cd" id="cd_\${i}_\${key}"></div></div>\`
      ).join('');
    abilityWrap.appendChild(group);
  });
}

function startGame(){
  document.getElementById('startScreen').classList.add('hidden');
  document.getElementById('koScreen').classList.add('hidden');
  document.getElementById('quizScreen').classList.add('hidden');

  // tear down any previous match's fighter models before building new ones
  fighters.forEach(f=> scene.remove(f.model));
  fighters = [];
  // local mode's iframe can run several matches in a row (Rematch /
  // Change Players) without a fresh page load — clear anything left over
  // from the previous one so it doesn't leak into this match.
  removeBonusPickup();
  bonusSpawnAt = 6 + Math.random()*4;
  quizActive = false;
  pendingQuizNetwork = null;

  const activeSlots = slotConfigs
    .map((s,i)=>({ ...s, themeIndex:i, schemeIndex:i }))
    .filter(s=> s.mode !== 'empty');
  const positions = spawnLayout(activeSlots.length);

  activeSlots.forEach((slot, i)=>{
    const theme = PLAYER_THEMES[slot.themeIndex];
    const model = buildFighter(theme.main, theme.accent);
    scene.add(model);
    const scheme = slot.mode === 'human' ? CONTROL_SCHEMES[slot.schemeIndex] : null;
    const f = newFighterState(model, positions[i].x, positions[i].z, theme.hex, slot.name || DEFAULT_NAMES[slot.themeIndex], scheme, slot.mode==='cpu', slot.themeIndex);
    f.aiTimer = 0;
    fighters.push(f);
  });

  buildHudAndAbilityDom();
  timeLeft = 60;
  gameActive = true;
}
`;
