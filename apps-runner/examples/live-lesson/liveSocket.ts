// server/liveSocket.ts
// Live classroom sessions for Byteshaw HTML decks.
// Teacher creates a session (4-letter code), pupils join with the code,
// the teacher's slide is mirrored to everyone, and pupils vote on polls.
// Everything is held in memory only: no names, no database, nothing saved.
//
// Usage in server.ts:
//   import { attachLive } from './server/liveSocket';
//   const server = app.listen(PORT, ...);   // or http.createServer(app)
//   attachLive(server);

import type { Server as HttpServer } from 'http';
import crypto from 'crypto';
import { Server, type Socket } from 'socket.io';

type Poll = {
  id: string;          // unique per opening, so old votes never leak into a new poll
  q: string;
  o: string[];         // options (2–6)
  a: number | null;    // correct index, or null for an opinion poll
  open: boolean;
  revealed: boolean;
};

type Session = {
  code: string;
  hostKey: string;
  deck: string;        // which deck the host opened, e.g. "spreadsheets"
  slide: number;
  poll: Poll | null;
  votes: Map<string, number>; // voterId -> option index
  touched: number;
};

const CODE_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ'; // no I or O
const SESSION_TTL_MS = 4 * 60 * 60 * 1000;     // 4 hours
const MAX_SESSIONS = 200;

const sessions = new Map<string, Session>();

const room = (code: string) => `live:${code}`;
const hostRoom = (code: string) => `live-host:${code}`;
const str = (v: unknown, max: number) => (typeof v === 'string' ? v.slice(0, max) : '');
const isCode = (v: unknown): v is string => typeof v === 'string' && /^[A-Z]{4}$/.test(v);

function newCode(): string {
  let c = '';
  do {
    c = Array.from({ length: 4 }, () => CODE_CHARS[crypto.randomInt(CODE_CHARS.length)]).join('');
  } while (sessions.has(c));
  return c;
}

// What pupils are allowed to see: never the answer until it is revealed.
function publicState(s: Session) {
  const p = s.poll;
  return {
    code: s.code,
    deck: s.deck,
    slide: s.slide,
    poll: p && (p.open || p.revealed)
      ? { id: p.id, q: p.q, o: p.o, open: p.open, revealed: p.revealed, a: p.revealed ? p.a : null }
      : null,
  };
}

function tally(io: Server, s: Session) {
  const counts = s.poll ? s.poll.o.map(() => 0) : [];
  for (const v of s.votes.values()) if (counts[v] !== undefined) counts[v]++;
  const inRoom = io.sockets.adapter.rooms.get(room(s.code))?.size ?? 0;
  return { counts, voters: s.votes.size, pupils: inRoom };
}

function getHostSession(data: any): Session | null {
  if (!data || !isCode(data.code)) return null;
  const s = sessions.get(data.code);
  if (!s || typeof data.hostKey !== 'string') return null;
  const a = Buffer.from(s.hostKey);
  const b = Buffer.from(data.hostKey);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
  s.touched = Date.now();
  return s;
}

export function attachLive(http: HttpServer) {
  const io = new Server(http, {
    path: '/live-socket',
    serveClient: true,          // serves /live-socket/socket.io.min.js to the pages
    maxHttpBufferSize: 16_000,  // small messages only
    cors: { origin: false },    // same-origin pages only
  });

  const broadcast = (s: Session) => io.to(room(s.code)).to(hostRoom(s.code)).emit('live:state', publicState(s));
  const sendTally = (s: Session) => io.to(hostRoom(s.code)).emit('live:tally', tally(io, s));

  // Tidy up old sessions.
  setInterval(() => {
    const now = Date.now();
    for (const [code, s] of sessions) if (now - s.touched > SESSION_TTL_MS) sessions.delete(code);
  }, 10 * 60 * 1000).unref();

  // Only a teacher signed in to ByteShaw may start or carry on a session: ByteShaw's app runner adds this
  // header to their requests (and removes it from everyone else's).
  const isTeacher = (socket: Socket) => socket.handshake.headers['x-byteshaw-teacher'] === '1';
  const NOT_TEACHER = 'Only a teacher signed in to ByteShaw can run a live session. Open these slides from ByteShaw while signed in.';

  io.on('connection', (socket: Socket) => {
    // ---------- teacher ----------
    socket.on('host:create', (data: any, cb?: Function) => {
      if (typeof cb !== 'function') return;
      if (!isTeacher(socket)) return cb({ error: NOT_TEACHER });
      if (sessions.size >= MAX_SESSIONS) return cb({ error: 'Too many live sessions right now.' });
      const s: Session = {
        code: newCode(),
        hostKey: crypto.randomBytes(16).toString('hex'),
        deck: str(data?.deck, 60) || 'deck',
        slide: 0,
        poll: null,
        votes: new Map(),
        touched: Date.now(),
      };
      sessions.set(s.code, s);
      socket.join(hostRoom(s.code));
      cb({ code: s.code, hostKey: s.hostKey, state: publicState(s) });
      sendTally(s);
    });

    // Teacher reloaded the page: rejoin the same session.
    socket.on('host:resume', (data: any, cb?: Function) => {
      const s = getHostSession(data);
      if (typeof cb !== 'function') return;
      if (!isTeacher(socket)) return cb({ error: NOT_TEACHER });
      if (!s) return cb({ error: 'Session ended' });
      socket.join(hostRoom(s.code));
      cb({ code: s.code, hostKey: s.hostKey, state: publicState(s) });
      sendTally(s);
    });

    socket.on('host:slide', (data: any) => {
      const s = getHostSession(data);
      const n = Number(data?.slide);
      if (!s || !Number.isInteger(n) || n < 0 || n > 500) return;
      s.slide = n;
      broadcast(s);
    });

    socket.on('host:poll', (data: any) => {
      const s = getHostSession(data);
      const p = data?.poll;
      if (!s || !p || !Array.isArray(p.o)) return;
      const o = p.o.slice(0, 6).map((x: unknown) => str(x, 120));
      if (o.length < 2) return;
      const a = Number.isInteger(p.a) && p.a >= 0 && p.a < o.length ? p.a : null;
      s.poll = { id: crypto.randomBytes(6).toString('hex'), q: str(p.q, 300), o, a, open: true, revealed: false };
      s.votes.clear();
      broadcast(s);
      sendTally(s);
    });

    socket.on('host:reveal', (data: any) => {
      const s = getHostSession(data);
      if (!s?.poll) return;
      s.poll.open = false;
      s.poll.revealed = true;
      broadcast(s);
      sendTally(s);
    });

    socket.on('host:close', (data: any) => {
      const s = getHostSession(data);
      if (!s) return;
      s.poll = null;
      s.votes.clear();
      broadcast(s);
      sendTally(s);
    });

    socket.on('host:end', (data: any) => {
      const s = getHostSession(data);
      if (!s) return;
      io.to(room(s.code)).emit('live:ended');
      sessions.delete(s.code);
    });

    // ---------- pupils ----------
    socket.on('pupil:join', (data: any, cb?: Function) => {
      if (typeof cb !== 'function') return;
      const code = str(data?.code, 4).toUpperCase();
      const s = isCode(code) ? sessions.get(code) : undefined;
      if (!s) return cb({ error: 'No class found with that code.' });
      for (const r of socket.rooms) if (r.startsWith('live:') && r !== room(code)) socket.leave(r);
      socket.join(room(code));
      socket.data.code = code;
      // voterId survives reconnects so a pupil keeps one vote per poll
      socket.data.voter = str(data?.voter, 40) || socket.id;
      cb({ state: publicState(s) });
      sendTally(s);
    });

    socket.on('pupil:vote', (data: any) => {
      const code = socket.data.code as string | undefined;
      const s = code ? sessions.get(code) : undefined;
      const choice = Number(data?.choice);
      if (!s?.poll || !s.poll.open || data?.pollId !== s.poll.id) return;
      if (!Number.isInteger(choice) || choice < 0 || choice >= s.poll.o.length) return;
      s.votes.set(socket.data.voter, choice);
      socket.emit('live:voted', { pollId: s.poll.id, choice });
      sendTally(s);
    });

    socket.on('disconnect', () => {
      const code = socket.data.code as string | undefined;
      const s = code ? sessions.get(code) : undefined;
      if (s) sendTally(s);
    });
  });

  return io;
}
