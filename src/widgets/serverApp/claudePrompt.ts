/** Instructions to paste into Claude when asking it to make an app for the Server app widget. */
export const CLAUDE_PROMPT = `Build this as a ByteShaw "Server app": a small Node.js web app that I will zip and upload. Follow these rules exactly.

WHAT TO GIVE ME
- A folder of files, each with its path and full contents, which I will zip as it is. Keep it small.
- Either a start file (server.js, server.mjs or server.ts) that creates the web server, or no start file and a module that exports a function named attach…(server), e.g. attachLive(server). Without a start file, ByteShaw serves every file in the zip as a website, opens the only .html page (or index.html) at the home address, and calls each attach…(server) with its HTTP server.
- Pages, scripts, styles, pictures and fonts go in the zip next to the server code (or in a public/ folder served with express.static).

WHERE IT RUNS
- Node.js 24. TypeScript (.ts) runs directly: use only type annotations (no enums or namespaces), and write import paths with the .ts extension.
- Only these packages are available: express, socket.io, ws, plus Node's built-in modules. No npm install happens.
- Listen on process.env.PORT (any port number works, but use that one).
- The app is served under a sub-path (e.g. /apps/<id>/) and shown in a frame on a ByteShaw lesson page, and in a full window. Prefer relative links (href="style.css", src="play.js"). Root links like /socket.io/socket.io.js, fetch('/api/...'), new WebSocket and io() also work.
- One copy of the app runs for everyone, so keep each class separate with a join code (e.g. 4 letters with no I or O, or 6 digits). Protect teacher-only actions with a secret host key, and keep it in sessionStorage so a reload can resume the session.
- Everything is in memory: no database. The app can only write inside its own folder, can't start other programs, and has no secret settings. It restarts after 20 quiet minutes or a new upload, so state may vanish. Tidy up old sessions with a timer.
- Pupils' connections can drop: on reconnect, rejoin automatically (Socket.IO's 'connect' event).

ONLY TEACHERS RUN SESSIONS
- Only a teacher signed in to ByteShaw may start a live session, resume one, or use teacher mode. ByteShaw's app runner tells the server with the request header x-byteshaw-teacher: 1 (it removes that header from everyone else's requests, so pupils can't fake it). It is on the page request and on the app's own fetch, XHR, WebSocket and Socket.IO connections.
- On the server, refuse "create/start session" and "resume session" unless that header is "1": with Socket.IO, socket.handshake.headers['x-byteshaw-teacher'] === '1'; with ws, read req.headers in wss.on('connection', (ws, req) => …); with express, req.get('x-byteshaw-teacher'). Send back a clear message, e.g. "Only a teacher signed in to ByteShaw can run this."
- In the browser, window.BYTESHAW_TEACHER is true for a teacher: hide or disable teacher buttons and "Teacher?" links when it is false. It is only a hint; the server check is what counts.

SAFETY AND PRIVACY (UK school, public site, no pupil accounts)
- Don't ask for or store personal details. If pupils need names, give random friendly names (e.g. "Brave Otter") by default, or check typed names against a list of rude words. Let the teacher remove or rename a player.
- Check every message on the server: types, lengths, allowed values, rate of messages. Never trust the browser.
- Never put answers in what pupils receive until the teacher reveals them.

NO OTHER WEBSITES
- Visitors' browsers must not contact any other site: no CDNs, no Google Fonts, no analytics, no external images.
- Socket.IO's browser script comes from the app's own server (socket.io/socket.io.js). Put fonts in the zip as .woff2 files with @font-face, or use system fonts.

LOOK AND FEEL
- UK English. Readable from the back of a classroom on the teacher's screen, and works on phones for pupils.
- Responsive, accessible (labels, focus outlines, contrast), and no browser alert/confirm/prompt pop-ups: show messages on the page.`;
