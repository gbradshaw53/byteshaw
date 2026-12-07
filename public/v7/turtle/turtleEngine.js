// --- Turtle Studio Engine & Canvas Drawing ---

let draggedType = null;
let draggedElement = null;

document.querySelectorAll('.toolbox .block').forEach(block => {
    block.addEventListener('dragstart', (e) => {
        e.dataTransfer.setData('text/plain', 'turtle-block');
        draggedType = block.getAttribute('data-type');
        draggedElement = null;
    });
});

function getDragAfterElement(container, y) {
    const draggableElements = [...container.querySelectorAll(':scope > .block:not(.dragging)')];
    return draggableElements.reduce((closest, child) => {
        const box = child.getBoundingClientRect();
        const offset = y - box.top - box.height / 2;
        if (offset < 0 && offset > closest.offset) return { offset: offset, element: child };
        return closest;
    }, { offset: Number.NEGATIVE_INFINITY }).element;
}

function setupDropZone(zone) {
    zone.addEventListener('dragover', e => {
        e.preventDefault(); e.stopPropagation(); zone.classList.add('drag-over');
        if (draggedElement) {
            const afterElement = getDragAfterElement(zone, e.clientY);
            if (afterElement == null) zone.appendChild(draggedElement);
            else zone.insertBefore(draggedElement, afterElement);
        }
    });
    zone.addEventListener('dragleave', e => { e.preventDefault(); e.stopPropagation(); zone.classList.remove('drag-over'); });
    
    zone.addEventListener('drop', e => {
        e.preventDefault(); e.stopPropagation(); zone.classList.remove('drag-over');
        document.getElementById('emptyState').style.display = 'none';
        
        if (draggedType) {
            const newBlock = createBlock(draggedType);
            const afterElement = getDragAfterElement(zone, e.clientY);
            if (afterElement == null) zone.appendChild(newBlock);
            else zone.insertBefore(newBlock, afterElement);
            
            newBlock.classList.add('dropped');
            setTimeout(() => newBlock.classList.remove('dropped'), 500);

            updateCode(); draggedType = null;
        }
    });
}
setupDropZone(document.getElementById('mainWorkspace'));

function createBlock(type) {
    const el = document.createElement('div');
    el.className = `block block-${['forward','backward'].includes(type) ? 'move' : ['right','left'].includes(type) ? 'turn' : type==='repeat'?'loop':'pen'}`;
    el.setAttribute('data-type', type);
    el.setAttribute('draggable', 'true');
    
    el.addEventListener('dragstart', (e) => { e.dataTransfer.setData('text/plain', 'turtle-block'); draggedElement = el; draggedType = null; el.classList.add('dragging'); e.stopPropagation(); });
    el.addEventListener('dragend', (e) => { el.classList.remove('dragging'); draggedElement = null; updateCode(); });

    const icons = {
        forward: '⬆️', backward: '⬇️', right: '↻', left: '↺', repeat: '🔁',
        color: '🎨', penup: '✋', pendown: '✏️', begin_fill: '🪣', end_fill: '🖌️'
    };
    const icon = `<span class="block-icon">${icons[type] || ''}</span>`;

    let content = '';
    if(['forward', 'backward'].includes(type)) content = `${icon}<span>${type}(</span><input type="number" value="100" min="10" onchange="updateCode()"><span>)</span>`;
    else if (['right', 'left'].includes(type)) content = `${icon}<span>${type}(</span><input type="number" value="90" min="1" onchange="updateCode()"><span>°)</span>`;
    else if (type === 'color') content = `${icon}<span>color(</span><select onchange="updateCode()"><option value="#3b82f6" style="color:#3b82f6; font-weight:bold;">Blue</option><option value="#10b981" style="color:#10b981; font-weight:bold;">Green</option><option value="#ef4444" style="color:#ef4444; font-weight:bold;">Red</option><option value="#eab308" style="color:#eab308; font-weight:bold;">Yellow</option><option value="#d946ef" style="color:#d946ef; font-weight:bold;">Pink</option><option value="rainbow" class="rainbow-text">🌈 Rainbow!</option></select><span>)</span>`;
    else if (type === 'repeat') content = `${icon}<div class="loop-container"><div class="loop-header"><span>for _ in range(</span><input type="number" value="4" min="2" max="36" onchange="updateCode()"><span>):</span></div><div class="loop-body drop-zone"></div></div>`;
    else if (type === 'penup') content = `${icon}<span>penup()</span>`;
    else if (type === 'pendown') content = `${icon}<span>pendown()</span>`;
    else if (type === 'begin_fill') content = `${icon}<span>begin_fill()</span>`;
    else if (type === 'end_fill') content = `${icon}<span>end_fill()</span>`;

    el.innerHTML = content + `<button class="delete-btn" onclick="deleteBlock(this)">×</button>`;
    if (type === 'repeat') setupDropZone(el.querySelector('.loop-body'));
    return el;
}

window.deleteBlock = function(btn) {
    btn.closest('.block').remove();
    const ws = document.getElementById('mainWorkspace');
    if(ws.children.length === 1 && ws.children[0].id === 'emptyState') document.getElementById('emptyState').style.display = 'block';
    updateCode();
}

window.clearWorkspace = function() {
    document.getElementById('mainWorkspace').innerHTML = `<div class="empty-state" id="emptyState">Drag blocks from the toolbox here.<br>Order matters!</div>`;
    updateCode(); resetCanvas();
}

function updateCode() {
    const ws = document.getElementById('mainWorkspace');
    let codeHTML = `<span class="py-keyword">import</span> turtle\n\nt = turtle.Turtle()\n\n`;
    function parseZone(zone, indent) {
        let text = "";
        Array.from(zone.children).forEach(b => {
            if (b.id === 'emptyState') return;
            const t = b.getAttribute('data-type');
            if (['forward', 'backward', 'right', 'left'].includes(t)) text += `${indent}t.<span class="py-function">${t}</span>(<span class="py-number">${b.querySelector('input').value}</span>)\n`;
            else if (t === 'color') text += `${indent}t.<span class="py-function">color</span>(<span class="py-string">"${b.querySelector('select').value}"</span>)\n`;
            else if (t === 'penup') text += `${indent}t.<span class="py-function">penup</span>()\n`;
            else if (t === 'pendown') text += `${indent}t.<span class="py-function">pendown</span>()\n`;
            else if (t === 'begin_fill') text += `${indent}t.<span class="py-function">begin_fill</span>()\n`;
            else if (t === 'end_fill') text += `${indent}t.<span class="py-function">end_fill</span>()\n`;
            else if (t === 'repeat') {
                text += `${indent}<span class="py-keyword">for</span> i <span class="py-keyword">in</span> <span class="py-function">range</span>(<span class="py-number">${b.querySelector('input').value}</span>):\n`;
                text += parseZone(b.querySelector('.loop-body'), indent + "    ") || `${indent}    <span class="py-keyword">pass</span>\n`;
            }
        });
        return text;
    }
    document.getElementById('codeView').innerHTML = codeHTML + (parseZone(ws, "") || `<span class="py-comment"># Build blocks to generate code!</span>`);
}

const canvas = document.getElementById('turtleCanvas');
const ctx = canvas.getContext('2d');
const fxCanvas = document.getElementById('fxCanvas');
const fxCtx = fxCanvas.getContext('2d');

let lines = [], particles = [], fills = [];
let turtle = { x: 225, y: 175, angle: -90, color: '#3b82f6', isRainbow: false, isMoving: false, penDown: true, isFilling: false, fillColor: null };
let currentChallengeId = 0;
let globalHue = 0;

let bgImageObj = null;
let currentBgVal = 'dark';

function changeBackgroundTheme() {
    const bgSelect = document.getElementById('bgSelect');
    if (!bgSelect) return;
    currentBgVal = bgSelect.value;
    if (currentBgVal.startsWith('/v7/turtle/')) {
        bgImageObj = new Image();
        bgImageObj.src = currentBgVal;
        bgImageObj.onload = () => drawFrame();
    } else {
        bgImageObj = null;
        drawFrame();
    }
}

function updateMascot() {
    const avatar = document.getElementById('avatarSelect').value;
    document.getElementById('tutorMascot').textContent = mascotEmoji[avatar] || '🐢';
    drawFrame();
}

function loadChallenge() {
    currentChallengeId = parseInt(document.getElementById('challengeSelect').value);
    const ch = challenges[currentChallengeId];
    document.getElementById('tutTitle').innerText = ch.title;
    document.getElementById('tutDesc').innerHTML = ch.desc;
    document.getElementById('sandboxVisuals').style.display = ch.sandbox ? 'grid' : 'none';
    document.getElementById('targetShape').innerHTML = ch.shape || '';
    updateMascot();
    resetCanvas();
}

function resetCanvas() {
    lines = []; particles = []; fills = [];
    turtle = { x: canvas.width/2, y: canvas.height/2, angle: -90, color: '#3b82f6', isRainbow: false, isMoving: false, penDown: true, isFilling: false, fillColor: null }; 
    document.getElementById('challengeToast').classList.remove('show'); 
    fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
    drawFrame();
}

function drawGridOverlay() {
    ctx.save();
    ctx.strokeStyle = 'rgba(51, 65, 85, 0.4)';
    ctx.lineWidth = 1;
    const step = 25;
    for (let x = 0; x <= canvas.width; x += step) {
        ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
    }
    for (let y = 0; y <= canvas.height; y += step) {
        ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
    }
    ctx.strokeStyle = 'rgba(99, 102, 241, 0.5)';
    ctx.lineWidth = 1.5;
    ctx.beginPath(); ctx.moveTo(canvas.width / 2, 0); ctx.lineTo(canvas.width / 2, canvas.height); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(0, canvas.height / 2); ctx.lineTo(canvas.width, canvas.height / 2); ctx.stroke();
    ctx.restore();
}

function drawCharacter() {
    const avatar = document.getElementById('avatarSelect').value;
    ctx.save();
    ctx.translate(turtle.x, turtle.y);
    ctx.rotate((turtle.angle * Math.PI) / 180);
    
    if (avatar === 'turtle') {
        let legOffset = turtle.isMoving ? Math.sin(Date.now() / 50) * 3 : 0;
        ctx.fillStyle = '#16a34a'; 
        ctx.beginPath(); ctx.arc(-8, -8 + legOffset, 4, 0, Math.PI*2); ctx.fill();
        ctx.beginPath(); ctx.arc(-8, 8 - legOffset, 4, 0, Math.PI*2); ctx.fill();
        ctx.beginPath(); ctx.arc(6, -8 - legOffset, 4, 0, Math.PI*2); ctx.fill();
        ctx.beginPath(); ctx.arc(6, 8 + legOffset, 4, 0, Math.PI*2); ctx.fill();
        ctx.beginPath(); ctx.arc(12, 0, 5, 0, Math.PI*2); ctx.fill();
        ctx.fillStyle = '#4ade80'; ctx.beginPath(); ctx.arc(0, 0, 10, 0, Math.PI*2); ctx.fill();
        ctx.lineWidth = 2; ctx.strokeStyle = '#15803d'; ctx.stroke();
    } else if (avatar === 'rocket') {
        if (turtle.isMoving) {
            ctx.fillStyle = (Date.now() % 100 < 50) ? '#f97316' : '#ef4444';
            ctx.beginPath(); ctx.moveTo(-10, -4); ctx.lineTo(-10, 4); ctx.lineTo(-20 + Math.random()*-5, 0); ctx.fill();
        }
        ctx.fillStyle = '#ef4444';
        ctx.beginPath(); ctx.moveTo(-6, 6); ctx.lineTo(-10, 12); ctx.lineTo(2, 6); ctx.fill();
        ctx.beginPath(); ctx.moveTo(-6, -6); ctx.lineTo(-10, -12); ctx.lineTo(2, -6); ctx.fill();
        ctx.fillStyle = '#e2e8f0'; ctx.beginPath(); ctx.moveTo(-10, -6); ctx.lineTo(8, -6); ctx.lineTo(16, 0); ctx.lineTo(8, 6); ctx.lineTo(-10, 6); ctx.fill();
        ctx.fillStyle = '#38bdf8'; ctx.beginPath(); ctx.arc(2, 0, 3, 0, Math.PI*2); ctx.fill();
    } else if (avatar === 'bug') {
        let wiggle = turtle.isMoving ? Math.sin(Date.now() / 40) * 0.1 : 0;
        ctx.rotate(wiggle);
        ctx.strokeStyle = '#f8fafc'; ctx.lineWidth = 2;
        ctx.beginPath(); ctx.moveTo(-2, -6); ctx.lineTo(-6, -10); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(2, -6); ctx.lineTo(6, -10); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(-2, 6); ctx.lineTo(-6, 10); ctx.stroke();
        ctx.beginPath(); ctx.moveTo(2, 6); ctx.lineTo(6, 10); ctx.stroke();
        ctx.fillStyle = '#d946ef'; ctx.beginPath(); ctx.ellipse(0, 0, 8, 6, 0, 0, Math.PI*2); ctx.fill();
        ctx.fillStyle = '#fff'; ctx.beginPath(); ctx.arc(4, -3, 2, 0, Math.PI*2); ctx.arc(4, 3, 2, 0, Math.PI*2); ctx.fill();
        ctx.fillStyle = '#000'; ctx.beginPath(); ctx.arc(5, -3, 1, 0, Math.PI*2); ctx.arc(5, 3, 1, 0, Math.PI*2); ctx.fill();
    } else if (avatar === 'magic') {
        let glow = turtle.isMoving ? 15 : 0;
        ctx.shadowBlur = glow; ctx.shadowColor = '#facc15';
        ctx.strokeStyle = '#475569'; ctx.lineWidth = 3; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(-10, 0); ctx.lineTo(6, 0); ctx.stroke();
        ctx.fillStyle = '#facc15';
        ctx.beginPath();
        for(let i = 0; i < 5; i++) {
            ctx.lineTo(10 + Math.cos((18+i*72)*Math.PI/180)*6, Math.sin((18+i*72)*Math.PI/180)*6);
            ctx.lineTo(10 + Math.cos((54+i*72)*Math.PI/180)*2.5, Math.sin((54+i*72)*Math.PI/180)*2.5);
        }
        ctx.closePath(); ctx.fill();
        ctx.shadowBlur = 0;
    } else if (avatar === 'python') {
        let tongueWave = turtle.isMoving ? Math.sin(Date.now() / 40) * 3 : 0;
        ctx.fillStyle = '#38bdf8';
        ctx.beginPath(); ctx.arc(-4, 0, 10, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#facc15';
        ctx.beginPath(); ctx.arc(6, 0, 9, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#fff';
        ctx.beginPath(); ctx.arc(8, -3, 2.5, 0, Math.PI * 2); ctx.arc(8, 3, 2.5, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#000';
        ctx.beginPath(); ctx.arc(9, -3, 1, 0, Math.PI * 2); ctx.arc(9, 3, 1, 0, Math.PI * 2); ctx.fill();
        ctx.strokeStyle = '#ef4444'; ctx.lineWidth = 1.5;
        ctx.beginPath(); ctx.moveTo(14, 0); ctx.lineTo(18, tongueWave); ctx.stroke();
    } else if (avatar === 'robot') {
        ctx.fillStyle = '#475569'; ctx.fillRect(-10, -8, 16, 16);
        ctx.fillStyle = '#38bdf8'; ctx.fillRect(4, -6, 6, 12);
        ctx.fillStyle = turtle.isMoving ? '#22d3ee' : '#0284c7'; ctx.fillRect(6, -4, 3, 8);
    }
    ctx.restore();
}

function drawFrame() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (bgImageObj && bgImageObj.complete) {
        ctx.drawImage(bgImageObj, 0, 0, canvas.width, canvas.height);
        ctx.fillStyle = 'rgba(15, 23, 42, 0.35)';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
    } else if (currentBgVal === 'grid') {
        drawGridOverlay();
    }

    ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.lineWidth = 4;

    fills.forEach(f => {
        if (f.points.length < 3) return;
        ctx.beginPath();
        ctx.moveTo(f.points[0].x, f.points[0].y);
        for (let i = 1; i < f.points.length; i++) ctx.lineTo(f.points[i].x, f.points[i].y);
        ctx.closePath();
        ctx.fillStyle = f.color;
        ctx.fill();
    });
    
    lines.forEach(l => { 
        ctx.strokeStyle = l.color; 
        ctx.beginPath(); ctx.moveTo(l.x1, l.y1); ctx.lineTo(l.x2, l.y2); ctx.stroke(); 
    });
    
    drawCharacter();
}

function animateLoop() {
    if (turtle.isMoving) drawFrame();
    if (particles.length > 0) {
        fxCtx.clearRect(0, 0, fxCanvas.width, fxCanvas.height);
        for (let i = particles.length - 1; i >= 0; i--) {
            let p = particles[i];
            p.x += p.vx; p.y += p.vy; p.vy += 0.2;
            fxCtx.fillStyle = p.c;
            fxCtx.beginPath();
            fxCtx.arc(p.x, p.y, p.size, 0, Math.PI*2);
            fxCtx.fill();
            if (p.y > fxCanvas.height) particles.splice(i, 1);
        }
    }
    requestAnimationFrame(animateLoop);
}
animateLoop();

function spawnConfetti() {
    const colors = ['#3b82f6', '#10b981', '#ef4444', '#eab308', '#d946ef'];
    for (let i = 0; i < 60; i++) {
        particles.push({
            x: fxCanvas.width / 2, y: fxCanvas.height / 2,
            vx: (Math.random() - 0.5) * 15,
            vy: (Math.random() - 1) * 15,
            size: Math.random() * 4 + 2,
            c: colors[Math.floor(Math.random() * colors.length)]
        });
    }
}

window.runCode = async function() {
    resetCanvas();
    const cmds = [];
    
    function extract(zone) {
        Array.from(zone.children).forEach(b => {
            if(b.id === 'emptyState') return;
            const t = b.getAttribute('data-type');
            if(['forward', 'backward', 'right', 'left'].includes(t)) cmds.push({ t, v: parseFloat(b.querySelector('input').value) });
            else if (t === 'color') cmds.push({ t, v: b.querySelector('select').value });
            else if (['penup', 'pendown', 'begin_fill', 'end_fill'].includes(t)) cmds.push({ t });
            else if (t === 'repeat') {
                const count = parseInt(b.querySelector('input').value);
                for(let i=0; i<count; i++) extract(b.querySelector('.loop-body'));
            }
        });
    }
    extract(document.getElementById('mainWorkspace'));

    function analyzeWorkspace(zone, depth) {
        let s = { loops: 0, maxDepth: depth, penups: 0, pendowns: 0, fills: 0, colors: 0 };
        Array.from(zone.children).forEach(b => {
            if (b.id === 'emptyState') return;
            const t = b.getAttribute('data-type');
            if (t === 'repeat') {
                s.loops++;
                const inner = analyzeWorkspace(b.querySelector('.loop-body'), depth + 1);
                s.loops += inner.loops;
                s.maxDepth = Math.max(s.maxDepth, inner.maxDepth);
                s.penups += inner.penups; s.pendowns += inner.pendowns;
                s.fills += inner.fills; s.colors += inner.colors;
            }
            else if (t === 'penup') s.penups++;
            else if (t === 'pendown') s.pendowns++;
            else if (t === 'end_fill') s.fills++;
            else if (t === 'color') s.colors++;
        });
        return s;
    }
    const struct = analyzeWorkspace(document.getElementById('mainWorkspace'), 0);

    let fillPoints = [];
    
    for(let c of cmds) {
        await new Promise(r => {
            if(c.t === 'color') { 
                if(c.v === 'rainbow') turtle.isRainbow = true;
                else { turtle.isRainbow = false; turtle.color = c.v; }
                r(); return; 
            }
            if(c.t === 'penup') { turtle.penDown = false; r(); return; }
            if(c.t === 'pendown') { turtle.penDown = true; r(); return; }
            if(c.t === 'begin_fill') {
                turtle.isFilling = true;
                turtle.fillColor = turtle.color;
                fillPoints = [{ x: turtle.x, y: turtle.y }];
                r(); return;
            }
            if(c.t === 'end_fill') {
                if (turtle.isFilling && fillPoints.length > 2) fills.push({ points: fillPoints.slice(), color: turtle.fillColor });
                turtle.isFilling = false; fillPoints = [];
                drawFrame();
                r(); return;
            }
            
            turtle.isMoving = true;
            let step = 0;
            const iv = setInterval(() => {
                step++;
                if (turtle.isRainbow) {
                    globalHue = (globalHue + 2) % 360;
                    turtle.color = `hsl(${globalHue}, 100%, 50%)`;
                }

                if(['forward', 'backward'].includes(c.t)) {
                    const d = (c.v / 15) * (c.t === 'backward' ? -1 : 1);
                    const rad = (turtle.angle * Math.PI) / 180;
                    const nx = turtle.x + d * Math.cos(rad), ny = turtle.y + d * Math.sin(rad);
                    if (turtle.penDown) lines.push({ x1: turtle.x, y1: turtle.y, x2: nx, y2: ny, color: turtle.color });
                    turtle.x = nx; turtle.y = ny;
                } else { 
                    turtle.angle += (c.v / 15) * (c.t === 'left' ? -1 : 1); 
                }
                
                drawFrame();

                if(step >= 15) { 
                    turtle.isMoving = false;
                    if (turtle.isFilling && ['forward', 'backward'].includes(c.t)) fillPoints.push({ x: turtle.x, y: turtle.y });
                    drawFrame();
                    clearInterval(iv); 
                    r(); 
                }
            }, 15);
        });
        
    }

    const ch = challenges[currentChallengeId];
    if (!ch.sandbox && challengeMet(ch, cmds, struct)) {
        document.getElementById('challengeToast').classList.add('show');
        spawnConfetti();
        markChallengeComplete(currentChallengeId);
    }
}

// ByteShaw: checks the drawing itself, not just which blocks were used.
// Each pen-down stroke is a shape: its sides (a straight run of forwards counts as one side), its turns, and
// whether it ends where it started.
function analyseDrawing(cmds) {
    let x = 0, y = 0, a = 0, pen = true, filling = false, fillPts = 0, fillsDone = 0, moves = 0;
    const shapes = [];
    let cur = null, lastWasMove = false;
    const startShape = () => { cur = { sx: x, sy: y, ex: x, ey: y, sides: [], turns: [] }; shapes.push(cur); lastWasMove = false; };
    startShape();
    for (const c of cmds) {
        if (c.t === 'penup') { pen = false; continue; }
        if (c.t === 'pendown') { if (!pen) { pen = true; startShape(); } continue; }
        if (c.t === 'begin_fill') { filling = true; fillPts = 1; continue; }
        if (c.t === 'end_fill') { if (filling && fillPts > 2) fillsDone++; filling = false; continue; }
        if (c.t === 'forward' || c.t === 'backward') {
            const d = (c.v || 0) * (c.t === 'backward' ? -1 : 1);
            x += d * Math.cos(a * Math.PI / 180); y += d * Math.sin(a * Math.PI / 180);
            if (filling && d) fillPts++;
            if (pen && d) {
                moves++;
                if (lastWasMove) cur.sides[cur.sides.length - 1] += d; else cur.sides.push(d);
                lastWasMove = true; cur.ex = x; cur.ey = y;
            }
        } else if (c.t === 'right' || c.t === 'left') {
            const t = (c.v || 0) * (c.t === 'left' ? -1 : 1);
            a += t;
            if (pen && t % 360 !== 0) { cur.turns.push(t); lastWasMove = false; }
        }
    }
    shapes.forEach(sh => { sh.closed = sh.sides.length >= 3 && Math.hypot(sh.ex - sh.sx, sh.ey - sh.sy) < 1; });
    return { shapes: shapes.filter(sh => sh.sides.length), endAtStart: Math.hypot(x, y) < 1, fillsDone, moves };
}

function isPolygon(sh, sides, angle, ch) {
    if (!sh.closed || sh.sides.length !== sides) return false;
    // turns between sides: all the target angle, the same way round (the last turn back to the start is optional)
    const between = sh.turns.slice(0, sides - 1);
    if (between.length < sides - 1) return false;
    if (sh.turns.length > sides || !between.every(t => Math.abs(t) === angle && Math.sign(t) === Math.sign(between[0]))) return false;
    const len = sh.sides.map(Math.abs);
    if (ch.rectangle) return len[0] === len[2] && len[1] === len[3] && len[0] !== len[1];
    return len.every(l => Math.abs(l - len[0]) < 0.5);
}

function challengeMet(ch, cmds, struct) {
    const d = analyseDrawing(cmds);
    let ok = true;
    if (ch.targetSides) {
        const count = ch.shapes || 1;
        const per = ch.targetSides / count;
        const good = d.shapes.filter(sh => isPolygon(sh, per, ch.targetAngle, ch));
        ok = ok && good.length === count && d.shapes.length === count;
    }
    if (ch.minStrokes) ok = ok && d.shapes.length >= ch.minStrokes;
    if (ch.minMoves) ok = ok && d.moves >= ch.minMoves;
    if (ch.endAtStart) ok = ok && d.endAtStart;
    if (ch.requireLoop) ok = ok && struct.loops >= 1;
    if (ch.requireNestedLoop) ok = ok && struct.maxDepth >= 2;
    if (ch.requirePenup) ok = ok && struct.penups >= 1;
    if (ch.requirePendown) ok = ok && struct.pendowns >= 1;
    if (ch.requireFill) ok = ok && struct.fills >= 1 && d.fillsDone >= 1;
    if (ch.requireColor) ok = ok && struct.colors >= 1;
    return ok;
}

document.getElementById('avatarSelect').addEventListener('change', () => { drawFrame(); updateMascot(); });
