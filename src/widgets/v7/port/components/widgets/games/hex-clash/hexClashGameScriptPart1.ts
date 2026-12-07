/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

// Part 1 of HEX_CLASH_GAME_HTML's big inline <script> body
// (hexClashGameHtml.ts) — split purely to keep every file under the
// project's 500-line convention; concatenated back together in that file
// via template-literal interpolation, so this is byte-identical to what
// used to be inline there. See hexClashGameHtml.ts's own doc comment for
// why this is one big plain string instead of real React/TS.
export const HEX_CLASH_GAME_SCRIPT_PART1 = `if(typeof THREE === 'undefined'){
  document.getElementById('fatalError').classList.remove('hidden');
  document.getElementById('fatalError').innerHTML = 'Three.js failed to load from the CDN. Check your internet connection and reopen the file.';
}

/* ============================================================
   PLAYER THEMES & CONTROL SCHEMES (up to 4 local fighters,
   one shared keyboard — every key below is used by exactly one
   slot, verified by hand, so no two fighters ever fight over the
   same key. Jump (Space) is deliberately shared by everyone.)
   ============================================================ */
const PLAYER_THEMES = [
  { main:0x00b8d4, accent:0x00e5ff, hex:'#00e5ff', label:'CYAN' },
  { main:0xd6009c, accent:0xff2fd0, hex:'#ff2fd0', label:'MAGENTA' },
  { main:0x0a8a2e, accent:0x39ff14, hex:'#39ff14', label:'GREEN' },
  { main:0xa87400, accent:0xffcc00, hex:'#ffcc00', label:'AMBER' },
];
const DEFAULT_NAMES = ['PROFESSOR HEX', 'AGENT BYTE', 'CIRCUIT SAGE', 'BINARY GHOST'];
const CONTROL_SCHEMES = [
  { move:{left:'a',right:'d',fwd:'w',back:'s'}, ab:{sword:'1',hex:'2',dodge:'3',ai:'4'},
    label:'A/D/W/S move · Space jump · 1 2 3 4 abilities' },
  { move:{left:'ArrowLeft',right:'ArrowRight',fwd:'ArrowUp',back:'ArrowDown'}, ab:{sword:'7',hex:'8',dodge:'9',ai:'0'},
    label:'Arrow keys move · Space jump · 7 8 9 0 abilities' },
  { move:{left:'j',right:'l',fwd:'i',back:'k'}, ab:{sword:'u',hex:'o',dodge:'p',ai:'['},
    label:'I/J/K/L move · Space jump · U O P [ abilities' },
  { move:{left:'f',right:'h',fwd:'t',back:'g'}, ab:{sword:'c',hex:'v',dodge:'5',ai:'6'},
    label:'T/F/G/H move · Space jump · C V 5 6 abilities' },
];
const KEY_DISPLAY = { ArrowLeft:'←', ArrowRight:'→', ArrowUp:'↑', ArrowDown:'↓' };
function displayKey(k){ return (KEY_DISPLAY[k] || k).toUpperCase(); }

/* ============================================================
   BONUS QUIZ QUESTION BANK
   Mostly general IT knowledge, with the occasional Maths/Science
   question mixed in (roughly 70/15/15) — picked at random whenever a
   fighter collects a glowing bonus pickup (see spawnBonusPickup below).
   ============================================================ */
const QUIZ_BANK = [
  { subject:'IT', q:'What does "CPU" stand for?', options:['Central Processing Unit','Computer Personal Unit','Central Program Utility','Core Processing Utility'], correct:0 },
  { subject:'IT', q:'What does "RAM" stand for?', options:['Read Access Memory','Random Access Memory','Rapid Allocation Module','Run Access Memory'], correct:1 },
  { subject:'IT', q:'What does "HTML" stand for?', options:['Hyper Trainer Marking Language','HighText Machine Language','Hyper Text Markup Language','Home Tool Markup Language'], correct:2 },
  { subject:'IT', q:'What does "URL" stand for?', options:['Uniform Resource Locator','Universal Reference Link','User Redirect Locator','Unified Retrieval Line'], correct:0 },
  { subject:'IT', q:'What is the binary representation of the decimal number 5?', options:['100','111','101','110'], correct:2 },
  { subject:'IT', q:'Which of these is a programming language?', options:['Photoshop','Python','Excel','Bluetooth'], correct:1 },
  { subject:'IT', q:'What does "CPU cache" primarily help with?', options:['Cooling the processor','Speeding up frequently-used data access','Increasing screen resolution','Charging the battery'], correct:1 },
  { subject:'IT', q:'What does "GUI" stand for?', options:['General User Instruction','Graphical User Interface','Global Unified Index','Guided User Input'], correct:1 },
  { subject:'IT', q:'What unit is data storage measured in, from smallest?', options:['Byte, Bit, Kilobyte','Bit, Byte, Kilobyte','Kilobyte, Byte, Bit','Byte, Kilobyte, Bit'], correct:1 },
  { subject:'IT', q:'What is malicious software commonly called?', options:['Firmware','Malware','Freeware','Shareware'], correct:1 },
  { subject:'IT', q:'What does "Wi-Fi" let devices connect without?', options:['Electricity','Cables','A screen','A battery'], correct:1 },
  { subject:'IT', q:'What does "IP" stand for in "IP address"?', options:['Internet Protocol','Internal Processor','Information Packet','Interface Point'], correct:0 },
  { subject:'IT', q:'Which of these best describes an algorithm?', options:['A type of virus','A step-by-step set of instructions','A hardware component','A file format'], correct:1 },
  { subject:'IT', q:'What does "CSS" style on a webpage?', options:['The database','The server','The visual appearance','The domain name'], correct:2 },
  { subject:'IT', q:'What does "CPU clock speed" measure?', options:['How many cycles it completes per second','How much storage it has','How many USB ports it has','How much it weighs'], correct:0 },
  { subject:'IT', q:'What is a "bug" in programming?', options:['A cooling fan','An error in the code','A type of cable','A security certificate'], correct:1 },
  { subject:'IT', q:'What does "encryption" do to data?', options:['Deletes it permanently','Compresses it to save space','Scrambles it so only authorised parties can read it','Backs it up automatically'], correct:2 },
  { subject:'IT', q:'Who originally created the Python programming language?', options:['Guido van Rossum','Bill Gates','Steve Jobs','Mark Zuckerberg'], correct:0 },
  { subject:'IT', q:'What does "OS" stand for?', options:['Online Server','Operating System','Output Signal','Open Source'], correct:1 },
  { subject:'IT', q:'A "loop" in programming is used to...', options:['Repeat a block of code','Delete a variable','Connect to the internet','Format a hard drive'], correct:0 },
  { subject:'Maths', q:'What is 12 × 8?', options:['96','88','108','86'], correct:0 },
  { subject:'Maths', q:'What is the square root of 144?', options:['11','12','13','14'], correct:1 },
  { subject:'Maths', q:'What is 7² (7 squared)?', options:['14','21','49','56'], correct:2 },
  { subject:'Science', q:'What is the chemical symbol for Gold?', options:['Go','Gd','Au','Ag'], correct:2 },
  { subject:'Science', q:'Which planet is known as the Red Planet?', options:['Venus','Mars','Jupiter','Saturn'], correct:1 },
  { subject:'Science', q:'What gas do plants absorb from the air for photosynthesis?', options:['Oxygen','Nitrogen','Carbon Dioxide','Hydrogen'], correct:2 },
];
const BONUS_EFFECTS = [
  { id:'heal', label:'+25 HP', apply:(f)=>{ f.hp = Math.min(f.maxHp, f.hp + 25); } },
  { id:'speed', label:'Speed Boost (8s)', apply:(f)=>{ f.speedBoostT = 8; } },
  { id:'power', label:'Power Boost (8s)', apply:(f)=>{ f.powerBoostT = 8; } },
];

/* ============================================================
   MATRIX / BINARY RAIN BACKGROUND
   ============================================================ */
const rainCanvas = document.getElementById('matrixRain');
const rctx = rainCanvas.getContext('2d');
let rainCols = [];
const rainColors = ['#00e5ff','#ff2fd0','#39ff14','#ffcc00'];
function setupRain(){
  rainCanvas.width = window.innerWidth;
  rainCanvas.height = window.innerHeight;
  const fontSize = 16;
  const colCount = Math.floor(rainCanvas.width / fontSize);
  rainCols = new Array(colCount).fill(0).map(()=> Math.random()*-100);
}
setupRain();
function drawRain(){
  rctx.fillStyle = 'rgba(8,11,31,0.18)';
  rctx.fillRect(0,0,rainCanvas.width,rainCanvas.height);
  const fontSize = 16;
  rctx.font = fontSize+'px monospace';
  for(let i=0;i<rainCols.length;i++){
    const char = Math.random() > 0.5 ? '1' : '0';
    const color = rainColors[i % rainColors.length];
    rctx.fillStyle = color;
    rctx.globalAlpha = 0.55;
    rctx.fillText(char, i*fontSize, rainCols[i]*fontSize);
    rctx.globalAlpha = 1;
    if(rainCols[i]*fontSize > rainCanvas.height && Math.random() > 0.975){
      rainCols[i] = 0;
    }
    rainCols[i]++;
  }
}

/* ============================================================
   THREE.JS SCENE SETUP
   ============================================================ */
const container = document.getElementById('threeContainer');
const scene = new THREE.Scene();
scene.fog = new THREE.FogExp2(0x080b1f, 0.022);

const camera = new THREE.PerspectiveCamera(50, window.innerWidth/window.innerHeight, 0.1, 200);
// Pulled back/up slightly from the original 1v1 framing so a 4-fighter
// arena (wider ARENA bounds below) still fits comfortably in view.
const BASE_CAM_POS = new THREE.Vector3(0, 5.6, 19);
camera.position.copy(BASE_CAM_POS);
camera.lookAt(0, 2.0, 0);
let camShake = 0;
let hitStopT = 0;

/* Floating damage numbers (HTML overlay, projected from world space) */
const dmgNumberContainer = document.createElement('div');
dmgNumberContainer.style.cssText = 'position:fixed;inset:0;z-index:6;pointer-events:none;overflow:hidden;';
document.body.appendChild(dmgNumberContainer);
const floatingNumbers = [];
function spawnDamageNumber(x, y, z, dmg, colorHex){
  const el = document.createElement('div');
  el.textContent = '-' + dmg;
  el.style.cssText = 'position:absolute;font-family:Orbitron,sans-serif;font-weight:900;'+
    'font-size:'+(dmg>=14?'26px':'19px')+';color:'+colorHex+';text-shadow:0 0 8px '+colorHex+',0 0 2px #000;'+
    'transform:translate(-50%,-50%);will-change:transform,opacity;';
  dmgNumberContainer.appendChild(el);
  floatingNumbers.push({ el, pos:new THREE.Vector3(x,y,z), life:0.9, vy:1.6 });
}
function updateDamageNumbers(dt){
  const v = new THREE.Vector3();
  for(let i=floatingNumbers.length-1;i>=0;i--){
    const n = floatingNumbers[i];
    n.life -= dt;
    n.pos.y += n.vy*dt;
    v.copy(n.pos).project(camera);
    const sx = (v.x*0.5+0.5)*window.innerWidth;
    const sy = (1-(v.y*0.5+0.5))*window.innerHeight;
    n.el.style.left = sx+'px';
    n.el.style.top = sy+'px';
    n.el.style.opacity = Math.max(0, n.life/0.9);
    if(n.life <= 0){ dmgNumberContainer.removeChild(n.el); floatingNumbers.splice(i,1); }
  }
}

const renderer = new THREE.WebGLRenderer({ antialias:true, alpha:true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio,2));
renderer.setSize(window.innerWidth, window.innerHeight);
container.appendChild(renderer.domElement);

// Lights
scene.add(new THREE.AmbientLight(0x445566, 0.9));
const dirLight = new THREE.DirectionalLight(0xffffff, 0.6);
dirLight.position.set(3,10,6);
scene.add(dirLight);
// One point light per possible fighter slot, repositioned onto whichever
// fighter is actually using that slot each frame (see the render loop).
const slotLights = PLAYER_THEMES.map(t=>{
  const l = new THREE.PointLight(t.accent, 3, 14);
  scene.add(l);
  return l;
});

// Floor - neon hex/grid arena. Widened from the original 1v1 arena so up
// to 4 fighters spread around it have real room to maneuver.
const floorGeo = new THREE.PlaneGeometry(32, 20, 1, 1);
const floorMat = new THREE.MeshStandardMaterial({ color:0x0c1230, metalness:0.3, roughness:0.7, transparent:true, opacity:0.9 });
const floor = new THREE.Mesh(floorGeo, floorMat);
floor.rotation.x = -Math.PI/2;
scene.add(floor);

const grid = new THREE.GridHelper(32, 40, 0x00e5ff, 0xff2fd0);
grid.position.y = 0.01;
grid.material.transparent = true;
grid.material.opacity = 0.32;
scene.add(grid);

// glowing ring boundary
const ringGeo = new THREE.RingGeometry(9.2, 9.45, 64);
const ringMat = new THREE.MeshBasicMaterial({ color:0xffcc00, side:THREE.DoubleSide, transparent:true, opacity:0.5 });
const ring = new THREE.Mesh(ringGeo, ringMat);
ring.rotation.x = -Math.PI/2;
ring.position.y = 0.02;
scene.add(ring);

/* ============================================================
   FIGHTER MODEL BUILDER (unchanged from the 1v1 original — reused
   once per active fighter, however many are in this match)
   ============================================================ */
function buildFighter(mainColor, accentColor){
  const group = new THREE.Group();

  const bodyMat = new THREE.MeshStandardMaterial({ color: mainColor, emissive: mainColor, emissiveIntensity: 0.35, metalness:0.4, roughness:0.4 });
  const accentMat = new THREE.MeshStandardMaterial({ color: accentColor, emissive: accentColor, emissiveIntensity: 0.9, metalness:0.2, roughness:0.3 });
  const darkMat = new THREE.MeshStandardMaterial({ color: 0x11131f, metalness:0.6, roughness:0.5 });
  const faceMat = new THREE.MeshStandardMaterial({ color: 0x060912, metalness:0.5, roughness:0.4 });
  const eyeMat = new THREE.MeshStandardMaterial({ color: accentColor, emissive: accentColor, emissiveIntensity: 1.6 });
  const mouthMat = new THREE.MeshStandardMaterial({ color: accentColor, emissive: accentColor, emissiveIntensity: 0.8, transparent:true, opacity:0.9 });

  function buildLeg(xOff){
    const hip = new THREE.Group();
    hip.position.set(xOff, 1.0, 0);
    const thighGeo = new THREE.CylinderGeometry(0.14,0.12,0.5,10);
    const thigh = new THREE.Mesh(thighGeo, darkMat);
    thigh.position.y = -0.25;
    hip.add(thigh);
    const knee = new THREE.Group();
    knee.position.set(0,-0.5,0);
    hip.add(knee);
    const shinGeo = new THREE.CylinderGeometry(0.115,0.09,0.5,10);
    const shin = new THREE.Mesh(shinGeo, darkMat);
    shin.position.y = -0.25;
    knee.add(shin);
    const footGeo = new THREE.BoxGeometry(0.22,0.1,0.34);
    const foot = new THREE.Mesh(footGeo, darkMat);
    foot.position.set(0,-0.51,0.08);
    knee.add(foot);
    group.add(hip);
    return { hip, knee, foot };
  }
  const legL = buildLeg(-0.22);
  const legR = buildLeg(0.22);

  const torsoGeo = new THREE.BoxGeometry(0.85,1.0,0.5);
  const torso = new THREE.Mesh(torsoGeo, bodyMat);
  torso.position.y = 1.5;
  group.add(torso);

  const stripeGeo = new THREE.BoxGeometry(0.87,0.12,0.52);
  const stripe = new THREE.Mesh(stripeGeo, accentMat);
  stripe.position.y = 1.5;
  group.add(stripe);

  const headGeo = new THREE.SphereGeometry(0.34, 16, 16);
  const head = new THREE.Mesh(headGeo, bodyMat);
  head.position.y = 2.38;
  group.add(head);

  const faceGeo = new THREE.BoxGeometry(0.44,0.32,0.05);
  const face = new THREE.Mesh(faceGeo, faceMat);
  face.position.set(0, 2.4, 0.28);
  group.add(face);

  const eyeGeo = new THREE.BoxGeometry(0.1,0.1,0.04);
  const eyeL = new THREE.Mesh(eyeGeo, eyeMat);
  eyeL.position.set(-0.12, 2.44, 0.32);
  group.add(eyeL);
  const eyeR = new THREE.Mesh(eyeGeo, eyeMat.clone());
  eyeR.position.set(0.12, 2.44, 0.32);
  group.add(eyeR);

  const mouthGeo = new THREE.BoxGeometry(0.2,0.045,0.03);
  const mouth = new THREE.Mesh(mouthGeo, mouthMat);
  mouth.position.set(0, 2.30, 0.32);
  group.add(mouth);

  function buildArm(xOff){
    const shoulder = new THREE.Group();
    shoulder.position.set(xOff, 2.05, 0);
    const upperGeo = new THREE.CylinderGeometry(0.115,0.1,0.42,10);
    const upper = new THREE.Mesh(upperGeo, darkMat);
    upper.position.y = -0.21;
    shoulder.add(upper);
    const elbow = new THREE.Group();
    elbow.position.set(0,-0.42,0);
    shoulder.add(elbow);
    const foreGeo = new THREE.CylinderGeometry(0.095,0.085,0.4,10);
    const fore = new THREE.Mesh(foreGeo, darkMat);
    fore.position.y = -0.2;
    elbow.add(fore);
    group.add(shoulder);
    return { shoulder, elbow };
  }
  const armL = buildArm(-0.58);
  armL.elbow.rotation.x = 0.15;
  const armR = buildArm(0.58);

  const swordGroup = new THREE.Group();
  const bladeGeo = new THREE.BoxGeometry(0.1,0.9,0.05);
  const bladeMat = new THREE.MeshStandardMaterial({ color: accentColor, emissive: accentColor, emissiveIntensity: 1.4, transparent:true, opacity:0.95 });
  const blade = new THREE.Mesh(bladeGeo, bladeMat);
  blade.position.set(0,0.5,0);
  swordGroup.add(blade);
  const hiltGeo = new THREE.BoxGeometry(0.14,0.2,0.14);
  const hilt = new THREE.Mesh(hiltGeo, darkMat);
  swordGroup.add(hilt);
  swordGroup.position.set(0,-0.42,0);
  armR.elbow.add(swordGroup);

  const badgeGeo = new THREE.TorusGeometry(0.28, 0.045, 8, 6);
  const badge = new THREE.Mesh(badgeGeo, accentMat);
  badge.position.y = 2.95;
  badge.rotation.x = Math.PI/2;
  group.add(badge);

  const slashGeo = new THREE.BufferGeometry();
  const slashSegs = 10;
  const slashPositions = new Float32Array((slashSegs+1)*3*2);
  slashGeo.setAttribute('position', new THREE.BufferAttribute(slashPositions, 3));
  const slashIndices = [];
  for(let i=0;i<slashSegs;i++){ slashIndices.push(i*2,i*2+1,i*2+2, i*2+1,i*2+3,i*2+2); }
  slashGeo.setIndex(slashIndices);
  const slashMat = new THREE.MeshBasicMaterial({ color: accentColor, transparent:true, opacity:0, side:THREE.DoubleSide, blending:THREE.AdditiveBlending, depthWrite:false });
  const slash = new THREE.Mesh(slashGeo, slashMat);
  slash.frustumCulled = false;
  group.add(slash);

  group.userData.armPivotR = armR.shoulder;
  group.userData.elbowR = armR.elbow;
  group.userData.shoulderL = armL.shoulder;
  group.userData.elbowL = armL.elbow;
  group.userData.blade = blade;
  group.userData.badge = badge;
  group.userData.hipL = legL.hip;
  group.userData.kneeL = legL.knee;
  group.userData.hipR = legR.hip;
  group.userData.kneeR = legR.knee;
  group.userData.torso = torso;
  group.userData.head = head;
  group.userData.eyeL = eyeL;
  group.userData.eyeR = eyeR;
  group.userData.mouth = mouth;
  group.userData.slash = slash;
  group.userData.slashSegs = slashSegs;
  group.userData.baseMats = [bodyMat, accentMat];
  group.userData.accentColor = accentColor;
  [bodyMat, accentMat].forEach(m=>{
    m.userData.origEmissiveHex = m.emissive.getHex();
    m.userData.origIntensity = m.emissiveIntensity;
  });
  return group;
}
`;
