// Live mini whiteboards. The teacher opens host.html and starts a session; pupils open the main page, type
// the 4-letter code and draw. The teacher sees every board live, can show one on the big screen, set a
// question, run a timer, say "pens down" and wipe all boards. Everything is in memory: nothing is saved.
const path = require('path');
const http = require('http');
const crypto = require('crypto');
const express = require('express');
const { Server } = require('socket.io');
const { cleanName, randomName } = require('./names');

const app = express();
const server = http.createServer(app);
const io = new Server(server, { maxHttpBufferSize: 200_000 });
app.use(express.static(path.join(__dirname, 'public')));

const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; // no I or O
const MAX_SESSIONS = 100;
const MAX_PUPILS = 60;
const MAX_STROKES = 600; // per board
const MAX_POINTS = 1500; // per stroke
const BACKGROUNDS = ['plain', 'lines', 'grid', 'dots'];
const COLOURS = /^#[0-9a-f]{6}$/i;
/** code → session */
const sessions = new Map();

const newKey = () => crypto.randomBytes(12).toString('hex');
function newCode() {
  for (;;) {
    const code = Array.from({ length: 4 }, () => CODE_CHARS[crypto.randomInt(CODE_CHARS.length)]).join('');
    if (!sessions.has(code)) return code;
  }
}

const hostRoom = (s) => `host:${s.code}`;
const pupilRoom = (s) => `pupils:${s.code}`;
const pupilState = (s) => ({ prompt: s.prompt, background: s.background, locked: s.locked, timerEndsAt: s.timerEndsAt });
const boardList = (s) => [...s.boards.values()].map((b) => ({ key: b.key, name: b.name, strokes: b.strokes, connected: !!b.socketId }));
const takenNames = (s) => new Set([...s.boards.values()].map((b) => b.name.toLowerCase()));

function sendAll(s) {
  s.touched = Date.now();
  io.to(hostRoom(s)).emit('boards', { boards: boardList(s), nameMode: s.nameMode, ...pupilState(s) });
}
function sendPupils(s) {
  s.touched = Date.now();
  io.to(pupilRoom(s)).emit('state', pupilState(s));
}

function hostSession(data) {
  const s = sessions.get(String(data?.code || ''));
  if (!s || typeof data?.hostKey !== 'string' || data.hostKey.length !== s.hostKey.length) return null;
  if (!crypto.timingSafeEqual(Buffer.from(s.hostKey), Buffer.from(data.hostKey))) return null;
  s.touched = Date.now();
  return s;
}

/** A stroke from a pupil, checked: { t: pen|hl|er, c: colour, w: width (per 1000 of the board's width), p: [x, y, ...] 0–10000 }. */
function cleanStroke(raw) {
  if (!raw || typeof raw !== 'object' || !Array.isArray(raw.p)) return null;
  const t = ['pen', 'hl', 'er'].includes(raw.t) ? raw.t : 'pen';
  const c = typeof raw.c === 'string' && COLOURS.test(raw.c) ? raw.c : '#111827';
  const w = Math.min(60, Math.max(1, Number(raw.w) || 4));
  const p = raw.p.slice(0, MAX_POINTS * 2).map((n) => Math.min(10000, Math.max(0, Math.round(Number(n) || 0))));
  if (p.length < 2 || p.length % 2) return null;
  return { t, c, w, p };
}

/** At most `n` messages a second from one connection. */
function allow(socket, n) {
  const now = Date.now();
  const r = (socket.data.rate ??= { at: now, count: 0 });
  if (now - r.at > 1000) {
    r.at = now;
    r.count = 0;
  }
  return ++r.count <= n;
}

// Only a teacher signed in to ByteShaw may start or carry on a session: ByteShaw's app runner adds this
// header to their requests (and removes it from everyone else's).
const isTeacher = (socket) => socket.handshake.headers['x-byteshaw-teacher'] === '1';
const NOT_TEACHER = 'Only a teacher signed in to ByteShaw can run this. Open it from ByteShaw while signed in.';

io.on('connection', (socket) => {
  // ---- Teacher ----
  socket.on('host:create', ({ nameMode } = {}, reply) => {
    if (typeof reply !== 'function') return;
    if (!isTeacher(socket)) return reply({ error: NOT_TEACHER });
    if (sessions.size >= MAX_SESSIONS) return reply({ error: 'Too many sessions are running. Try again later.' });
    const s = {
      code: newCode(), hostKey: newKey(), nameMode: nameMode === 'typed' ? 'typed' : 'random', prompt: '', background: 'plain',
      locked: false, timerEndsAt: null, boards: new Map(), kicked: new Set(), touched: Date.now(),
    };
    sessions.set(s.code, s);
    socket.join(hostRoom(s));
    reply({ code: s.code, hostKey: s.hostKey });
    sendAll(s);
  });

  socket.on('host:resume', (data, reply) => {
    if (!isTeacher(socket)) return typeof reply === 'function' && reply({ error: NOT_TEACHER });
    const s = hostSession(data);
    if (typeof reply === 'function') reply(s ? { code: s.code } : { error: 'That session has ended.' });
    if (!s) return;
    socket.join(hostRoom(s));
    sendAll(s);
  });

  socket.on('host:settings', (data) => {
    const s = hostSession(data);
    if (!s) return;
    if (typeof data.prompt === 'string') s.prompt = data.prompt.slice(0, 300);
    if (BACKGROUNDS.includes(data.background)) s.background = data.background;
    if (typeof data.locked === 'boolean') s.locked = data.locked;
    if (data.nameMode === 'typed' || data.nameMode === 'random') s.nameMode = data.nameMode;
    if (data.timer === 0) s.timerEndsAt = null;
    else if (Number.isInteger(data.timer) && data.timer > 0 && data.timer <= 1800) s.timerEndsAt = Date.now() + data.timer * 1000;
    sendPupils(s);
    sendAll(s);
  });

  socket.on('host:wipe', (data) => {
    const s = hostSession(data);
    if (!s) return;
    for (const b of s.boards.values()) b.strokes = [];
    io.to(pupilRoom(s)).emit('wiped');
    sendAll(s);
  });

  socket.on('host:rename', (data) => {
    const s = hostSession(data);
    const b = s?.boards.get(data.key);
    if (!b) return;
    b.name = randomName(takenNames(s));
    if (b.socketId) io.to(b.socketId).emit('renamed', { name: b.name });
    sendAll(s);
  });

  socket.on('host:renameAll', (data) => {
    const s = hostSession(data);
    if (!s) return;
    s.nameMode = 'random';
    for (const b of s.boards.values()) {
      b.name = randomName(takenNames(s));
      if (b.socketId) io.to(b.socketId).emit('renamed', { name: b.name });
    }
    sendAll(s);
  });

  socket.on('host:kick', (data) => {
    const s = hostSession(data);
    const b = s?.boards.get(data.key);
    if (!b) return;
    s.boards.delete(b.key);
    s.kicked.add(b.key);
    if (b.socketId) {
      io.to(b.socketId).emit('kicked');
      io.sockets.sockets.get(b.socketId)?.leave(pupilRoom(s));
    }
    sendAll(s);
  });

  socket.on('host:end', (data) => {
    const s = hostSession(data);
    if (!s) return;
    io.to(pupilRoom(s)).emit('ended');
    sessions.delete(s.code);
  });

  // ---- Pupils ----
  socket.on('pupil:join', ({ code, name, key } = {}, reply) => {
    if (typeof reply !== 'function') return;
    const s = sessions.get(String(code || '').toUpperCase().replace(/[^A-Z]/g, ''));
    if (!s) return reply({ error: 'No session with that code. Check the board and try again.' });
    const boardKey = typeof key === 'string' && /^[a-f0-9]{24}$/.test(key) ? key : newKey();
    if (s.kicked.has(boardKey)) return reply({ error: 'Your teacher removed you from this session.' });
    let b = s.boards.get(boardKey);
    if (!b) {
      if (s.boards.size >= MAX_PUPILS) return reply({ error: 'This session is full.' });
      let chosen;
      if (s.nameMode === 'typed') {
        const checked = cleanName(name);
        if (checked.error) return reply({ error: checked.error, needName: true });
        if (takenNames(s).has(checked.name.toLowerCase())) return reply({ error: 'Someone already has that name. Choose another.', needName: true });
        chosen = checked.name;
      } else {
        chosen = randomName(takenNames(s));
      }
      b = { key: boardKey, name: chosen, strokes: [], socketId: null };
      s.boards.set(boardKey, b);
    }
    b.socketId = socket.id;
    socket.data.code = s.code;
    socket.data.key = boardKey;
    socket.join(pupilRoom(s));
    reply({ key: boardKey, name: b.name, strokes: b.strokes, ...pupilState(s) });
    sendAll(s);
  });

  const myBoard = () => {
    const s = sessions.get(socket.data.code);
    const b = s?.boards.get(socket.data.key);
    return b && b.socketId === socket.id ? { s, b } : null;
  };

  socket.on('pupil:stroke', (raw) => {
    const mine = myBoard();
    if (!mine || mine.s.locked || !allow(socket, 40)) return;
    const stroke = cleanStroke(raw);
    if (!stroke || mine.b.strokes.length >= MAX_STROKES) return;
    mine.b.strokes.push(stroke);
    mine.s.touched = Date.now();
    io.to(hostRoom(mine.s)).emit('stroke', { key: mine.b.key, stroke });
  });

  socket.on('pupil:undo', () => {
    const mine = myBoard();
    if (!mine || mine.s.locked || !allow(socket, 20)) return;
    mine.b.strokes.pop();
    io.to(hostRoom(mine.s)).emit('board', { key: mine.b.key, strokes: mine.b.strokes });
  });

  socket.on('pupil:clear', () => {
    const mine = myBoard();
    if (!mine || mine.s.locked || !allow(socket, 10)) return;
    mine.b.strokes = [];
    io.to(hostRoom(mine.s)).emit('board', { key: mine.b.key, strokes: [] });
  });

  socket.on('disconnect', () => {
    const mine = myBoard();
    if (!mine) return;
    mine.b.socketId = null;
    sendAll(mine.s);
  });
});

// Sessions nobody has used for three hours are removed.
setInterval(() => {
  for (const [code, s] of sessions) if (Date.now() - s.touched > 3 * 60 * 60 * 1000) sessions.delete(code);
}, 10 * 60 * 1000).unref();

server.listen(process.env.PORT || 3000, () => console.log('Live whiteboard ready'));
