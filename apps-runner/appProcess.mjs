// Starts, keeps and stops the apps. Each app runs in its own Node process with Node's permission model:
// it can read only its own folder and the runner's shared packages, write only its own folder, and can't
// start other programs, workers or native add-ons. It gets no settings or secrets (only PORT and BASE_PATH),
// keeps everything in memory, and is stopped after IDLE_MINUTES with no visitors.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { currentOf, extractTo, safeRelative } from './appStore.mjs';

const RUNNER_DIR = path.dirname(fileURLToPath(import.meta.url));
const APPS_DIR = path.join(RUNNER_DIR, 'apps');
const SHIM = path.join(RUNNER_DIR, 'listen-shim.mjs');
const IDLE_MINUTES = Number(process.env.APP_IDLE_MINUTES || 20);
const MAX_RUNNING = Number(process.env.MAX_RUNNING_APPS || 12);
const MEMORY_MB = Number(process.env.APP_MEMORY_MB || 192);
const START_SECONDS = 20;
const OUTPUT_LINES = 60;

const [major, minor] = process.versions.node.split('.').map(Number);
const PERMISSION_FLAG = major > 22 || (major === 22 && minor >= 13) ? '--permission' : '--experimental-permission';

export class AppError extends Error {
  constructor(message, status = 502, output = []) {
    super(message);
    this.status = status;
    this.output = output;
  }
}

/** id → { id, version, port, child, ready, lastUsed, sockets, output, stopped } */
const running = new Map();
/** id → { at, version, output, message }: the last crash, so a broken app isn't restarted on every request. */
const crashes = new Map();
/** id → { at, value }: current.json, re-read at most every few seconds. */
const currents = new Map();

async function cachedCurrent(id) {
  const hit = currents.get(id);
  if (hit && Date.now() - hit.at < 5000) return hit.value;
  const value = await currentOf(id);
  currents.set(id, { at: Date.now(), value });
  return value;
}

function freePort() {
  return new Promise((resolve, reject) => {
    const s = net.createServer();
    s.once('error', reject);
    s.listen(0, '127.0.0.1', () => {
      const { port } = s.address();
      s.close(() => resolve(port));
    });
  });
}

function waitForPort(app) {
  const deadline = Date.now() + START_SECONDS * 1000;
  return new Promise((resolve, reject) => {
    const attempt = () => {
      if (app.stopped) return reject(new AppError('The app stopped while starting.', 502, app.output));
      const s = net.connect(app.port, '127.0.0.1');
      s.once('connect', () => {
        s.destroy();
        resolve(app);
      });
      s.once('error', () => {
        s.destroy();
        if (Date.now() > deadline) reject(new AppError(`The app didn’t start listening within ${START_SECONDS} seconds.`, 504, app.output));
        else setTimeout(attempt, 150);
      });
    };
    attempt();
  });
}

function keepOutput(app, chunk) {
  const lines = chunk.toString('utf8').split(/\r?\n/).filter(Boolean);
  for (const line of lines) {
    app.output.push(line.slice(0, 500));
    console.log(`[app ${app.id}] ${line.slice(0, 500)}`);
  }
  if (app.output.length > OUTPUT_LINES) app.output.splice(0, app.output.length - OUTPUT_LINES);
}

export function stopApp(app, why) {
  if (app.stopped) return;
  app.stopped = true;
  if (running.get(app.id) === app) running.delete(app.id);
  console.log(`[runner] Stopping app ${app.id} (${why})`);
  app.child.kill('SIGTERM');
  setTimeout(() => app.child.exitCode === null && app.child.kill('SIGKILL'), 3000).unref();
}

/** Makes room for one more app by stopping the least recently used one without open connections. */
function makeRoom() {
  if (running.size < MAX_RUNNING) return;
  const idle = [...running.values()].filter((a) => a.sockets === 0).sort((a, b) => a.lastUsed - b.lastUsed);
  if (idle[0]) stopApp(idle[0], 'making room');
}

async function start(id, current) {
  // Apps without a package.json of their own are CommonJS (not the runner's own "type": "module").
  const neutral = path.join(APPS_DIR, 'package.json');
  if (!fs.existsSync(neutral)) {
    fs.mkdirSync(APPS_DIR, { recursive: true });
    fs.writeFileSync(neutral, '{ "private": true }\n');
  }
  const dir = path.join(APPS_DIR, id, current.version);
  const marker = path.join(dir, '.byteshaw-ready');
  if (!fs.existsSync(marker)) {
    await extractTo(id, current, dir);
    fs.writeFileSync(marker, new Date().toISOString());
  }
  // Older versions of this app aren't needed any more.
  for (const old of fs.readdirSync(path.join(APPS_DIR, id))) {
    if (old !== current.version) fs.rmSync(path.join(APPS_DIR, id, old), { recursive: true, force: true });
  }
  const entry = safeRelative(current.entry);
  if (!entry || !fs.existsSync(path.join(dir, ...entry.split('/')))) throw new AppError(`The app’s start file “${current.entry}” is missing.`);

  makeRoom();
  const port = await freePort();
  const env = { PORT: String(port), BASE_PATH: `/apps/${id}`, NODE_ENV: 'production', HOME: dir, TZ: 'Europe/London' };
  // Windows needs these for networking (only matters when developing on a Windows PC).
  for (const key of ['SystemRoot', 'SYSTEMROOT', 'windir']) if (process.env[key]) env[key] = process.env[key];
  const child = spawn(
    process.execPath,
    [
      PERMISSION_FLAG,
      // Its own folder, the shared packages and the start-up shim: not other apps' folders.
      `--allow-fs-read=${dir}`,
      `--allow-fs-read=${path.join(RUNNER_DIR, 'node_modules')}`,
      `--allow-fs-read=${SHIM}`,
      `--allow-fs-read=${path.join(APPS_DIR, 'package.json')}`,
      `--allow-fs-write=${dir}`,
      `--max-old-space-size=${MEMORY_MB}`,
      '--import',
      pathToFileURL(SHIM).href,
      path.join(dir, ...entry.split('/')),
    ],
    { cwd: dir, env, stdio: ['ignore', 'pipe', 'pipe'], windowsHide: true },
  );
  const app = { id, version: current.version, port, child, lastUsed: Date.now(), sockets: 0, output: [], stopped: false };
  child.stdout.on('data', (c) => keepOutput(app, c));
  child.stderr.on('data', (c) => keepOutput(app, c));
  child.on('exit', (code, signal) => {
    const wasStopped = app.stopped;
    app.stopped = true;
    if (running.get(id) === app) running.delete(id);
    if (!wasStopped) {
      console.log(`[runner] App ${id} exited (${signal ?? code})`);
      crashes.set(id, { at: Date.now(), version: app.version, output: [...app.output], message: `The app stopped (exit ${signal ?? code}).` });
    }
  });
  app.ready = waitForPort(app);
  running.set(id, app);
  console.log(`[runner] Started app ${id} version ${current.version.slice(0, 8)} on port ${port}`);
  return app;
}

/** The running app for this id, starting (or updating) it first. */
export async function ensureApp(id) {
  const current = await cachedCurrent(id);
  if (!current) throw new AppError('No server app has been uploaded for this widget yet.', 404);
  let app = running.get(id);
  if (app && app.version !== current.version) {
    stopApp(app, 'new version uploaded');
    app = undefined;
  }
  if (!app) {
    const crash = crashes.get(id);
    if (crash && crash.version === current.version && Date.now() - crash.at < 10_000) {
      throw new AppError(crash.message, 502, crash.output);
    }
    crashes.delete(id);
    app = await start(id, current);
  }
  app.lastUsed = Date.now();
  try {
    return await app.ready;
  } catch (err) {
    stopApp(app, 'failed to start');
    throw err;
  }
}

export function runningCount() {
  return running.size;
}

setInterval(() => {
  const limit = Date.now() - IDLE_MINUTES * 60_000;
  for (const app of running.values()) if (app.sockets === 0 && app.lastUsed < limit) stopApp(app, 'idle');
}, 60_000).unref();

export function stopAll() {
  for (const app of running.values()) stopApp(app, 'runner stopping');
}
