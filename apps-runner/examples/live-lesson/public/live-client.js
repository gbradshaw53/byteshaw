/* live-client.js — adds "Live" mode to any Byteshaw HTML deck.
 *
 * The deck page must expose, before this script loads:
 *   window.Deck = { count, cur(), go(i), onChange(fn), lock(bool) }
 *   window.DeckPolls = { [slideIndex]: [{ q, o:[...], a }] }   (optional)
 *   window.DeckName = 'spreadsheets'                            (optional)
 *
 * Needs the Byteshaw server running attachLive() (Socket.IO at /live-socket).
 * If the server can't be reached the deck still works on its own and
 * the Live button stays hidden.
 */
(() => {
  const D = window.Deck;
  if (!D) return;
  const POLLS = window.DeckPolls || {};
  const store = {
    get: k => { try { return sessionStorage.getItem(k); } catch { return null; } },
    set: (k, v) => { try { v == null ? sessionStorage.removeItem(k) : sessionStorage.setItem(k, v); } catch {} },
  };
  const L = 'ABCDEF';
  const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text != null) e.textContent = text; return e; };

  /* ---------- styles ---------- */
  const css = el('style');
  css.textContent = `
  .lv-btn{min-height:44px;padding:0 14px;border-radius:10px;border:1px solid var(--line,#24396e);background:var(--panel,#12224a);color:var(--ink,#eef3ff);font:inherit;cursor:pointer}
  .lv-btn.p{background:var(--accent,#4da3ff);border-color:var(--accent,#4da3ff);color:#061430;font-weight:600}
  .lv-btn.live{border-color:var(--bad,#ff6b7d);color:#fff}
  .lv-dot{display:inline-block;width:10px;height:10px;border-radius:50%;background:var(--bad,#ff6b7d);margin-right:8px;vertical-align:middle}
  .lv-modal{position:fixed;inset:0;z-index:50;background:#030817cc;display:grid;place-items:center;padding:16px}
  .lv-box{width:min(560px,100%);background:var(--bg,#0b1630);border:1px solid var(--line,#24396e);border-radius:18px;padding:24px;color:var(--ink,#eef3ff)}
  .lv-box h3{margin:0 0 6px;font-size:26px}
  .lv-box p{color:var(--dim,#9fb2dc);margin:0 0 14px}
  .lv-row{display:flex;gap:10px;flex-wrap:wrap;align-items:center}
  .lv-code{width:180px;min-height:56px;font:700 30px/1 "JetBrains Mono",monospace;text-align:center;letter-spacing:.2em;text-transform:uppercase;border-radius:12px;border:2px solid var(--line,#24396e);background:#081027;color:#fff}
  .lv-err{color:var(--bad,#ff6b7d);min-height:1.5em;margin-top:8px}
  .lv-sep{border:0;border-top:1px solid var(--line,#24396e);margin:20px 0}
  .lv-host{position:fixed;right:14px;bottom:76px;z-index:40;width:min(340px,calc(100vw - 28px));background:#081027f2;border:1px solid var(--line,#24396e);border-radius:16px;padding:14px;color:var(--ink,#eef3ff);box-shadow:0 12px 40px #0008}
  .lv-host .big{font:700 40px/1 "JetBrains Mono",monospace;letter-spacing:.12em;color:#fff}
  .lv-host small{color:var(--dim,#9fb2dc);display:block;word-break:break-all}
  .lv-host .polls{display:grid;gap:6px;margin-top:10px}
  .lv-host .polls button{text-align:left}
  .lv-host.min .hide{display:none}
  .lv-badge{position:fixed;left:14px;bottom:76px;z-index:40;background:#081027f2;border:1px solid var(--line,#24396e);border-radius:99px;padding:6px 8px 6px 16px;color:var(--ink,#eef3ff);display:flex;gap:10px;align-items:center}
  .lv-poll{position:fixed;inset:0;z-index:45;background:var(--bg,#0b1630);display:grid;place-items:center;padding:16px;overflow:auto}
  .lv-pbox{width:min(980px,100%);color:var(--ink,#eef3ff)}
  .lv-pbox h2{font-size:clamp(28px,4vw,48px);line-height:1.1;margin:0 0 22px}
  .lv-opts{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));gap:14px}
  .lv-opt{position:relative;overflow:hidden;display:flex;gap:14px;align-items:center;min-height:84px;padding:14px 18px;border-radius:16px;border:2px solid var(--line,#24396e);background:var(--panel,#12224a);color:inherit;font-family:inherit;font-weight:600;font-size:clamp(20px,2.4vw,28px);line-height:1.2;text-align:left;cursor:pointer}
  .lv-opt b{flex:none;display:grid;place-items:center;width:46px;height:46px;border-radius:12px;background:#081027;color:var(--accent,#4da3ff);position:relative}
  .lv-opt span{position:relative;flex:1}
  .lv-opt i{position:absolute;inset:0 auto 0 0;background:#4da3ff33;transition:width .3s}
  .lv-opt em{position:relative;font:700 20px "JetBrains Mono",monospace;font-style:normal;color:var(--dim,#9fb2dc)}
  .lv-opt.mine{border-color:var(--accent,#4da3ff);background:#163064}
  .lv-opt.right{border-color:var(--good,#3fd29a);background:#0f3a33}
  .lv-opt.right b{background:var(--good,#3fd29a);color:#06201a}
  .lv-opt.dim{opacity:.45}
  .lv-opt:disabled{cursor:default}
  .lv-msg{margin-top:18px;font-size:20px;color:var(--dim,#9fb2dc);min-height:1.5em}
  .lv-msg.good{color:var(--good,#3fd29a)} .lv-msg.bad{color:var(--bad,#ff6b7d)}
  body.lv-locked nav.bar{display:none}
  `;
  document.head.appendChild(css);

  /* ---------- connect ---------- */
  const s = document.createElement('script');
  s.src = '/live-socket/socket.io.min.js';
  s.onload = start;
  s.onerror = () => {}; // not on Byteshaw: stay a normal deck
  document.head.appendChild(s);

  function start() {
    const socket = window.io({ path: '/live-socket', transports: ['websocket', 'polling'] });
    let mode = null;            // 'host' | 'pupil'
    let host = null;            // {code, hostKey}
    let pupilCode = null;
    let state = null;
    let myVote = null;          // {pollId, choice}
    let tally = { counts: [], voters: 0, pupils: 0 };
    let pollHidden = false;
    let voter = store.get('lv-voter');
    if (!voter) { voter = Math.random().toString(36).slice(2) + Date.now().toString(36); store.set('lv-voter', voter); }

    /* header button */
    const btn = el('button', 'lv-btn', '');
    btn.append(el('span', 'lv-dot'), 'Live');
    btn.onclick = () => (mode ? null : openJoin());
    (document.querySelector('header .tools') || document.body).prepend(btn);

    /* ----- join / start dialog ----- */
    function openJoin(err) {
      const m = el('div', 'lv-modal'), b = el('div', 'lv-box');
      b.append(el('h3', '', 'Join the lesson'), el('p', '', 'Type the code on the board.'));
      const row = el('div', 'lv-row'), inp = el('input', 'lv-code'), go = el('button', 'lv-btn p', 'Join');
      inp.maxLength = 4; inp.autocomplete = 'off'; inp.setAttribute('aria-label', 'Class code');
      row.append(inp, go);
      const e = el('div', 'lv-err', err || '');
      const hr = el('hr', 'lv-sep');
      const t = el('div', 'lv-row');
      const startB = el('button', 'lv-btn', 'Teacher: start a live session');
      const close = el('button', 'lv-btn', 'Use on my own');
      // Only teachers signed in to ByteShaw get the start button (the server checks too).
      t.append(...(window.BYTESHAW_TEACHER ? [startB, close] : [close]));
      b.append(row, e, hr, t); m.append(b); document.body.append(m);
      inp.focus();
      const join = () => {
        const code = inp.value.trim().toUpperCase();
        if (!/^[A-Z]{4}$/.test(code)) { e.textContent = 'Codes are 4 letters.'; return; }
        socket.emit('pupil:join', { code, voter }, res => {
          if (res?.error) { e.textContent = res.error; return; }
          m.remove(); becomePupil(code, res.state);
        });
      };
      go.onclick = join;
      inp.onkeydown = ev => { if (ev.key === 'Enter') join(); ev.stopPropagation(); };
      close.onclick = () => m.remove();
      startB.onclick = () => {
        socket.emit('host:create', { deck: window.DeckName || document.title }, res => {
          if (res?.error) { e.textContent = res.error; return; }
          m.remove(); becomeHost(res);
        });
      };
    }

    /* ----- teacher ----- */
    let panel;
    function becomeHost(res) {
      mode = 'host'; host = { code: res.code, hostKey: res.hostKey };
      store.set('lv-host', JSON.stringify(host));
      btn.classList.add('live'); btn.lastChild.textContent = 'Live · ' + host.code;
      state = res.state;
      buildPanel();
      sendSlide();
    }
    const H = (ev, extra) => socket.emit(ev, { ...host, ...extra });
    const sendSlide = () => H('host:slide', { slide: D.cur() });

    function buildPanel() {
      panel?.remove();
      panel = el('div', 'lv-host');
      const top = el('div', 'lv-row');
      top.style.justifyContent = 'space-between';
      const code = el('div', 'big', host.code);
      const min = el('button', 'lv-btn', '–');
      min.onclick = () => panel.classList.toggle('min');
      top.append(code, min);
      const url = el('small', 'hide', 'Join at ' + location.host + location.pathname);
      const count = el('small', '', '');
      count.id = 'lv-count';
      const polls = el('div', 'polls hide'); polls.id = 'lv-polls';
      const end = el('button', 'lv-btn hide', 'End session');
      end.style.marginTop = '10px';
      end.onclick = () => { H('host:end'); store.set('lv-host', null); location.reload(); };
      panel.append(top, url, count, polls, end);
      document.body.append(panel);
      renderHost();
    }
    function renderHost() {
      if (mode !== 'host' || !panel) return;
      panel.querySelector('#lv-count').textContent = `${tally.pupils} pupil${tally.pupils === 1 ? '' : 's'} connected`;
      const box = panel.querySelector('#lv-polls');
      box.replaceChildren();
      const list = POLLS[D.cur()] || [];
      list.forEach((p, i) => {
        const b = el('button', 'lv-btn', `▶ Vote ${list.length > 1 ? i + 1 + ': ' : ''}${p.q.replace(/<[^>]+>/g, '')}`);
        b.onclick = () => { pollHidden = false; H('host:poll', { poll: p }); };
        box.append(b);
      });
      if (state?.poll && pollHidden) {
        const b = el('button', 'lv-btn p', 'Show the vote');
        b.onclick = () => { pollHidden = false; renderPoll(); };
        box.append(b);
      }
      if (!list.length && !state?.poll) box.append(el('small', '', 'No vote on this slide.'));
    }

    /* ----- pupil ----- */
    let badge;
    function becomePupil(code, st) {
      mode = 'pupil'; pupilCode = code;
      store.set('lv-pupil', code);
      D.lock(true); document.body.classList.add('lv-locked');
      btn.style.display = 'none';
      badge = el('div', 'lv-badge');
      badge.append(el('span', 'lv-dot'), el('span', '', 'Following your teacher · ' + code));
      const leave = el('button', 'lv-btn', 'Leave');
      leave.onclick = () => { store.set('lv-pupil', null); location.reload(); };
      badge.append(leave);
      document.body.append(badge);
      applyState(st);
    }

    /* ----- shared ----- */
    function applyState(st) {
      if (!st) return;
      const pollChanged = st.poll?.id !== state?.poll?.id;
      state = st;
      if (mode === 'pupil' && D.cur() !== st.slide) D.go(st.slide);
      if (pollChanged && mode === 'pupil') myVote = null;
      renderPoll(); renderHost();
    }

    let overlay;
    function renderPoll() {
      const p = state?.poll;
      if (!p || (mode === 'host' && pollHidden)) { overlay?.remove(); overlay = null; return; }
      if (!overlay) { overlay = el('div', 'lv-poll'); document.body.append(overlay); }
      overlay.replaceChildren();
      const box = el('div', 'lv-pbox');
      const h = el('h2', '', p.q.replace(/<[^>]+>/g, ''));
      const opts = el('div', 'lv-opts');
      const total = Math.max(1, tally.voters);
      p.o.forEach((o, i) => {
        const b = el('button', 'lv-opt');
        if (mode === 'host') { const bar = el('i'); bar.style.width = ((tally.counts[i] || 0) / total * 100) + '%'; b.append(bar); }
        b.append(el('b', '', L[i]), el('span', '', o));
        if (mode === 'host') b.append(el('em', '', String(tally.counts[i] || 0)));
        const mine = myVote?.pollId === p.id && myVote.choice === i;
        if (mine) b.classList.add('mine');
        if (p.revealed && p.a != null) b.classList.add(i === p.a ? 'right' : 'dim');
        if (mode === 'pupil' && p.open) b.onclick = () => socket.emit('pupil:vote', { pollId: p.id, choice: i });
        else b.disabled = true;
        opts.append(b);
      });
      const msg = el('div', 'lv-msg');
      if (mode === 'host') {
        msg.textContent = `${tally.voters} of ${tally.pupils} voted`;
        const row = el('div', 'lv-row'); row.style.marginTop = '16px';
        if (p.open) { const r = el('button', 'lv-btn p', 'Reveal answer'); r.onclick = () => H('host:reveal'); row.append(r); }
        const hide = el('button', 'lv-btn', 'Hide (keep voting)'); hide.onclick = () => { pollHidden = true; renderPoll(); renderHost(); };
        const close = el('button', 'lv-btn', 'Close vote'); close.onclick = () => H('host:close');
        row.append(hide, close);
        box.append(h, opts, msg, row);
      } else {
        if (p.revealed && p.a != null && myVote?.pollId === p.id) {
          const ok = myVote.choice === p.a;
          msg.textContent = ok ? 'Correct!' : 'Not this time. The right answer is ' + L[p.a] + '.';
          msg.classList.add(ok ? 'good' : 'bad');
        } else if (p.revealed) msg.textContent = 'Voting closed.';
        else msg.textContent = myVote?.pollId === p.id ? 'Vote sent. You can change it until the answer is revealed.' : 'Tap your answer.';
        box.append(h, opts, msg);
      }
      overlay.append(box);
    }

    /* ----- socket events ----- */
    socket.on('live:state', applyState);
    socket.on('live:tally', t => { tally = t; renderHost(); if (mode === 'host') renderPoll(); });
    socket.on('live:voted', v => { myVote = v; renderPoll(); });
    socket.on('live:ended', () => {
      store.set('lv-pupil', null);
      D.lock(false); document.body.classList.remove('lv-locked');
      badge?.remove(); overlay?.remove(); overlay = null; mode = null; state = null;
      btn.style.display = '';
      const m = el('div', 'lv-modal'), b = el('div', 'lv-box');
      const ok = el('button', 'lv-btn p', 'OK'); ok.onclick = () => m.remove();
      b.append(el('h3', '', 'Live lesson ended'), el('p', '', 'You can keep using these slides on your own.'), ok);
      m.append(b); document.body.append(m);
    });

    // (Re)connect: resume whatever this tab was doing, e.g. after Cloud Run drops the socket.
    socket.on('connect', () => {
      if (mode === 'host' && host) return socket.emit('host:resume', host, r => r?.error ? endLocal() : applyState(r.state));
      if (mode === 'pupil' && pupilCode) return socket.emit('pupil:join', { code: pupilCode, voter }, r => { if (!r?.error) applyState(r.state); });
      if (!mode) {
        const savedHost = store.get('lv-host'), savedPupil = store.get('lv-pupil');
        if (savedHost) { try { socket.emit('host:resume', JSON.parse(savedHost), r => r?.error ? store.set('lv-host', null) : becomeHost(r)); } catch { store.set('lv-host', null); } }
        else if (savedPupil) socket.emit('pupil:join', { code: savedPupil, voter }, r => r?.error ? store.set('lv-pupil', null) : becomePupil(savedPupil, r.state));
      }
    });
    function endLocal() { store.set('lv-host', null); location.reload(); }

    D.onChange(() => { if (mode === 'host') { sendSlide(); renderHost(); } });

    // Pupils can't drive the deck with the keyboard while following.
    document.addEventListener('keydown', e => {
      if (mode === 'pupil' && ['ArrowLeft', 'ArrowRight'].includes(e.key)) e.stopImmediatePropagation();
    }, true);
  }
})();
