// Teacher's screen: start a session, watch every board live, show one on the big screen.
const socket = io();
const $ = (id) => document.getElementById(id);
let session = JSON.parse(sessionStorage.getItem('wb-host') || 'null'); // { code, hostKey }
let boards = []; // [{ key, name, strokes, connected }]
let state = { locked: false, background: 'plain', timerEndsAt: null, prompt: '' };
let hideNames = false;
let spot = null; // key of the board on the big screen
const tiles = new Map(); // key → { el, canvas, board, name }

const send = (event, extra = {}) => session && socket.emit(event, { code: session.code, hostKey: session.hostKey, ...extra });
const nameOf = (b, i) => (hideNames ? `Board ${i + 1}` : b.name);

function enterRoom() {
  $('code').textContent = session.code;
  const url = new URL('./', location.href);
  $('joinUrl').textContent = url.host + url.pathname;
  $('setup').classList.add('hidden');
  $('room').classList.remove('hidden');
}

// Only a teacher signed in to ByteShaw can run a session (the server checks; this just explains it).
if (!window.BYTESHAW_TEACHER) {
  $('create').disabled = true;
  $('setupError').textContent = 'Only a teacher signed in to ByteShaw can start a session. Open this activity from ByteShaw while signed in.';
}

$('create').onclick = () => {
  const nameMode = document.querySelector('input[name=names]:checked').value;
  socket.emit('host:create', { nameMode }, (r) => {
    if (r.error) return ($('setupError').textContent = r.error);
    session = { code: r.code, hostKey: r.hostKey };
    sessionStorage.setItem('wb-host', JSON.stringify(session));
    enterRoom();
  });
};

socket.on('connect', () => {
  if (!session) return;
  socket.emit('host:resume', session, (r) => {
    if (r.error) {
      session = null;
      sessionStorage.removeItem('wb-host');
      $('room').classList.add('hidden');
      $('setup').classList.remove('hidden');
    } else enterRoom();
  });
});

// ---- Controls ----
let promptTimer;
$('prompt').oninput = () => {
  clearTimeout(promptTimer);
  promptTimer = setTimeout(() => send('host:settings', { prompt: $('prompt').value }), 400);
};
$('background').onchange = () => send('host:settings', { background: $('background').value });
for (const b of document.querySelectorAll('[data-timer]')) b.onclick = () => send('host:settings', { timer: Number(b.dataset.timer) });
$('lock').onclick = () => send('host:settings', { locked: !state.locked });
$('wipe').onclick = () => send('host:wipe');
$('renameAll').onclick = () => send('host:renameAll');
$('hideNames').onclick = () => {
  hideNames = !hideNames;
  $('hideNames').classList.toggle('on', hideNames);
  $('hideNames').textContent = hideNames ? 'Show names' : 'Hide names';
  renderGrid();
};
$('end').onclick = () => {
  send('host:end');
  session = null;
  sessionStorage.removeItem('wb-host');
  location.reload();
};

// ---- Boards ----
function tileFor(b) {
  let t = tiles.get(b.key);
  if (t) return t;
  const el = document.createElement('div');
  el.className = 'tile';
  const board = document.createElement('div');
  board.className = 'board';
  const canvas = document.createElement('canvas');
  board.append(canvas);
  board.onclick = () => openSpot(b.key);
  const row = document.createElement('div');
  row.className = 'name';
  const name = document.createElement('span');
  const buttons = document.createElement('span');
  const rename = document.createElement('button');
  rename.className = 'light small';
  rename.textContent = '🎲';
  rename.onclick = () => send('host:rename', { key: b.key });
  const kick = document.createElement('button');
  kick.className = 'light small';
  kick.textContent = '✕';
  kick.onclick = () => send('host:kick', { key: b.key });
  buttons.append(rename, kick);
  row.append(name, buttons);
  el.append(board, row);
  t = { el, canvas, board, name, rename, kick };
  tiles.set(b.key, t);
  return t;
}

function drawTile(b) {
  const t = tiles.get(b.key);
  if (!t) return;
  Board.fit(t.canvas);
  Board.draw(t.canvas, b.strokes);
}

function renderGrid() {
  const grid = $('grid');
  const keep = new Set(boards.map((b) => b.key));
  for (const [key, t] of tiles) if (!keep.has(key)) {
    t.el.remove();
    tiles.delete(key);
  }
  boards.forEach((b, i) => {
    const t = tileFor(b);
    t.el.classList.toggle('away', !b.connected);
    t.name.textContent = nameOf(b, i);
    t.rename.title = `Give ${b.name} a random name`;
    t.kick.title = `Remove ${b.name}`;
    Board.setBackground(t.board, state.background);
    if (grid.children[i] !== t.el) grid.insertBefore(t.el, grid.children[i] || null);
    drawTile(b);
  });
  $('count').textContent = boards.length;
  renderSpot();
}

socket.on('boards', (data) => {
  boards = data.boards;
  state = data;
  $('lock').classList.toggle('on', state.locked);
  $('lock').textContent = state.locked ? 'Pens up' : 'Pens down';
  $('background').value = state.background;
  if (document.activeElement !== $('prompt')) $('prompt').value = state.prompt;
  renderGrid();
});

socket.on('stroke', ({ key, stroke }) => {
  const b = boards.find((x) => x.key === key);
  if (!b) return;
  b.strokes.push(stroke);
  const t = tiles.get(key);
  if (t) Board.stroke(t.canvas.getContext('2d'), stroke);
  if (spot === key) Board.stroke($('spotCanvas').getContext('2d'), stroke);
});

socket.on('board', ({ key, strokes }) => {
  const b = boards.find((x) => x.key === key);
  if (!b) return;
  b.strokes = strokes;
  drawTile(b);
  if (spot === key) renderSpot();
});

// ---- One board on the big screen ----
function openSpot(key) {
  spot = key;
  $('spot').classList.remove('hidden');
  renderSpot();
}
function renderSpot() {
  if (!spot) return;
  const i = boards.findIndex((b) => b.key === spot);
  if (i < 0) return closeSpot();
  $('spotName').textContent = nameOf(boards[i], i);
  Board.setBackground($('spotBoard'), state.background);
  Board.fit($('spotCanvas'));
  Board.draw($('spotCanvas'), boards[i].strokes);
}
function closeSpot() {
  spot = null;
  $('spot').classList.add('hidden');
}
const step = (by) => {
  const i = boards.findIndex((b) => b.key === spot);
  if (boards.length) openSpot(boards[(i + by + boards.length) % boards.length].key);
};
$('close').onclick = closeSpot;
$('prev').onclick = () => step(-1);
$('next').onclick = () => step(1);
addEventListener('keydown', (e) => {
  if (!spot) return;
  if (e.key === 'Escape') closeSpot();
  if (e.key === 'ArrowRight') step(1);
  if (e.key === 'ArrowLeft') step(-1);
});
addEventListener('resize', () => {
  boards.forEach(drawTile);
  renderSpot();
});

setInterval(() => {
  $('timer').textContent = state.timerEndsAt ? `⏱ ${Math.max(0, Math.ceil((state.timerEndsAt - Date.now()) / 1000))}` : '';
}, 250);
