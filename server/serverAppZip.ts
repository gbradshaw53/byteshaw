import crypto from 'crypto';
import fs from 'fs/promises';
import path from 'path';
import JSZip from 'jszip';

/** Checks an uploaded server app (a .zip, or one .js file) and finds the file that starts it. */

export class AppZipError extends Error {}

const MAX_FILES = 3000;
const MAX_UNZIPPED = 150 * 1024 * 1024;
const START_FILES = ['server.js', 'index.js', 'app.js', 'main.js', 'server.mjs', 'index.mjs', 'app.mjs', 'server.cjs', 'index.cjs', 'server.ts', 'index.ts', 'app.ts'];

export interface CheckedApp {
  zip: Buffer;
  version: string;
  entry: string;
  root: string;
  fileCount: number;
  size: number;
  /** Things to fix that don't stop the upload (e.g. pages that load files from other websites). */
  warnings: string[];
}

function safe(name: string): string | null {
  const clean = name.replace(/\\/g, '/');
  if (!clean || clean.startsWith('/') || /^[A-Za-z]:/.test(clean)) return null;
  const parts = clean.split('/').filter(Boolean);
  if (parts.some((p) => p === '..' || p === '.')) return null;
  return parts.join('/');
}

function findEntry(names: Set<string>, packageJson: string | null): string | null {
  if (packageJson) {
    try {
      const pkg = JSON.parse(packageJson) as { main?: unknown; scripts?: { start?: unknown } };
      const start = typeof pkg.scripts?.start === 'string' ? /^node\s+(?:--\S+\s+)*([^\s&|;]+)/.exec(pkg.scripts.start)?.[1] : undefined;
      for (const candidate of [start, typeof pkg.main === 'string' ? pkg.main : undefined]) {
        const c = candidate && safe(candidate);
        if (!c) continue;
        if (names.has(c)) return c;
        for (const ext of ['js', 'ts', 'mjs']) if (names.has(`${c}.${ext}`)) return `${c}.${ext}`;
        if (names.has(`${c}/index.js`)) return `${c}/index.js`;
      }
    } catch {
      throw new AppZipError('package.json isn’t valid JSON.');
    }
  }
  return START_FILES.find((f) => names.has(f)) ?? null;
}

/** A single .js/.ts file becomes a zip with it as server.<ext>. (.ts runs as is: Node strips the types.) */
async function wrapScript(bytes: Buffer, filename: string): Promise<Buffer> {
  const zip = new JSZip();
  const ext = /\.((?:c|m)?(?:js|ts))$/i.exec(filename)?.[1].toLowerCase() ?? 'js';
  zip.file(`server.${ext}`, bytes);
  return zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
}

export async function checkApp(bytes: Buffer, filename: string): Promise<CheckedApp> {
  const isZip = bytes.length > 4 && bytes[0] === 0x50 && bytes[1] === 0x4b;
  if (!isZip && !/\.(c|m)?(js|ts)$/i.test(filename)) throw new AppZipError('Upload a .zip of the app’s folder, or a single .js or .ts file.');
  const zipBytes = isZip ? bytes : await wrapScript(bytes, filename);
  let zip: JSZip;
  try {
    zip = await JSZip.loadAsync(zipBytes);
  } catch {
    throw new AppZipError('That .zip couldn’t be opened.');
  }
  const files = Object.values(zip.files).filter((f) => !f.dir);
  if (files.length > MAX_FILES) throw new AppZipError(`The app has more than ${MAX_FILES} files.`);
  let total = 0;
  const names: string[] = [];
  for (const f of files) {
    const name = safe(f.name);
    if (!name) throw new AppZipError(`The zip has a file with an unsafe name (“${f.name.slice(0, 60)}”).`);
    if (name.startsWith('__MACOSX/') || name.endsWith('.DS_Store')) continue;
    total += (f as unknown as { _data?: { uncompressedSize?: number } })._data?.uncompressedSize ?? 0;
    names.push(name);
  }
  if (total > MAX_UNZIPPED) throw new AppZipError('The app is too big once unzipped (over 150 MB).');
  if (!names.length) throw new AppZipError('The zip is empty.');

  // A zip of a folder ("live-quiz/server.js"): use what's inside the folder.
  const tops = new Set(names.map((n) => (n.includes('/') ? n.split('/')[0] : '')));
  const root = tops.size === 1 && !tops.has('') ? [...tops][0] : '';
  const inside = new Set(root ? names.map((n) => n.slice(root.length + 1)) : names);
  const pkgFile = zip.file(root ? `${root}/package.json` : 'package.json');
  let entry = findEntry(inside, pkgFile ? await pkgFile.async('string') : null);
  let finalZip = zipBytes;
  if (!entry) {
    // No start file: if there are pages and/or modules with attach…(server) functions, ByteShaw starts them.
    const made = await makeStarter(zip, root, [...inside], !!pkgFile);
    if (!made) throw new AppZipError('Couldn’t find the file that starts the app. Add server.js (or .ts), give package.json a "start" script, or include a module that exports an attach…(server) function, like attachLive.');
    entry = STARTER;
    finalZip = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
    inside.add(STARTER);
  }
  const warnings = await thirdPartyWarnings(zip, root, [...inside]);

  return {
    zip: finalZip,
    version: crypto.createHash('sha256').update(finalZip).digest('hex').slice(0, 32),
    entry,
    root,
    fileCount: inside.size,
    size: total,
    warnings,
  };
}

const STARTER = 'byteshaw-start.mjs';
const MODULE_FILE = /^[^/]+\.(?:js|mjs|cjs|ts|mts)$/i;
const ATTACH = /export\s+(?:async\s+)?(?:function\s+|const\s+|let\s+)(attach\w*)/g;

/**
 * Writes byteshaw-start.mjs for an upload without a start file: it serves the files as a website (a single
 * .html page opens at the home address), and passes the web server to every attach…(server) function the
 * top-level modules export (e.g. liveSocket.ts's attachLive). Returns false when there's nothing to start.
 */
async function makeStarter(zip: JSZip, root: string, files: string[], hasPackage: boolean): Promise<boolean> {
  const at = (name: string) => (root ? `${root}/${name}` : name);
  const modules: { file: string; names: string[]; esm: boolean }[] = [];
  for (const file of files.filter((f) => MODULE_FILE.test(f))) {
    const text = await zip.file(at(file))!.async('string');
    const names = [...text.matchAll(ATTACH)].map((m) => m[1]);
    if (names.length) modules.push({ file, names: [...new Set(names)], esm: /^\s*(import|export)\s/m.test(text) });
  }
  const pages = files.filter((f) => /\.html?$/i.test(f));
  if (!modules.length && !pages.length) return false;
  const home = files.includes('index.html') ? '' : pages.length === 1 ? pages[0] : '';
  const hidden = modules.map((m) => `/${m.file}`);
  const code = `// Made by ByteShaw: this upload had no start file. Serves the files as a website and starts each attach…(server).
import http from 'node:http';
import { fileURLToPath } from 'node:url';
import express from 'express';

const here = fileURLToPath(new URL('.', import.meta.url));
const app = express();
const serverFiles = new Set(${JSON.stringify(['/' + STARTER, ...hidden, '/package.json'])});
app.use((req, res, next) => (serverFiles.has(decodeURIComponent(req.path)) ? res.status(404).end() : next()));
${home ? `app.get('/', (req, res) => res.sendFile(${JSON.stringify(home)}, { root: here }));\n` : ''}app.use(express.static(here, { extensions: ['html'] }));

const server = http.createServer(app);
${modules.map((m, i) => `const m${i} = await import('./${m.file}');\n${m.names.map((n) => `if (typeof m${i}.${n} === 'function') await m${i}.${n}(server);`).join('\n')}`).join('\n')}
server.listen(process.env.PORT || 3000, () => console.log('App ready'));
`;
  zip.file(at(STARTER), code);
  // Modules written with import/export need "type": "module" (only when the upload has no package.json).
  if (!hasPackage && modules.some((m) => m.esm)) zip.file(at('package.json'), '{ "private": true, "type": "module" }\n');
  return true;
}

/** Pages that load fonts or scripts from other websites: visitors' browsers would contact them. */
async function thirdPartyWarnings(zip: JSZip, root: string, files: string[]): Promise<string[]> {
  const out: string[] = [];
  for (const file of files.filter((f) => /\.(html?|css)$/i.test(f)).slice(0, 200)) {
    const entry = zip.file(root ? `${root}/${file}` : file);
    if (!entry) continue;
    const text = await entry.async('string');
    const hosts = new Set([...text.matchAll(/(?:src|href)\s*=\s*["']https?:\/\/([^/"']+)/gi), ...text.matchAll(/url\(\s*["']?https?:\/\/([^/"')]+)/gi)].map((m) => m[1].toLowerCase()));
    if (hosts.size) out.push(`${file} loads files from ${[...hosts].slice(0, 4).join(', ')}: visitors’ browsers will contact ${hosts.size === 1 ? 'that site' : 'those sites'}. Put the files in the zip instead.`);
  }
  return out;
}

/** The built-in examples (apps-runner/examples/<name>), zipped. */
export const EXAMPLES = ['live-quiz', 'live-lesson', 'live-whiteboard'] as const;

export async function exampleZip(name: string): Promise<Buffer | null> {
  if (!(EXAMPLES as readonly string[]).includes(name)) return null;
  const base = path.join(process.cwd(), 'apps-runner', 'examples', name);
  const zip = new JSZip();
  async function add(dir: string, rel: string) {
    for (const entry of await fs.readdir(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) await add(full, `${rel}${entry.name}/`);
      else zip.file(`${name}/${rel}${entry.name}`, await fs.readFile(full));
    }
  }
  try {
    await add(base, '');
  } catch {
    return null;
  }
  return zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
}
