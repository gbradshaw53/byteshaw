// Teacher's screen: start a game, show the code, run the questions, see the leaderboard.
const socket = io();
const $ = (id) => document.getElementById(id);
const SHAPES = ['▲', '◆', '●', '■'];
const COLOURS = ['#dc2626', '#2563eb', '#ca8a04', '#16a34a'];
let game = JSON.parse(sessionStorage.getItem('quiz-host') || 'null'); // { code, hostKey }
let nameMode = 'random';
let countdown = null;

function show(id) {
  for (const s of document.querySelectorAll('main > section')) s.classList.toggle('hidden', s.id !== id);
}
const send = (event, extra = {}) => game && socket.emit(event, { code: game.code, hostKey: game.hostKey, ...extra });

fetch('quiz-info').then((r) => r.json()).then((q) => {
  $('title').textContent = q.title;
  $('info').textContent = `${q.questions} questions. Pupils join on their own devices with a code.`;
});

function enterLobby() {
  $('code').textContent = game.code;
  $('code2').textContent = game.code;
  const url = new URL('./', location.href);
  $('joinUrl').textContent = url.host + url.pathname;
  show('lobby');
}

// Only a teacher signed in to ByteShaw can run a session (the server checks; this just explains it).
if (!window.BYTESHAW_TEACHER) {
  $('create').disabled = true;
  $('setupError').textContent = 'Only a teacher signed in to ByteShaw can start a session. Open this activity from ByteShaw while signed in.';
}

$('create').onclick = () => {
  const mode = document.querySelector('input[name=names]:checked').value;
  socket.emit('host:create', { nameMode: mode }, (r) => {
    if (r.error) return ($('setupError').textContent = r.error);
    game = { code: r.code, hostKey: r.hostKey };
    sessionStorage.setItem('quiz-host', JSON.stringify(game));
    enterLobby();
  });
};

// After a reload or a dropped connection, carry on with the same game.
socket.on('connect', () => {
  if (!game) return;
  socket.emit('host:resume', { code: game.code, hostKey: game.hostKey }, (r) => {
    if (r.error) {
      game = null;
      sessionStorage.removeItem('quiz-host');
      show('setup');
    } else if (r.state === 'lobby') enterLobby();
  });
});

socket.on('players', ({ players, nameMode: mode }) => {
  nameMode = mode;
  $('count').textContent = players.length;
  $('namesToggle').textContent = mode === 'typed' ? 'Pupils type names: switch to random names' : 'Random names: let pupils type names';
  const box = $('players');
  box.innerHTML = '';
  for (const p of players) {
    const chip = document.createElement('span');
    chip.className = `player${p.connected ? '' : ' away'}`;
    chip.append(p.name);
    const rename = document.createElement('button');
    rename.className = 'secondary small';
    rename.textContent = '🎲';
    rename.title = `Give ${p.name} a random name`;
    rename.onclick = () => send('host:rename', { key: p.key });
    const kick = document.createElement('button');
    kick.className = 'secondary small';
    kick.textContent = '✕';
    kick.title = `Remove ${p.name}`;
    kick.onclick = () => send('host:kick', { key: p.key });
    chip.append(rename, kick);
    box.append(chip);
  }
});

$('namesToggle').onclick = () => send('host:names', { nameMode: nameMode === 'typed' ? 'random' : 'typed' });
$('renameAll').onclick = () => send('host:names', { nameMode, renameAll: true });
$('begin').onclick = () => send('host:next');
$('next').onclick = () => send('host:next');
$('again').onclick = () => {
  send('host:end');
  game = null;
  sessionStorage.removeItem('quiz-host');
  show('setup');
};

socket.on('question', (q) => {
  $('qNum').textContent = `Question ${q.index + 1} of ${q.total}`;
  $('qText').textContent = q.question;
  $('answered').textContent = '0';
  const box = $('options');
  box.innerHTML = '';
  q.options.forEach((text, i) => {
    const d = document.createElement('div');
    d.className = `option o${i}`;
    d.innerHTML = `<span class="shape">${SHAPES[i]}</span><span></span>`;
    d.lastChild.textContent = text;
    box.append(d);
  });
  $('bars').classList.add('hidden');
  $('boardBox').classList.add('hidden');
  $('next').textContent = 'Show the answer';
  clearInterval(countdown);
  const tick = () => ($('timer').textContent = Math.max(0, Math.ceil((q.endsAt - Date.now()) / 1000)));
  tick();
  countdown = setInterval(tick, 250);
  show('ask');
});

socket.on('answered', ({ count, of }) => ($('answered').textContent = `${count} of ${of}`));

socket.on('reveal', ({ answer, counts, leaderboard, last }) => {
  clearInterval(countdown);
  $('timer').textContent = '';
  [...$('options').children].forEach((d, i) => d.classList.add(i === answer ? 'right' : 'dim'));
  const most = Math.max(1, ...counts);
  $('bars').innerHTML = '';
  counts.forEach((n, i) => {
    const bar = document.createElement('div');
    bar.className = 'bar';
    bar.style.background = COLOURS[i];
    bar.style.width = `${Math.max(6, (n / most) * 100)}%`;
    bar.textContent = `${SHAPES[i]} ${n}`;
    $('bars').append(bar);
  });
  $('bars').classList.remove('hidden');
  fillBoard($('board'), leaderboard);
  $('boardBox').classList.remove('hidden');
  $('next').textContent = last ? 'Final results' : 'Next question';
});

socket.on('finished', ({ leaderboard }) => {
  fillBoard($('finalBoard'), leaderboard);
  show('final');
});

function fillBoard(list, rows) {
  list.innerHTML = '';
  rows.forEach((r, i) => {
    const li = document.createElement('li');
    const name = document.createElement('span');
    name.textContent = `${i + 1}. ${r.name}`;
    const score = document.createElement('span');
    score.textContent = r.score;
    li.append(name, score);
    list.append(li);
  });
}
