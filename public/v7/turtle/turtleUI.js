// --- Turtle Studio Copying, Screenshots & Progress UI ---

function openCopyModal(text) {
    const overlay = document.getElementById('copyModalOverlay');
    const ta = document.getElementById('copyModalText');
    ta.value = text;
    overlay.classList.add('show');
    ta.focus();
    ta.select();
}
function closeCopyModal() {
    document.getElementById('copyModalOverlay').classList.remove('show');
}

async function copyCodeText() {
    const label = document.getElementById('copyTextBtnLabel');
    const originalLabel = label.textContent;
    const setLabel = (text, ms) => {
        label.textContent = text;
        if (ms) setTimeout(() => { label.textContent = originalLabel; }, ms);
    };

    const codeText = document.getElementById('codeView').innerText;

    try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(codeText);
            setLabel('✅', 1500);
            return;
        }
        throw new Error('Async clipboard unavailable');
    } catch (err) {
        try {
            const ta = document.createElement('textarea');
            ta.value = codeText;
            ta.style.position = 'fixed';
            ta.style.left = '-9999px';
            document.body.appendChild(ta);
            ta.focus();
            ta.select();
            const ok = document.execCommand('copy');
            document.body.removeChild(ta);
            if (ok) { setLabel('✅', 1500); return; }
            throw new Error('execCommand copy failed');
        } catch (err2) {
            openCopyModal(codeText);
            setLabel('📋', 1500);
        }
    }
}

const syntaxColors = {
    'py-keyword': '#c678dd',
    'py-function': '#61afef',
    'py-number': '#d19a66',
    'py-string': '#98c379',
    'py-comment': '#64748b'
};

function getCodeLines() {
    const lines = [[]];
    function walk(node, color) {
        node.childNodes.forEach(child => {
            if (child.nodeType === Node.TEXT_NODE) {
                const parts = child.textContent.split('\n');
                parts.forEach((part, idx) => {
                    if (part.length) lines[lines.length - 1].push({ text: part, color: color || '#e2e8f0' });
                    if (idx < parts.length - 1) lines.push([]);
                });
            } else if (child.nodeType === Node.ELEMENT_NODE) {
                let col = color;
                for (const cls in syntaxColors) {
                    if (child.classList.contains(cls)) { col = syntaxColors[cls]; break; }
                }
                walk(child, col);
            }
        });
    }
    walk(document.getElementById('codeView'), '#e2e8f0');
    return lines;
}

async function buildCodeCanvas() {
    if (document.fonts && document.fonts.ready) { try { await document.fonts.ready; } catch (e) {} }

    const lines = getCodeLines();
    const scale = 2;
    const fontSize = 15, lineHeight = fontSize * 1.6;
    const padX = 22, padY = 18, headerH = 38;
    const font = `600 ${fontSize}px 'Fira Code', monospace`;

    const measure = document.createElement('canvas').getContext('2d');
    measure.font = font;
    let maxWidth = 260;
    lines.forEach(segs => {
        const w = segs.reduce((sum, s) => sum + measure.measureText(s.text).width, 0);
        if (w > maxWidth) maxWidth = w;
    });

    const width = Math.ceil(maxWidth) + padX * 2;
    const height = headerH + lines.length * lineHeight + padY * 2;

    const canvas = document.createElement('canvas');
    canvas.width = width * scale;
    canvas.height = height * scale;
    const ctx = canvas.getContext('2d');
    ctx.scale(scale, scale);

    ctx.fillStyle = '#1e293b';
    ctx.fillRect(0, 0, width, height);
    ctx.strokeStyle = '#334155';
    ctx.lineWidth = 1;
    ctx.strokeRect(0.5, 0.5, width - 1, height - 1);

    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(0, 0, width, headerH);
    ctx.strokeStyle = '#334155';
    ctx.beginPath(); ctx.moveTo(0, headerH); ctx.lineTo(width, headerH); ctx.stroke();
    ctx.fillStyle = '#cbd5e1';
    ctx.font = `700 12px Inter, sans-serif`;
    ctx.textBaseline = 'middle';
    ctx.fillText('LIVE PYTHON CODE', padX, headerH / 2 + 1);

    ctx.font = font;
    ctx.textBaseline = 'alphabetic';
    let y = headerH + padY + fontSize;
    lines.forEach(segs => {
        let x = padX;
        segs.forEach(s => {
            ctx.fillStyle = s.color;
            ctx.fillText(s.text, x, y);
            x += ctx.measureText(s.text).width;
        });
        y += lineHeight;
    });

    return canvas;
}

async function copyCodeScreenshot() {
    const btn = document.getElementById('copyScreenshotBtn');
    const label = document.getElementById('screenshotBtnLabel');
    const originalLabel = label.textContent;
    const setLabel = (text, ms) => {
        label.textContent = text;
        if (ms) setTimeout(() => { label.textContent = originalLabel; }, ms);
    };

    try {
        btn.disabled = true;
        setLabel('⏳');
        const canvas = await buildCodeCanvas();

        canvas.toBlob(async (blob) => {
            if (!blob) { setLabel('⚠️', 1500); btn.disabled = false; return; }
            try {
                if (navigator.clipboard && window.ClipboardItem) {
                    await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
                    setLabel('✅', 1500);
                } else {
                    throw new Error('Clipboard image write not supported');
                }
            } catch (err) {
                const link = document.createElement('a');
                link.download = 'turtle-code-screenshot.png';
                link.href = canvas.toDataURL('image/png');
                link.click();
                setLabel('⬇️', 1500);
            } finally {
                btn.disabled = false;
            }
        }, 'image/png');
    } catch (err) {
        console.error('Screenshot failed:', err);
        setLabel('⚠️', 1500);
        btn.disabled = false;
    }
}

// v2: challenges marked done by the old, looser check are cleared.
const PROGRESS_KEY = 'proTurtleStudioProgress-v2';
const MEDALS = [
    { count: 3, key: 'bronze', icon: '🥉', title: 'Bronze Medal!' },
    { count: 6, key: 'silver', icon: '🥈', title: 'Silver Medal!' },
    { count: 10, key: 'gold', icon: '🥇', title: 'Gold Medal — Turtle Master!' }
];
let progress = { completed: [], medals: [] };
let storageAvailable = true;

function loadProgress() {
    try {
        const raw = localStorage.getItem(PROGRESS_KEY);
        if (raw) {
            const parsed = JSON.parse(raw);
            if (Array.isArray(parsed.completed)) progress.completed = parsed.completed;
            if (Array.isArray(parsed.medals)) progress.medals = parsed.medals;
        }
    } catch (err) {
        storageAvailable = false;
    }
}

function saveProgress() {
    if (!storageAvailable) return;
    try {
        localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
    } catch (err) {
        storageAvailable = false;
    }
}

function totalChallengeCount() {
    return challenges.filter(c => !c.sandbox).length;
}

function updateProgressUI() {
    const total = totalChallengeCount();
    const done = progress.completed.length;
    const pct = total ? Math.round((done / total) * 100) : 0;
    document.getElementById('progressFill').style.width = pct + '%';
    document.getElementById('progressLabel').textContent = `🏅 ${done} / ${total} Challenges Complete`;
}

function markChallengeComplete(id) {
    if (!progress.completed.includes(id)) {
        progress.completed.push(id);
        saveProgress();
        updateProgressUI();
        checkMedals();
        window.parent.postMessage({ type: 'TURTLE_CHALLENGE_COMPLETE', challengeId: id }, '*');
    }
}

function checkMedals() {
    const done = progress.completed.length;
    for (const m of MEDALS) {
        if (done >= m.count && !progress.medals.includes(m.key)) {
            progress.medals.push(m.key);
            saveProgress();
            showMedalModal(m);
            break;
        }
    }
}

function showMedalModal(medal) {
    document.getElementById('medalIcon').textContent = medal.icon;
    document.getElementById('medalTitle').textContent = medal.title;
    document.getElementById('medalSubtitle').textContent =
        medal.key === 'gold'
            ? `Incredible — you've completed all ${totalChallengeCount()} challenges!`
            : `You've completed ${medal.count} challenges. Keep going!`;
    document.getElementById('medalModalOverlay').classList.add('show');
    spawnConfetti();
}

function closeMedalModal() {
    document.getElementById('medalModalOverlay').classList.remove('show');
}

function resetProgress() {
    // ByteShaw: ask in the site's own dialog (from the page this frame is on) when there is one.
    var message = 'Reset all saved challenge progress? This cannot be undone.';
    var site = null;
    try { site = window.parent && window.parent !== window ? window.parent.byteshawDialogs : null; } catch (e) { site = null; }
    var asked = site ? site.appConfirm(message, { title: 'Reset progress', confirmLabel: 'Reset' }) : Promise.resolve(confirm(message));
    asked.then(function (ok) {
        if (!ok) return;
        progress = { completed: [], medals: [] };
        saveProgress();
        updateProgressUI();
    });
}

loadProgress();
updateProgressUI();
loadChallenge(); updateCode();
