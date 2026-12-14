// Pupil's mini whiteboard: join with the code, draw; every stroke goes to the teacher's screen.
const socket = io();
const $ = (id) => document.getElementById(id);
const canvas = $('canvas');
let joined = null; // { code, key }
let strokes = [];
let locked = false;
let pen = { t: 'pen', c: '#111827' };
let current = null;
let timerEndsAt = null;

function show(id) {
  for (const s of document.querySelectorAll('main > section')) s.classList.toggle('hidden', s.id !== id);
  if (id === 'draw') redraw();
}
function message(title, text) {
  joined = null;
  $('messageTitle').textContent = title;
  $('messageText').textContent = text;
  show('message');
}
function redraw() {
  Board.fit(canvas);
  Board.draw(canvas, strokes);
}
function applyState(st) {
  $('prompt').textContent = st.prompt || '';
  Board.setBackground($('board'), st.background);
  locked = !!st.locked;
  $('pensDown').classList.toggle('hidden', !locked);
  timerEndsAt = st.timerEndsAt;
}

const fromUrl = new URLSearchParams(location.search).get('code');
if (fromUrl) $('code').value = fromUrl.toUpperCase().slice(0, 4);

function join() {
  const code = $('code').value.trim().toUpperCase();
  const key = sessionStorage.getItem(`wb-key-${code}`) || undefined;
  socket.emit('pupil:join', { code, name: $('name').value, key }, (r) => {
    if (r.error) {
      if (r.needName) {
        const first = $('name').classList.contains('hidden');
        $('name').classList.remove('hidden');
        $('name').focus();
        $('joinError').textContent = first ? 'Now type your name.' : r.error;
      } else $('joinError').textContent = r.error;
      return;
    }
    joined = { code, key: r.key };
    sessionStorage.setItem(`wb-key-${code}`, r.key);
    $('me').textContent = r.name;
    strokes = r.strokes || [];
    applyState(r);
    show('draw');
  });
}
$('joinForm').addEventListener('submit', (e) => {
  e.preventDefault();
  $('joinError').textContent = '';
  join();
});
socket.on('connect', () => joined && join());

// ---- Pens ----
const select = (btn) => {
  for (const b of document.querySelectorAll('.tools .swatch, #highlighter, #eraser')) b.classList.toggle('on', b === btn);
};
for (const sw of document.querySelectorAll('.swatch')) {
  sw.onclick = () => {
    pen = { t: pen.t === 'hl' ? 'hl' : 'pen', c: sw.dataset.colour };
    select(sw);
  };
}
$('highlighter').onclick = () => {
  pen = { t: 'hl', c: pen.c === '#111827' ? '#facc15' : pen.c };
  select($('highlighter'));
};
$('eraser').onclick = () => {
  pen = { t: 'er', c: '#000000' };
  select($('eraser'));
};
$('undo').onclick = () => {
  if (locked) return;
  strokes.pop();
  redraw();
  socket.emit('pupil:undo');
};
$('clear').onclick = () => {
  if (locked) return;
  strokes = [];
  redraw();
  socket.emit('pupil:clear');
};

// ---- Drawing ----
function point(e) {
  const r = canvas.getBoundingClientRect();
  return [Math.round(((e.clientX - r.left) / r.width) * 10000), Math.round(((e.clientY - r.top) / r.height) * 10000)];
}
canvas.addEventListener('pointerdown', (e) => {
  if (locked || !joined) return;
  canvas.setPointerCapture(e.pointerId);
  current = { t: pen.t, c: pen.c, w: Number($('size').value), p: point(e) };
  Board.stroke(canvas.getContext('2d'), current);
});
canvas.addEventListener('pointermove', (e) => {
  if (!current) return;
  const [x, y] = point(e);
  const n = current.p.length;
  if (Math.abs(x - current.p[n - 2]) + Math.abs(y - current.p[n - 1]) < 25 || n >= 3000) return;
  current.p.push(x, y);
  const ctx = canvas.getContext('2d');
  Board.stroke(ctx, { ...current, p: current.p.slice(-4) });
});
const finish = () => {
  if (!current) return;
  strokes.push(current);
  socket.emit('pupil:stroke', current);
  current = null;
  redraw();
};
canvas.addEventListener('pointerup', finish);
canvas.addEventListener('pointercancel', finish);
addEventListener('resize', () => joined && redraw());

setInterval(() => {
  $('timer').textContent = timerEndsAt ? Math.max(0, Math.ceil((timerEndsAt - Date.now()) / 1000)) : '';
}, 250);

// ---- From the teacher ----
socket.on('state', applyState);
socket.on('wiped', () => {
  strokes = [];
  redraw();
});
socket.on('renamed', ({ name }) => ($('me').textContent = name));
socket.on('kicked', () => message('You’ve been removed', 'Your teacher removed you from this session.'));
socket.on('ended', () => message('The session has ended', 'Thanks for taking part.'));

// The "Teacher?" link is only for teachers signed in to ByteShaw.
if (!window.BYTESHAW_TEACHER) document.querySelectorAll('a[href="host.html"]').forEach((a) => a.remove());
