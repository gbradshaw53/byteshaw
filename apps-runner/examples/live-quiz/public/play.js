// Pupil's screen: join with a code, answer each question, see how you did.
const socket = io();
const $ = (id) => document.getElementById(id);
const SHAPES = ['▲', '◆', '●', '■'];
let joined = null; // { code, key }
let countdown = null;

function show(id) {
  for (const s of document.querySelectorAll('main > section')) s.classList.toggle('hidden', s.id !== id);
}

function message(title, text) {
  joined = null;
  $('messageTitle').textContent = title;
  $('messageText').textContent = text;
  show('message');
}

const code = new URLSearchParams(location.search).get('code');
if (code) $('code').value = code.replace(/\D/g, '').slice(0, 6);

function join() {
  const code = $('code').value.replace(/\D/g, '');
  const playerKey = sessionStorage.getItem(`quiz-key-${code}`) || undefined;
  socket.emit('player:join', { code, name: $('name').value, playerKey }, (r) => {
    if (r.error) {
      if (r.needName) {
        const first = $('name').classList.contains('hidden');
        $('name').classList.remove('hidden');
        $('name').focus();
        $('joinError').textContent = first ? 'Now type your name.' : r.error;
      } else {
        $('joinError').textContent = r.error;
      }
      return;
    }
    joined = { code, key: r.key };
    sessionStorage.setItem(`quiz-key-${code}`, r.key);
    $('me').textContent = r.name;
    $('score').textContent = r.score;
    show('wait');
  });
}

$('joinForm').addEventListener('submit', (e) => {
  e.preventDefault();
  $('joinError').textContent = '';
  join();
});

// Back after a dropped connection: join again as the same player.
socket.on('connect', () => {
  if (joined) join();
});

socket.on('question', (q) => {
  if (!joined) return;
  $('qNum').textContent = `Question ${q.index + 1} of ${q.total}`;
  $('qText').textContent = q.question;
  const box = $('options');
  box.innerHTML = '';
  q.options.forEach((text, i) => {
    const b = document.createElement('button');
    b.className = `option o${i}`;
    b.innerHTML = `<span class="shape">${SHAPES[i]}</span><span></span>`;
    b.lastChild.textContent = text;
    b.onclick = () => {
      for (const other of box.children) {
        other.disabled = true;
        if (other !== b) other.classList.add('dim');
      }
      socket.emit('player:answer', { choice: i });
    };
    box.appendChild(b);
  });
  clearInterval(countdown);
  const tick = () => ($('timer').textContent = Math.max(0, Math.ceil((q.endsAt - Date.now()) / 1000)));
  tick();
  countdown = setInterval(tick, 250);
  show('ask');
});

socket.on('reveal', (r) => {
  clearInterval(countdown);
  const right = r.yours === r.answer;
  $('resultText').textContent = r.yours === null ? 'Too slow!' : right ? 'Correct!' : 'Not this time';
  $('resultText').className = `result ${right ? 'ok' : 'bad'}`;
  $('resultDetail').textContent = right ? `+${r.gained} points` : `The answer was: ${r.options[r.answer]}`;
  $('score').textContent = r.score;
  show('result');
});

socket.on('finished', (r) => {
  $('resultText').textContent = r.rank === 1 ? '🏆 You won!' : `You came ${r.rank} of ${r.of}`;
  $('resultText').className = 'result ok';
  $('resultDetail').textContent = 'Thanks for playing.';
  $('score').textContent = r.score;
  show('result');
});

socket.on('renamed', ({ name }) => {
  $('me').textContent = name;
  $('waitText').textContent = 'Your teacher gave you a new name.';
});
socket.on('kicked', () => message('You’ve been removed', 'Your teacher removed you from this game.'));
socket.on('ended', () => message('The game has ended', 'Thanks for playing.'));

// The "Teacher?" link is only for teachers signed in to ByteShaw.
if (!window.BYTESHAW_TEACHER) document.querySelectorAll('a[href="host.html"]').forEach((a) => a.remove());
