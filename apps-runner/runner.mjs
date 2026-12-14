// ByteShaw app runner. Serves each uploaded server app at /apps/<widget id>/ and passes requests (and
// WebSocket connections) to the app's own process (appProcess.mjs). Runs as its own Cloud Run service
// (byteshaw-apps, London) with no access to ByteShaw's data; locally, ByteShaw's dev server starts it.
import http from 'node:http';
import net from 'node:net';
import { AppError, ensureApp, runningCount, stopAll } from './appProcess.mjs';
import { APP_ID, storeDescription } from './appStore.mjs';
import { PASS_PARAM, TEACHER_HEADER, hasTeacherKey, takePass } from './teacher.mjs';

const PORT = Number(process.env.PORT || 3002);
const PREFIX = /^\/apps\/([A-Za-z0-9_-]{1,80})(\/.*)?$/;
const MAX_HTML = 10 * 1024 * 1024;

/**
 * Put into every HTML page: requests the page makes to "/..." go to its own app's "/apps/<id>/...".
 * A teacher pass in the address (?byteshaw_teacher=…) is kept for this tab (sessionStorage; "=0" forgets it), taken out of
 * the address bar and added to the page's requests to its app (fetch, XHR, WebSocket, EventSource, links),
 * so the app's server knows the teacher; window.BYTESHAW_TEACHER is true when this tab has a pass (a hint
 * for showing teacher buttons: the app's server must still check the x-byteshaw-teacher header).
 */
function frameScript(base) {
  return `<script>(()=>{const B=${JSON.stringify(base)},N=${JSON.stringify(PASS_PARAM)},K="byteshaw:teacher:"+B;let T=null;try{const q=new URLSearchParams(location.search),t=q.get(N);if(t!==null){if(t&&t!=="0")sessionStorage.setItem(K,t);else sessionStorage.removeItem(K);q.delete(N);const s=q.toString();history.replaceState(history.state,"",location.pathname+(s?"?"+s:"")+location.hash)}T=sessionStorage.getItem(K);const e=T&&Number(T.split(".")[0]);if(T&&!(e>Date.now())){sessionStorage.removeItem(K);T=null}}catch(e){}window.BYTESHAW_TEACHER=!!T;const fix=u=>{try{const x=new URL(String(u),location.href);if(x.host!==location.host)return u;if(x.pathname!==B&&!x.pathname.startsWith(B+"/"))x.pathname=B+x.pathname;if(T)x.searchParams.set(N,T);return x.toString()}catch(e){}return u};const W=window.WebSocket;if(W){const P=function(u,p){return p===undefined?new W(fix(u)):new W(fix(u),p)};P.prototype=W.prototype;Object.assign(P,{CONNECTING:0,OPEN:1,CLOSING:2,CLOSED:3});window.WebSocket=P}const F=window.fetch;if(F)window.fetch=(i,o)=>F(typeof i==="string"||i instanceof URL?fix(i):i,o);const O=XMLHttpRequest.prototype.open;XMLHttpRequest.prototype.open=function(m,u,...r){return O.call(this,m,fix(u),...r)};const E=window.EventSource;if(E){const S=function(u,o){return new E(fix(u),o)};S.prototype=E.prototype;window.EventSource=S}if(T)document.addEventListener("click",ev=>{const a=ev.target&&ev.target.closest&&ev.target.closest("a[href]");if(a&&!a.hasAttribute("download")){const h=a.getAttribute("href");if(h&&!h.startsWith("#")&&!/^(javascript|mailto|tel):/i.test(h))a.href=fix(a.href)}},true)})();</script>`;
}

const escapeHtml = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);

function errorPage(res, status, message, output = []) {
  if (res.headersSent) return res.end();
  const log = output.length ? `<p>Last lines the app printed:</p><pre>${escapeHtml(output.slice(-30).join('\n'))}</pre>` : '';
  res.writeHead(status, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' });
  res.end(`<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Server app</title>
<style>body{font:15px/1.5 system-ui,sans-serif;margin:0;padding:24px;color:#1f2937;background:#f8fafc}pre{background:#0f172a;color:#e2e8f0;padding:12px;border-radius:8px;overflow:auto;font-size:12px}</style>
<h2 style="margin-top:0">${escapeHtml(message)}</h2>${log}`);
}

/** Which app a request is for, and the path to give it: from "/apps/<id>/..." or, for "/x" links in an app's page, its Referer. */
function route(req) {
  const url = new URL(req.url, 'http://runner');
  const m = PREFIX.exec(url.pathname);
  if (m) return { id: m[1], rest: m[2] ? m[2] + url.search : null, prefixed: true };
  const referer = req.headers.referer;
  if (!referer) return null;
  try {
    const r = new URL(referer);
    const rm = PREFIX.exec(r.pathname);
    if (rm && r.host === req.headers.host) return { id: rm[1], rest: req.url, prefixed: false };
  } catch {
    /* not a URL */
  }
  return null;
}

function forwardedHeaders(req, base, teacher) {
  const headers = { ...req.headers };
  // Only the runner says who the teacher is.
  delete headers[TEACHER_HEADER];
  if (teacher) headers[TEACHER_HEADER] = '1';
  headers['accept-encoding'] = 'identity';
  headers['x-forwarded-prefix'] = base;
  headers['x-forwarded-proto'] = req.headers['x-forwarded-proto'] || 'http';
  headers['x-forwarded-host'] = req.headers.host || '';
  return headers;
}

async function handle(req, res) {
  if (req.url === '/healthz') return res.end('ok');
  const r = route(req);
  if (!r) {
    if (req.url === '/' || req.url === '') {
      res.writeHead(200, { 'Content-Type': 'text/plain; charset=utf-8' });
      return res.end(`ByteShaw app runner. ${runningCount()} app(s) running.`);
    }
    return errorPage(res, 404, 'Not found.');
  }
  const base = `/apps/${r.id}`;
  // "/apps/<id>" → "/apps/<id>/", so the app's relative links work.
  if (r.rest === null) {
    res.writeHead(301, { Location: `${base}/${new URL(req.url, 'http://runner').search}` });
    return res.end();
  }
  // A page opened at "/x" from inside an app: send the browser to "/apps/<id>/x" so its own links work too.
  if (!r.prefixed && req.headers['sec-fetch-mode'] === 'navigate') {
    res.writeHead(307, { Location: base + r.rest });
    return res.end();
  }

  let app;
  try {
    app = await ensureApp(r.id);
  } catch (err) {
    if (err instanceof AppError) return errorPage(res, err.status, err.message, err.output);
    console.error('[runner]', err);
    return errorPage(res, 500, 'The app couldn’t be started.');
  }
  app.lastUsed = Date.now();
  const { path, teacher } = takePass(r.id, r.rest);

  const upstream = http.request(
    { host: '127.0.0.1', port: app.port, method: req.method, path, headers: forwardedHeaders(req, base, teacher) },
    (up) => {
      const headers = { ...up.headers };
      delete headers['x-frame-options'];
      const loc = headers.location;
      if (typeof loc === 'string' && loc.startsWith('/') && !loc.startsWith('//') && !loc.startsWith(`${base}/`)) headers.location = base + loc;
      const type = String(headers['content-type'] || '');
      if (!type.includes('text/html') || req.method === 'HEAD') {
        res.writeHead(up.statusCode || 502, headers);
        return up.pipe(res);
      }
      const chunks = [];
      let size = 0;
      up.on('data', (c) => {
        size += c.length;
        if (size <= MAX_HTML) chunks.push(c);
      });
      up.on('end', () => {
        let html = Buffer.concat(chunks).toString('utf8');
        const script = frameScript(base);
        const head = /<head[^>]*>/i.exec(html);
        html = head ? html.slice(0, head.index + head[0].length) + script + html.slice(head.index + head[0].length) : script + html;
        delete headers['content-length'];
        delete headers['transfer-encoding'];
        headers['content-length'] = Buffer.byteLength(html);
        res.writeHead(up.statusCode || 200, headers);
        res.end(html);
      });
      up.on('error', () => res.destroy());
    },
  );
  upstream.on('error', () => errorPage(res, 502, 'The app didn’t answer.', app.output));
  req.pipe(upstream);
}

/** WebSocket (and other upgraded) connections: joined straight to the app's process. */
async function handleUpgrade(req, socket, head) {
  socket.on('error', () => socket.destroy());
  const r = route(req);
  if (!r || r.rest === null || !APP_ID.test(r.id)) return socket.end('HTTP/1.1 404 Not Found\r\n\r\n');
  let app;
  try {
    app = await ensureApp(r.id);
  } catch {
    return socket.end('HTTP/1.1 502 Bad Gateway\r\n\r\n');
  }
  const upstream = net.connect(app.port, '127.0.0.1');
  let open = true;
  app.sockets++;
  const close = () => {
    if (!open) return;
    open = false;
    app.sockets--;
    app.lastUsed = Date.now();
    socket.destroy();
    upstream.destroy();
  };
  upstream.on('connect', () => {
    const { path, teacher } = takePass(r.id, r.rest);
    const headers = forwardedHeaders(req, `/apps/${r.id}`, teacher);
    delete headers['accept-encoding'];
    let text = `${req.method} ${path} HTTP/1.1\r\n`;
    for (const [k, v] of Object.entries(headers)) for (const one of Array.isArray(v) ? v : [v]) text += `${k}: ${one}\r\n`;
    upstream.write(`${text}\r\n`);
    if (head?.length) upstream.write(head);
    socket.pipe(upstream).pipe(socket);
  });
  upstream.on('error', close);
  upstream.on('close', close);
  socket.on('close', close);
}

const server = http.createServer((req, res) => {
  handle(req, res).catch((err) => {
    console.error('[runner]', err);
    errorPage(res, 500, 'Something went wrong in the app runner.');
  });
});
server.on('upgrade', (req, socket, head) => {
  handleUpgrade(req, socket, head).catch(() => socket.destroy());
});
// Long-lived connections (live quizzes) are normal here.
server.keepAliveTimeout = 65_000;
server.headersTimeout = 70_000;
server.requestTimeout = 0;

server.listen(PORT, () => console.log(`[runner] ByteShaw app runner on port ${PORT}; apps from ${storeDescription()}${hasTeacherKey() ? '' : '; no APPS_TEACHER_KEY, so nobody can be the teacher'}`));

for (const signal of ['SIGTERM', 'SIGINT']) {
  process.on(signal, () => {
    stopAll();
    server.close();
    setTimeout(() => process.exit(0), 500).unref();
  });
}
