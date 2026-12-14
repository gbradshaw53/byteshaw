import { spawn, type ChildProcess } from 'child_process';
import crypto from 'crypto';
import fs from 'fs';
import path from 'path';
import { LOCAL_APPS_DIR } from './serverAppStore';

/**
 * Where visitors' browsers reach the app runner. On Cloud Run: APPS_URL (the byteshaw-apps service's
 * address). When developing: a runner this server starts itself on APPS_PORT (3002).
 */
const devPort = () => Number(process.env.APPS_PORT || 3002);
let devStarted = false;

export function appsUrl(): string {
  const url = (process.env.APPS_URL || '').trim().replace(/\/+$/, '');
  if (url) return url;
  return devStarted ? `http://localhost:${devPort()}` : '';
}

/** Development only: runs apps-runner/runner.mjs alongside the dev server (it stops when this server does). */
export function startDevAppsRunner() {
  if (process.env.APPS_URL) return;
  const dir = path.join(process.cwd(), 'apps-runner');
  if (!fs.existsSync(path.join(dir, 'node_modules'))) {
    console.warn('[Apps] Server apps are off: run "npm install" in apps-runner/ to turn them on.');
    return;
  }
  // Teacher passes (serverAppTeacher.ts): this server signs them, the runner checks them.
  if (!process.env.APPS_TEACHER_KEY) process.env.APPS_TEACHER_KEY = crypto.randomBytes(32).toString('base64url');
  const env: NodeJS.ProcessEnv = { ...process.env, PORT: String(devPort()), NODE_ENV: 'development' };
  if (!process.env.SERVER_APPS_BUCKET) env.SERVER_APPS_DIR = LOCAL_APPS_DIR;
  const child: ChildProcess = spawn(process.execPath, ['runner.mjs'], { cwd: dir, env, stdio: 'inherit', windowsHide: true });
  devStarted = true;
  child.on('exit', (code) => {
    devStarted = false;
    console.warn(`[Apps] The app runner stopped (${code}).`);
  });
  const stop = () => child.exitCode === null && child.kill();
  process.on('exit', stop);
  for (const signal of ['SIGINT', 'SIGTERM'] as const) process.on(signal, () => { stop(); process.exit(0); });
}
