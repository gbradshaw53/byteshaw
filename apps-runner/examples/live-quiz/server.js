// Live quiz. The teacher opens host.html and starts a game; pupils open the main page and join with
// the game's code. Everything is kept in memory: nothing is saved, and games end after two quiet hours.
// Change the questions in questions.json, zip the folder and upload it to a "Server app" widget.
const path = require('path');
const http = require('http');
const crypto = require('crypto');
const express = require('express');
const { Server } = require('socket.io');
const quiz = require('./questions.json');
const { cleanName, randomName } = require('./names');

const app = express();
const server = http.createServer(app);
const io = new Server(server);
app.use(express.static(path.join(__dirname, 'public')));
app.get('/quiz-info', (req, res) => res.json({ title: quiz.title, questions: quiz.questions.length }));

const MAX_GAMES = 50;
const MAX_PLAYERS = 200;
/** code → game */
const games = new Map();

const newKey = () => crypto.randomBytes(12).toString('hex');

function newCode() {
  for (;;) {
    const code = String(Math.floor(100000 + Math.random() * 900000));
    if (!games.has(code)) return code;
  }
}

const playerList = (game) =>
  [...game.players.values()].map((p) => ({ key: p.key, name: p.name, score: p.score, connected: !!p.socketId }));

const leaderboard = (game) => playerList(game).sort((a, b) => b.score - a.score);

function sendLobby(game) {
  game.lastActive = Date.now();
  io.to(`host:${game.code}`).emit('players', { players: playerList(game), nameMode: game.nameMode, state: game.state });
}

function currentQuestion(game) {
  return quiz.questions[game.q];
}

function startQuestion(game) {
  game.q += 1;
  if (game.q >= quiz.questions.length) return finish(game);
  const q = currentQuestion(game);
  const seconds = q.seconds || quiz.seconds || 20;
  game.state = 'question';
  game.endsAt = Date.now() + seconds * 1000;
  game.answers = new Map();
  clearTimeout(game.timer);
  game.timer = setTimeout(() => reveal(game), seconds * 1000);
  const shown = { index: game.q, total: quiz.questions.length, question: q.question, options: q.options, endsAt: game.endsAt, seconds };
  io.to(`host:${game.code}`).emit('question', shown);
  io.to(`play:${game.code}`).emit('question', shown);
  sendLobby(game);
}

function reveal(game) {
  if (game.state !== 'question') return;
  clearTimeout(game.timer);
  game.state = 'reveal';
  const q = currentQuestion(game);
  const counts = q.options.map(() => 0);
  for (const a of game.answers.values()) counts[a.choice] += 1;
  io.to(`host:${game.code}`).emit('reveal', { answer: q.answer, counts, leaderboard: leaderboard(game).slice(0, 10), last: game.q === quiz.questions.length - 1 });
  for (const p of game.players.values()) {
    const a = game.answers.get(p.key);
    if (p.socketId) io.to(p.socketId).emit('reveal', { answer: q.answer, options: q.options, yours: a ? a.choice : null, gained: a ? a.points : 0, score: p.score });
  }
  sendLobby(game);
}

function finish(game) {
  clearTimeout(game.timer);
  game.state = 'finished';
  const board = leaderboard(game);
  io.to(`host:${game.code}`).emit('finished', { leaderboard: board });
  board.forEach((row, i) => {
    const p = game.players.get(row.key);
    if (p?.socketId) io.to(p.socketId).emit('finished', { rank: i + 1, of: board.length, score: p.score });
  });
  sendLobby(game);
}

function hostGame(socket, code, hostKey) {
  const game = games.get(String(code));
  return game && game.hostKey === hostKey ? game : null;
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
    if (games.size >= MAX_GAMES) return reply({ error: 'Too many games are running. Try again later.' });
    const game = {
      code: newCode(), hostKey: newKey(), nameMode: nameMode === 'typed' ? 'typed' : 'random',
      players: new Map(), kicked: new Set(), state: 'lobby', q: -1, answers: new Map(), lastActive: Date.now(),
    };
    games.set(game.code, game);
    socket.join(`host:${game.code}`);
    reply({ code: game.code, hostKey: game.hostKey, title: quiz.title, total: quiz.questions.length });
    sendLobby(game);
  });

  socket.on('host:resume', ({ code, hostKey } = {}, reply) => {
    if (!isTeacher(socket)) return typeof reply === 'function' && reply({ error: NOT_TEACHER });
    const game = hostGame(socket, code, hostKey);
    if (typeof reply === 'function') reply(game ? { code: game.code, title: quiz.title, total: quiz.questions.length, state: game.state } : { error: 'That game has ended.' });
    if (!game) return;
    socket.join(`host:${game.code}`);
    sendLobby(game);
  });

  socket.on('host:names', ({ code, hostKey, nameMode, renameAll } = {}) => {
    const game = hostGame(socket, code, hostKey);
    if (!game) return;
    game.nameMode = nameMode === 'typed' ? 'typed' : 'random';
    if (renameAll) for (const p of game.players.values()) renamePlayer(game, p);
    sendLobby(game);
  });

  socket.on('host:rename', ({ code, hostKey, key } = {}) => {
    const game = hostGame(socket, code, hostKey);
    const p = game?.players.get(key);
    if (p) renamePlayer(game, p);
    if (game) sendLobby(game);
  });

  socket.on('host:kick', ({ code, hostKey, key } = {}) => {
    const game = hostGame(socket, code, hostKey);
    const p = game?.players.get(key);
    if (!p) return;
    game.players.delete(key);
    game.kicked.add(key);
    if (p.socketId) {
      io.to(p.socketId).emit('kicked');
      io.sockets.sockets.get(p.socketId)?.leave(`play:${game.code}`);
    }
    sendLobby(game);
  });

  socket.on('host:next', ({ code, hostKey } = {}) => {
    const game = hostGame(socket, code, hostKey);
    if (!game) return;
    if (game.state === 'question') reveal(game);
    else if (game.state === 'lobby' || game.state === 'reveal') startQuestion(game);
  });

  socket.on('host:end', ({ code, hostKey } = {}) => {
    const game = hostGame(socket, code, hostKey);
    if (!game) return;
    clearTimeout(game.timer);
    io.to(`play:${game.code}`).emit('ended');
    games.delete(game.code);
  });

  // ---- Pupils ----
  socket.on('player:join', ({ code, name, playerKey } = {}, reply) => {
    if (typeof reply !== 'function') return;
    const game = games.get(String(code || '').replace(/\D/g, ''));
    if (!game) return reply({ error: 'There’s no game with that code. Check it and try again.' });
    const key = typeof playerKey === 'string' && /^[a-f0-9]{24}$/.test(playerKey) ? playerKey : newKey();
    if (game.kicked.has(key)) return reply({ error: 'Your teacher removed you from this game.' });
    let p = game.players.get(key);
    if (!p) {
      if (game.players.size >= MAX_PLAYERS) return reply({ error: 'This game is full.' });
      let chosen;
      if (game.nameMode === 'typed') {
        const checked = cleanName(name);
        if (checked.error) return reply({ error: checked.error, needName: true });
        chosen = checked.name;
        if (takenNames(game).has(chosen.toLowerCase())) return reply({ error: 'Someone already has that name. Choose another.', needName: true });
      } else {
        chosen = randomName(takenNames(game));
      }
      p = { key, name: chosen, score: 0, socketId: null };
      game.players.set(key, p);
    }
    p.socketId = socket.id;
    socket.data = { code: game.code, key };
    socket.join(`play:${game.code}`);
    reply({ key, name: p.name, score: p.score, state: game.state, title: quiz.title });
    sendLobby(game);
  });

  socket.on('player:answer', ({ choice } = {}, reply) => {
    const { code, key } = socket.data || {};
    const game = games.get(code);
    const p = game?.players.get(key);
    const q = game && currentQuestion(game);
    if (!p || game.state !== 'question' || game.answers.has(key) || !Number.isInteger(choice) || choice < 0 || choice >= q.options.length) return;
    const seconds = q.seconds || quiz.seconds || 20;
    const left = Math.max(0, game.endsAt - Date.now());
    const points = choice === q.answer ? 500 + Math.round((500 * left) / (seconds * 1000)) : 0;
    p.score += points;
    game.answers.set(key, { choice, points });
    if (typeof reply === 'function') reply({ ok: true });
    io.to(`host:${game.code}`).emit('answered', { count: game.answers.size, of: game.players.size });
    if (game.answers.size >= game.players.size) reveal(game);
  });

  socket.on('disconnect', () => {
    const { code, key } = socket.data || {};
    const p = games.get(code)?.players.get(key);
    if (p && p.socketId === socket.id) {
      p.socketId = null;
      sendLobby(games.get(code));
    }
  });
});

function takenNames(game) {
  return new Set([...game.players.values()].map((p) => p.name.toLowerCase()));
}

function renamePlayer(game, p) {
  p.name = randomName(takenNames(game));
  if (p.socketId) io.to(p.socketId).emit('renamed', { name: p.name });
}

// Games nobody has used for two hours are removed.
setInterval(() => {
  for (const [code, game] of games) {
    if (Date.now() - game.lastActive > 2 * 60 * 60 * 1000) {
      clearTimeout(game.timer);
      games.delete(code);
    }
  }
}, 10 * 60 * 1000).unref();

server.listen(process.env.PORT || 3000, () => console.log('Live quiz ready'));
