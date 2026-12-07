/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { HEX_CLASH_GAME_SCRIPT_PART1 } from './hexClashGameScriptPart1';
import { HEX_CLASH_GAME_SCRIPT_PART2 } from './hexClashGameScriptPart2';
import { HEX_CLASH_GAME_SCRIPT_PART3 } from './hexClashGameScriptPart3';
import { HEX_CLASH_GAME_SCRIPT_PART4 } from './hexClashGameScriptPart4';
import { HEX_CLASH_GAME_SCRIPT_PART5 } from './hexClashGameScriptPart5';

// Self-contained HTML/Three.js game, rendered inside an <iframe srcDoc=...>
// by HexClashBlock.tsx — kept as one plain HTML string (not ported into
// React) because it's a real-time, imperative Three.js render loop with no
// natural React re-render boundaries; an iframe sandbox avoids fighting
// React's lifecycle for something that manages its own animation frame,
// input listeners, and DOM entirely on its own terms.
//
// Originally a strict 1v1 (Player vs CPU, or two players sharing one
// keyboard) fighting game. Generalized here to up to 4 simultaneous local
// fighters sharing one screen/keyboard, each with its own non-overlapping
// control scheme (see CONTROL_SCHEMES) — "inviting" classmates into a match
// is the Fighter Setup screen below: pick Human/CPU/Empty and a name for
// slots 2-4, no network play involved. Every place the original code
// referenced a single fixed `opponent` (melee hit-check, hex bolts, drone
// swarms, the CPU AI, win-condition) now resolves the nearest living enemy
// at the moment it matters instead, since a free-for-all has more than one
// possible target.
export const HEX_CLASH_GAME_HTML = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>HEX CLASH // Computer Scientist Showdown</title>
<meta name="viewport" content="width=device-width, initial-scale=1.0">
<link href="/vendor/fonts/orbitron/latin-500.css" rel="stylesheet">
<link href="/vendor/fonts/orbitron/latin-700.css" rel="stylesheet">
<link href="/vendor/fonts/orbitron/latin-900.css" rel="stylesheet">
<link href="/vendor/fonts/share-tech-mono/latin-400.css" rel="stylesheet">
<style>
  :root{
    --bg:#080b1f;
    --amber:#ffcc00;
    --green:#39ff14;
    --red:#ff3860;
    --panel:rgba(8,12,35,0.72);
  }
  *{box-sizing:border-box;}
  html,body{
    margin:0;padding:0;height:100%;width:100%;overflow:hidden;
    background:var(--bg);
    font-family:'Share Tech Mono',monospace;
    color:#dff8ff;
  }
  #matrixRain{
    position:fixed;inset:0;z-index:0;
  }
  #threeContainer{
    position:fixed;inset:0;z-index:1;
  }
  #threeContainer canvas{display:block;}

  .glow-text{
    font-family:'Orbitron',sans-serif;
    text-shadow:0 0 6px currentColor, 0 0 18px currentColor;
  }

  /* ---------- HUD (built dynamically for 2-4 fighters) ---------- */
  #hud{
    position:fixed;top:0;left:0;right:0;z-index:5;
    display:flex;justify-content:center;align-items:flex-start;
    gap:10px;flex-wrap:wrap;
    padding:14px 16px;pointer-events:none;
  }
  .hp-block{width:180px;}
  .fighter-name{
    font-family:'Orbitron',sans-serif;font-weight:700;font-size:12px;
    letter-spacing:1.5px;margin-bottom:5px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;
  }
  .hp-bar-outer{
    height:16px;border:2px solid rgba(255,255,255,0.25);
    background:rgba(0,0,0,0.45);border-radius:4px;overflow:hidden;
    position:relative;
    box-shadow:0 0 12px rgba(0,0,0,0.6) inset;
  }
  .hp-bar-inner{
    height:100%;width:100%;transition:width .25s ease-out;
  }

  #centerHud{
    text-align:center;padding-top:2px;min-width:110px;order:99;
  }
  #timer{
    font-family:'Orbitron',sans-serif;font-size:26px;font-weight:900;
    color:var(--amber);text-shadow:0 0 10px var(--amber);
  }
  #vsLabel{font-size:10px;letter-spacing:3px;opacity:.7;margin-top:1px;}

  /* ---------- Ability bars (built dynamically, one group per human) ---------- */
  #abilityWrap{
    position:fixed;bottom:14px;left:0;right:0;z-index:5;
    display:flex;justify-content:center;gap:24px;flex-wrap:wrap;pointer-events:none;
  }
  .ability-group{display:flex;gap:8px;background:var(--panel);
    border:1px solid rgba(255,255,255,0.15);border-radius:10px;padding:7px 10px;
    backdrop-filter:blur(3px);align-items:center;
  }
  .ability-group .glabel{font-family:'Orbitron',sans-serif;font-size:9px;letter-spacing:1px;margin-right:2px;white-space:nowrap;}
  .ability{
    width:44px;height:44px;border-radius:8px;position:relative;
    display:flex;align-items:center;justify-content:center;
    font-size:18px;border:2px solid rgba(255,255,255,0.3);
    background:rgba(255,255,255,0.05);overflow:hidden;
  }
  .ability .cd{
    position:absolute;left:0;right:0;bottom:0;background:rgba(0,0,0,0.72);
    height:0%;transition:height .1s linear;
  }
  .ability .key{
    position:absolute;top:2px;right:3px;font-size:8px;opacity:.75;
  }

  /* ---------- Overlays ---------- */
  .overlay{
    position:fixed;inset:0;z-index:10;
    display:flex;flex-direction:column;align-items:center;justify-content:center;
    background:radial-gradient(circle at 50% 40%, rgba(15,20,50,0.92), rgba(3,4,14,0.98));
    text-align:center;padding:20px;overflow-y:auto;
  }
  .hidden{display:none !important;}
  .title{
    font-family:'Orbitron',sans-serif;font-weight:900;font-size:clamp(28px,5vw,56px);
    letter-spacing:4px;background:linear-gradient(90deg,#00e5ff,var(--amber),#ff2fd0);
    -webkit-background-clip:text;background-clip:text;color:transparent;
    text-shadow:0 0 30px rgba(0,229,255,0.35);margin:0 0 6px 0;
  }
  .subtitle{opacity:.8;margin-bottom:20px;letter-spacing:2px;font-size:12px;}
  .btn{
    font-family:'Orbitron',sans-serif;font-weight:700;letter-spacing:1px;
    background:linear-gradient(135deg, rgba(0,229,255,0.18), rgba(255,47,208,0.18));
    border:2px solid #00e5ff;color:#e8ffff;padding:10px 20px;margin:6px;
    border-radius:8px;cursor:pointer;font-size:13px;transition:transform .12s, box-shadow .12s;
    pointer-events:all;
  }
  .btn:hover{transform:translateY(-2px);box-shadow:0 0 18px #00e5ff;}
  .btn.big{font-size:16px;padding:14px 34px;}
  .btn.small{font-size:10px;padding:6px 12px;margin:3px;}
  .btn.active{background:linear-gradient(135deg, rgba(255,204,0,0.35), rgba(255,204,0,0.18));border-color:var(--amber);color:var(--amber);}

  /* ---------- Fighter Setup ("invite" screen) ---------- */
  #setupGrid{
    display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));
    gap:14px;max-width:920px;width:100%;margin:14px 0 22px 0;
  }
  .slot-card{
    background:var(--panel);border:2px solid rgba(255,255,255,0.15);border-radius:12px;
    padding:14px;text-align:left;pointer-events:all;
  }
  .slot-card h4{margin:0 0 8px 0;font-family:'Orbitron',sans-serif;font-size:12px;letter-spacing:1.5px;display:flex;align-items:center;gap:6px;}
  .slot-swatch{width:12px;height:12px;border-radius:3px;display:inline-block;flex-shrink:0;}
  .slot-modes{display:flex;gap:4px;margin-bottom:8px;}
  .slot-name-input{
    width:100%;background:rgba(0,0,0,0.4);border:1px solid rgba(255,255,255,0.25);
    border-radius:6px;padding:7px 9px;color:#e8ffff;font-family:'Share Tech Mono',monospace;
    font-size:12px;pointer-events:all;
  }
  .slot-scheme{font-size:9px;opacity:.65;margin-top:6px;line-height:1.5;}

  #koText{
    font-family:'Orbitron',sans-serif;font-weight:900;font-size:clamp(36px,7vw,80px);
    letter-spacing:6px;color:var(--red);text-shadow:0 0 30px var(--red);
    margin-bottom:6px;
  }
  #winnerText{font-family:'Orbitron',sans-serif;font-size:18px;letter-spacing:2px;margin-bottom:22px;}

  #helpToggle{
    position:fixed;top:14px;right:14px;z-index:6;pointer-events:all;
    font-size:10px;opacity:.5;cursor:pointer;background:none;border:1px solid #446;
    color:#dff8ff;padding:5px 9px;border-radius:6px;font-family:'Share Tech Mono',monospace;
  }
  #helpToggle:hover{opacity:1;}
</style>
</head>
<body>

<canvas id="matrixRain"></canvas>
<div id="threeContainer"></div>

<!-- HUD (populated by JS for the active fighter count) -->
<div id="hud">
  <div id="centerHud">
    <div id="timer">60</div>
    <div id="vsLabel">HEX CLASH</div>
  </div>
</div>

<!-- Ability bar (populated by JS, one group per human fighter) -->
<div id="abilityWrap"></div>

<!-- Start / Fighter Setup screen -->
<div class="overlay" id="startScreen">
  <div class="title">HEX CLASH</div>
  <div class="subtitle glow-text">UP TO 4 COMPUTER SCIENTISTS. ONE ARENA. ONE COMPILE-OFF.</div>

  <div id="setupGrid"></div>

  <button class="btn big" id="btnStart" style="border-color:var(--amber);color:var(--amber);">START FIGHT</button>
  <div id="setupWarning" style="color:var(--red);font-size:11px;margin-top:8px;min-height:14px;"></div>
</div>

<!-- KO screen -->
<div class="overlay hidden" id="koScreen">
  <div id="koText">K.O.</div>
  <div id="winnerText" class="glow-text"></div>
  <button class="btn big" id="btnRematch">REMATCH (SAME SETUP)</button>
  <button class="btn" id="btnResetup">CHANGE PLAYERS</button>
</div>

<!-- Bonus quiz screen -->
<div class="overlay hidden" id="quizScreen">
  <div id="quizSubject" class="subtitle glow-text" style="color:var(--amber);"></div>
  <div id="quizFighterName" class="title" style="font-size:clamp(20px,3.5vw,32px);"></div>
  <div id="quizQuestion" style="max-width:640px;font-size:16px;font-weight:700;margin:14px 0 22px 0;line-height:1.5;"></div>
  <div id="quizOptions" style="display:grid;grid-template-columns:repeat(auto-fit,minmax(220px,1fr));gap:10px;max-width:680px;width:100%;"></div>
  <div id="quizTimerBar" style="width:280px;max-width:80vw;height:6px;background:rgba(255,255,255,0.15);border-radius:4px;margin-top:22px;overflow:hidden;">
    <div id="quizTimerFill" style="height:100%;width:100%;background:var(--amber);transition:width .1s linear;"></div>
  </div>
  <div id="quizResult" style="margin-top:14px;font-size:13px;font-weight:900;letter-spacing:1px;min-height:18px;"></div>
</div>

<button id="helpToggle">CONTROLS — click to hide</button>

<script src="/vendor/three/three.min.js"></script>
<div id="fatalError" class="hidden" style="position:fixed;inset:0;z-index:9999;background:#1a0000;color:#ff8080;font-family:monospace;padding:40px;overflow:auto;"></div>
<script>
window.addEventListener('error', function(e){
  var el = document.getElementById('fatalError');
  el.classList.remove('hidden');
  el.innerHTML += '<div>ERROR: '+ (e.message||e) +' (line '+e.lineno+')</div>';
});
</script>
<script>
${HEX_CLASH_GAME_SCRIPT_PART1}
${HEX_CLASH_GAME_SCRIPT_PART2}
${HEX_CLASH_GAME_SCRIPT_PART3}
${HEX_CLASH_GAME_SCRIPT_PART4}
${HEX_CLASH_GAME_SCRIPT_PART5}
</script>
</body>
</html>
`;
