export const PATH_BUILDER_STYLES = `
  ::-webkit-scrollbar {
    width: 8px;
    height: 8px;
  }
  ::-webkit-scrollbar-track {
    background: transparent;
  }
  ::-webkit-scrollbar-thumb {
    background: rgba(156, 163, 175, 0.4);
    border-radius: 4px;
  }
  ::-webkit-scrollbar-thumb:hover {
    background: rgba(107, 114, 128, 0.7);
  }
  * {
    scrollbar-width: thin;
    scrollbar-color: rgba(156, 163, 175, 0.4) transparent;
  }
  :root{
    --bg: #0f1424;
    --bg-grid-dot: #232a49;
    --panel: #171d33;
    --panel-raised: #1d2440;
    --line: #2a3155;
    --text: #d7dcf2;
    --text-dim: #8891b8;
    --teal: #3ddc97;
    --teal-dim: #1f6b4d;
    --amber: #f2b544;
    --rose: #f2607a;
    --violet: #8b7cf6;
    --font-display: sans-serif;
    --font-body: sans-serif;
    --font-mono: monospace;
  }
  *{box-sizing:border-box;}
  html,body{margin:0;height:100%;background:var(--bg);color:var(--text);font-family:var(--font-body);overflow:hidden;}
  #app{display:flex;flex-direction:column;height:100vh;}
  header{
    display:flex;align-items:center;justify-content:space-between;
    padding:10px 16px;background:var(--panel);border-bottom:1px solid var(--line);
    flex-shrink:0;
  }
  .brand{display:flex;align-items:center;gap:10px;}
  .brand .mark{
    font-family:var(--font-mono);font-size:11px;letter-spacing:.12em;color:var(--teal);
    border:1px solid var(--teal-dim);border-radius:4px;padding:2px 6px;
  }
  .brand h1{font-weight:600;font-size:16px;margin:0;letter-spacing:.01em;display:flex;align-items:center;gap:6px;}
  .toolbar{display:flex;align-items:center;gap:8px;}
  .tool-select{
    background:var(--panel-raised);color:var(--text);border:1px solid var(--line);
    border-radius:6px;padding:6px 10px;font-size:12px;font-weight:600;cursor:pointer;outline:none;
    transition: border-color .15s;
  }
  .tool-select:hover{border-color:var(--teal);}
  button.tool{
    font-family:var(--font-body);font-weight:500;font-size:12px;color:var(--text);
    background:var(--panel-raised);border:1px solid var(--line);border-radius:7px;
    padding:6px 12px;cursor:pointer;transition:border-color .15s, transform .1s;
    display:flex;align-items:center;gap:6px;
  }
  button.tool:hover{border-color:var(--teal-dim);}
  main{flex:1;display:flex;min-height:0;}
  aside.sidebar{
    width:212px;flex-shrink:0;background:var(--panel);border-right:1px solid var(--line);
    padding:16px 14px;overflow-y:auto;
  }
  .sidebar h2{
    font-family:var(--font-mono);font-size:10.5px;letter-spacing:.14em;text-transform:uppercase;
    color:var(--text-dim);margin:4px 0 12px;
  }
  .node-template{
    display:flex;align-items:center;gap:10px;
    padding:10px 11px;margin-bottom:8px;border-radius:8px;
    background:var(--panel-raised);border:1px solid var(--line);
    cursor:grab;user-select:none;
    font-size:13px;font-weight:500;color:var(--text);
    transition: transform 0.15s, box-shadow 0.15s;
  }
  .node-template:hover{ transform: translateY(-2px); }
  .node-template .dot{width:9px;height:9px;border-radius:3px;flex-shrink:0;}
  .canvas-wrap{
    flex:1;overflow:auto;position:relative;
    background-color:var(--bg);
    background-image: radial-gradient(circle, var(--bg-grid-dot) 1px, transparent 1px);
    background-size: 22px 22px;
  }
  #canvas{position:relative;min-width:100%;min-height:100%;}
  svg#lines{position:absolute;top:0;left:0;width:100%;height:100%;pointer-events:none;}
  svg#lines path.conn{fill:none;stroke:var(--text-dim);stroke-width:2.5;pointer-events:stroke;cursor:pointer;transition: stroke 0.2s;}
  svg#lines path.conn.selected{stroke:var(--amber);}
  svg#lines path.conn-glow{fill:none;stroke:var(--teal);stroke-width:2.5;pointer-events:none;stroke-dasharray:6 7;opacity:.9;animation:flow 1.1s linear infinite;}
  svg#lines path.conn.selected + path.conn-glow{stroke:var(--amber);}
  svg#lines path.temp{fill:none;stroke:var(--teal);stroke-width:2.5;stroke-dasharray:5 6;opacity:.85;}
  @keyframes flow{ to { stroke-dashoffset:-13; } }
  .conn-label{position:absolute;transform:translate(-50%,-50%);background:var(--panel-raised);border:1px solid var(--line);border-radius:6px;font-family:var(--font-mono);font-size:11px;color:var(--text);padding:3px 8px;cursor:text;white-space:nowrap;}
  .conn-label.selected{border-color:var(--amber);color:var(--amber);}
  .conn-del{position:absolute;transform:translate(-50%,-50%);width:18px;height:18px;background:var(--rose);border-radius:50%;color:#2a0d13;font-size:12px;font-weight:700;display:flex;align-items:center;justify-content:center;cursor:pointer;line-height:1;}
  
  /* BASE NODE STYLES */
  .node{position:absolute;min-width:150px;max-width:230px;background:var(--panel-raised);border:1.5px solid var(--line);border-radius:10px;padding:10px 14px 11px;box-shadow:0 4px 14px rgba(0,0,0,.28);cursor:grab;transition: transform 0.2s, box-shadow 0.2s, border-color 0.2s;}
  .node.dragging{box-shadow:0 8px 26px rgba(0,0,0,.45);z-index:20;}
  .node .type-tag{font-family:var(--font-mono);font-size:9.5px;letter-spacing:.1em;text-transform:uppercase;display:inline-flex;align-items:center;gap:5px;margin-bottom:5px;padding-left:25px;}
  .node .type-tag .dot{width:7px;height:7px;border-radius:2px;}
  .node .label{font-size:13.5px;font-weight:500;line-height:1.35;outline:none;word-break:break-word; cursor:default;}
  .node.has-link .label { cursor:pointer; }
  .node.has-link .label:hover { text-decoration: underline; color: var(--teal); }
  .node.completed { border-color: var(--teal); background: rgba(61, 220, 151, 0.15); }
  .node.completed .label { color: var(--text-dim); }
  .node .node-view { display: block; padding-left:25px;}
  .node .node-edit { display: none; flex-direction: column; gap: 8px; margin-top: 8px; }
  .node.editing .node-view { display: none; }
  .node.editing .node-edit { display: flex; }
  .node.editing { z-index: 100; min-width: 220px; box-shadow: 0 10px 25px rgba(0,0,0,0.5); border-color: var(--teal); }
  
  .tick-btn {
    position: absolute; top: 10px; left: 5px;
    width: 20px; height: 20px; border-radius: 4px;
    background: var(--panel-raised); border: 1px solid var(--line);
    cursor: pointer; display: flex; align-items: center; justify-content: center;
    font-size: 14px; color: var(--teal);
  }
  .node.completed .tick-btn { background: var(--teal); color: var(--bg); }
  
  .conn.highlight { stroke: var(--teal); stroke-width: 4px; }
  .node.highlight { box-shadow: 0 0 15px var(--teal); }
  
  .label-input {
    width: 100%;
    min-height: 60px;
    background: rgba(0,0,0,0.3);
    border: 1px solid rgba(255,255,255,0.2);
    border-radius: 4px;
    color: white;
    padding: 6px;
    font-size: 13px;
    font-family: inherit;
    resize: vertical;
    outline: none;
  }
  .label-input:focus { border-color: var(--teal); }
  .edit-actions { display: flex; gap: 6px; }
  .link-btn, .save-btn, .delete-btn {
    border: none;
    border-radius: 4px;
    padding: 6px;
    font-size: 11px;
    font-weight: bold;
    cursor: pointer;
    font-family: inherit;
  }
  .link-btn { flex: 2; background: rgba(255,255,255,0.15); color: white; }
  .link-btn:hover { background: rgba(255,255,255,0.25); }
  .save-btn { flex: 1; background: var(--teal); color: var(--bg); }
  .save-btn:hover { filter: brightness(1.1); }
  .delete-btn { flex: 0; background: var(--rose); color: #2a0d13; }
  .delete-btn:hover { filter: brightness(1.1); }
  .node .close-btn{position:absolute;top:-7px;right:-7px;width:19px;height:19px;border-radius:50%;background:var(--text-dim);color:var(--bg);font-size:12px;font-weight:700;display:none;align-items:center;justify-content:center;cursor:pointer;border:2px solid var(--bg);}
  .node:hover .close-btn{display:flex;}
  .node.type-branch{border-radius:10px;background:linear-gradient(135deg, var(--panel-raised), #2a2140);}
  .pin{position:absolute;width:12px;height:12px;border-radius:50%;background:var(--bg);border:2px solid var(--teal);transform:translate(-50%,-50%);cursor:crosshair;transition:transform .1s, background .1s;}
  .pin:hover{background:var(--teal);transform:translate(-50%,-50%) scale(1.3);}
  .pin.top{top:0;left:50%;} .pin.bottom{top:100%;left:50%;} .pin.left{top:50%;left:0;} .pin.right{top:50%;left:100%;}
  .link-indicator { position: absolute; bottom: 4px; right: 8px; font-size: 10px; color: var(--amber); display:none;}
  .node.has-link .link-indicator { display: block; }
  
  body.student-mode .sidebar { display: none; }
  body.student-mode .toolbar { display: none; }
  body.student-mode .close-btn { display: none !important; }
  body.student-mode .conn-del { display: none !important; }
  body.student-mode .pin { display: none !important; }

  /* ========================================================= */
  /* AGE GROUP THEMES (AGE 11 - 18)                            */
  /* ========================================================= */

  /* --- AGE 11: BUBBLY CANDY & RAINBOW (Year 7) --- */
  body.theme-age11 {
    --bg: #1c0e3a;
    --bg-grid-dot: #ff79c6;
    --panel: #28124d;
    --panel-raised: #341864;
    --line: #ff79c6;
    --text: #ffe3f1;
    --teal: #00f0ff;
    --amber: #ffb86c;
    --rose: #ff5555;
  }
  body.theme-age11 .canvas-wrap {
    background-image: radial-gradient(circle, rgba(255,121,198,0.3) 2px, transparent 2px);
    background-size: 28px 28px;
  }
  body.theme-age11 .node {
    border-radius: 22px;
    border: 3.5px solid #ff79c6;
    background: linear-gradient(135deg, #3d1c7a, #231046);
    box-shadow: 0 8px 20px rgba(255, 121, 198, 0.25), inset 0 2px 4px rgba(255,255,255,0.3);
    font-family: 'Trebuchet MS', 'Segoe UI Rounded', sans-serif;
  }
  body.theme-age11 .node:hover {
    transform: translateY(-4px) scale(1.03);
    box-shadow: 0 12px 28px rgba(0, 240, 255, 0.4);
    border-color: #00f0ff;
  }
  body.theme-age11 .node .label { font-size: 15px; font-weight: 700; color: #fff; }
  body.theme-age11 .node .type-tag { font-size: 10px; font-weight: bold; color: #f1fa8c; }
  body.theme-age11 svg#lines path.conn {
    stroke-width: 4px;
    stroke: #ff79c6;
  }
  body.theme-age11 svg#lines path.conn-glow {
    stroke-width: 4.5px;
    stroke: #00f0ff;
    stroke-dasharray: 10 10;
    animation: flow 0.8s linear infinite;
  }
  body.theme-age11 .pin {
    width: 16px; height: 16px; border: 3px solid #00f0ff; background: #ff79c6;
  }
  body.theme-age11 .tick-btn {
    border-radius: 50%; width: 24px; height: 24px; font-size: 16px; border: 2px solid #00f0ff; background: #ff79c6; color: #fff;
  }

  /* --- AGE 12: PIXEL ARCADE & COMIC (Year 8) --- */
  body.theme-age12 {
    --bg: #0f172a;
    --bg-grid-dot: #facc15;
    --panel: #1e293b;
    --panel-raised: #334155;
    --line: #facc15;
    --text: #f8fafc;
    --teal: #06b6d4;
    --amber: #f59e0b;
  }
  body.theme-age12 .canvas-wrap {
    background-image: linear-gradient(rgba(250,204,21,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(250,204,21,0.1) 1px, transparent 1px);
    background-size: 24px 24px;
  }
  body.theme-age12 .node {
    border-radius: 8px;
    border: 3px solid #facc15;
    background: #1e1b4b;
    box-shadow: 5px 5px 0px #06b6d4;
  }
  body.theme-age12 .node:hover {
    transform: translate(-2px, -2px);
    box-shadow: 7px 7px 0px #f43f5e;
    border-color: #f43f5e;
  }
  body.theme-age12 .node .label { font-size: 14px; font-weight: 800; color: #fde047; text-shadow: 1px 1px 0 #000; }
  body.theme-age12 svg#lines path.conn {
    stroke-width: 4px;
    stroke: #facc15;
  }
  body.theme-age12 svg#lines path.conn-glow {
    stroke-width: 4px;
    stroke: #f43f5e;
    stroke-dasharray: 8 6;
    animation: flow 0.9s linear infinite;
  }

  /* --- AGE 13: ADVENTURE QUEST & MAP (Year 9) --- */
  body.theme-age13 {
    --bg: #1c1917;
    --bg-grid-dot: #b45309;
    --panel: #292524;
    --panel-raised: #44403c;
    --line: #d97706;
    --text: #fef3c7;
    --teal: #10b981;
    --amber: #f59e0b;
  }
  body.theme-age13 .canvas-wrap {
    background-image: radial-gradient(circle, rgba(217,119,6,0.25) 1.5px, transparent 1.5px);
    background-size: 26px 26px;
  }
  body.theme-age13 .node {
    border-radius: 12px;
    border: 2.5px solid #f59e0b;
    background: linear-gradient(135deg, #2d2319, #1a140e);
    box-shadow: 0 6px 16px rgba(0,0,0,0.6), inset 0 0 10px rgba(245, 158, 11, 0.2);
  }
  body.theme-age13 .node:hover {
    border-color: #10b981;
    box-shadow: 0 8px 24px rgba(16, 185, 129, 0.35);
  }
  body.theme-age13 .node .label { font-size: 14px; font-weight: 700; color: #fef08a; }
  body.theme-age13 svg#lines path.conn {
    stroke-width: 3.5px;
    stroke: #f59e0b;
    stroke-dasharray: 6 5;
  }
  body.theme-age13 svg#lines path.conn-glow {
    stroke-width: 3.5px;
    stroke: #10b981;
    stroke-dasharray: 6 6;
    animation: flow 1.2s linear infinite;
  }

  /* --- AGE 14: COSMIC SPACE EXPLORER (Year 10) --- */
  body.theme-age14 {
    --bg: #090d16;
    --bg-grid-dot: #38bdf8;
    --panel: #0f172a;
    --panel-raised: #1e293b;
    --line: #38bdf8;
    --text: #e0f2fe;
    --teal: #38bdf8;
    --amber: #a855f7;
  }
  body.theme-age14 .canvas-wrap {
    background-image: radial-gradient(circle, rgba(56, 189, 248, 0.3) 1px, transparent 1px);
    background-size: 24px 24px;
  }
  body.theme-age14 .node {
    border-radius: 16px;
    border: 2px solid #38bdf8;
    background: rgba(15, 23, 42, 0.9);
    box-shadow: 0 0 15px rgba(56, 189, 248, 0.35);
    backdrop-filter: blur(8px);
  }
  body.theme-age14 .node:hover {
    border-color: #c084fc;
    box-shadow: 0 0 22px rgba(192, 132, 252, 0.55);
  }
  body.theme-age14 .node .label { font-size: 14px; font-weight: 600; color: #7dd3fc; }
  body.theme-age14 svg#lines path.conn {
    stroke-width: 3px;
    stroke: #38bdf8;
    filter: drop-shadow(0 0 4px #06b6d4);
  }
  body.theme-age14 svg#lines path.conn-glow {
    stroke-width: 3px;
    stroke: #c084fc;
    stroke-dasharray: 6 8;
    animation: flow 1s linear infinite;
  }

  /* --- AGE 15: CYBER MATRIX & NEON (Year 11) --- */
  body.theme-age15 {
    --bg: #030712;
    --bg-grid-dot: #10b981;
    --panel: #111827;
    --panel-raised: #1f2937;
    --line: #10b981;
    --text: #ecfdf5;
    --teal: #10b981;
    --amber: #06b6d4;
  }
  body.theme-age15 .node {
    border-radius: 6px;
    border: 2px solid #10b981;
    background: #064e3b;
    box-shadow: 0 0 10px rgba(16, 185, 129, 0.3);
  }
  body.theme-age15 .node:hover {
    border-color: #22d3ee;
    box-shadow: 0 0 18px rgba(34, 211, 238, 0.5);
  }
  body.theme-age15 .node .label { font-size: 13.5px; font-weight: 700; color: #a7f3d0; font-family: monospace; }
  body.theme-age15 svg#lines path.conn {
    stroke-width: 3px;
    stroke: #10b981;
  }
  body.theme-age15 svg#lines path.conn-glow {
    stroke-width: 3px;
    stroke: #22d3ee;
    stroke-dasharray: 5 6;
    animation: flow 0.7s linear infinite;
  }

  /* --- AGE 16: MODERN TECH STUDIO (Year 12) --- */
  body.theme-age16 {
    --bg: #0f172a;
    --bg-grid-dot: #334155;
    --panel: #1e293b;
    --panel-raised: #334155;
    --line: #475569;
    --text: #f8fafc;
    --teal: #2dd4bf;
    --amber: #f59e0b;
  }
  body.theme-age16 .node {
    border-radius: 12px;
    border: 1.5px solid #38bdf8;
    background: rgba(30, 41, 59, 0.85);
    box-shadow: 0 4px 16px rgba(0,0,0,0.3);
  }
  body.theme-age16 .node:hover {
    border-color: #2dd4bf;
    box-shadow: 0 6px 20px rgba(45, 212, 191, 0.3);
  }
  body.theme-age16 svg#lines path.conn {
    stroke-width: 2.5px;
    stroke: #38bdf8;
  }
  body.theme-age16 svg#lines path.conn-glow {
    stroke-width: 2.5px;
    stroke: #2dd4bf;
    stroke-dasharray: 6 7;
    animation: flow 1.1s linear infinite;
  }

  /* --- AGE 17: PRO DARK OBSIDIAN (Year 13) --- */
  body.theme-age17 {
    --bg: #09090b;
    --bg-grid-dot: #27272a;
    --panel: #18181b;
    --panel-raised: #27272a;
    --line: #3f3f46;
    --text: #f4f4f5;
    --teal: #a1a1aa;
    --amber: #f59e0b;
  }
  body.theme-age17 .node {
    border-radius: 8px;
    border: 1px solid #3f3f46;
    background: #18181b;
    box-shadow: 0 2px 8px rgba(0,0,0,0.5);
  }
  body.theme-age17 .node:hover {
    border-color: #a1a1aa;
  }
  body.theme-age17 svg#lines path.conn {
    stroke-width: 2px;
    stroke: #71717a;
  }
  body.theme-age17 svg#lines path.conn-glow {
    stroke-width: 2px;
    stroke: #f59e0b;
    stroke-dasharray: 5 5;
    animation: flow 1.2s linear infinite;
  }
  /* --- AGE 18: SCHOLAR NAVY & GOLD (Year 13 / Post-18) --- */
  body.theme-age18 {
    --bg: #0a0e1a;
    --bg-grid-dot: #1e2a4a;
    --panel: #0f1626;
    --panel-raised: #182238;
    --line: #c9a44c;
    --text: #f5f1e6;
    --teal: #c9a44c;
    --amber: #e8c974;
  }
  body.theme-age18 .canvas-wrap {
    background-image: linear-gradient(rgba(201,164,76,0.08) 1px, transparent 1px), linear-gradient(90deg, rgba(201,164,76,0.08) 1px, transparent 1px);
    background-size: 32px 32px;
  }
  body.theme-age18 .node {
    border-radius: 4px;
    border: 1px solid #c9a44c;
    background: linear-gradient(160deg, #121a2e, #0a0e1a);
    box-shadow: 0 4px 14px rgba(0,0,0,0.55), inset 0 1px 0 rgba(201,164,76,0.15);
    font-family: 'Georgia', 'Times New Roman', serif;
  }
  body.theme-age18 .node:hover {
    border-color: #e8c974;
    box-shadow: 0 6px 20px rgba(201, 164, 76, 0.3);
  }
  body.theme-age18 .node .label { font-size: 13.5px; font-weight: 700; color: #f5f1e6; letter-spacing: 0.2px; }
  body.theme-age18 .node .type-tag { font-size: 10px; font-weight: 600; color: #c9a44c; letter-spacing: 0.5px; text-transform: uppercase; }
  body.theme-age18 svg#lines path.conn {
    stroke-width: 1.5px;
    stroke: #6b7280;
  }
  body.theme-age18 svg#lines path.conn-glow {
    stroke-width: 1.5px;
    stroke: #c9a44c;
    stroke-dasharray: 4 5;
    animation: flow 1.4s linear infinite;
  }


`;
