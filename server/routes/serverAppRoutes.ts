import express, { Router, type NextFunction, type Request, type Response } from 'express';
import { requireAdmin } from '../auth';
import { removeApp, saveApp, serverAppsProblem } from '../serverAppStore';
import { AppZipError, checkApp, exampleZip, type CheckedApp } from '../serverAppZip';
import { appsUrl } from '../devAppsRunner';

/**
 * Server apps (the "Server app" widget): admins upload Node.js code, which ByteShaw's app runner
 * (apps-runner/, its own service) runs at <APPS_URL>/apps/<widget id>/. Uploading puts it live at once.
 */
export const serverAppRouter = Router();

const WIDGET_ID = /^[A-Za-z0-9_-]{1,80}$/;
const MAX_BYTES = 25 * 1024 * 1024;

type Handler = (req: Request, res: Response, next: NextFunction) => Promise<unknown>;
const wrap = (fn: Handler) => (req: Request, res: Response, next: NextFunction) =>
  fn(req, res, next).catch((err) => {
    if (err instanceof AppZipError) return res.status(400).json({ error: err.message });
    console.error('[server-apps]', err);
    if (!res.headersSent) res.status(500).json({ error: 'The app couldn’t be saved.' });
  });

/** GET /api/server-apps/config: where the runner is ('' when it isn't set up). */
serverAppRouter.get('/server-apps/config', (_req, res) => {
  res.setHeader('Cache-Control', 'no-cache');
  res.json({ url: appsUrl(), problem: serverAppsProblem() });
});

/** GET /api/server-apps/examples/<name>.zip: a built-in example to download and change. */
serverAppRouter.get(
  '/server-apps/examples/:name.zip',
  wrap(async (req, res) => {
    const zip = await exampleZip(req.params.name);
    if (!zip) return res.status(404).json({ error: 'No such example.' });
    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', `attachment; filename="${req.params.name}.zip"`);
    res.send(zip);
  }),
);

async function store(id: string, app: CheckedApp, res: Response) {
  const uploadedAt = new Date().toISOString();
  await saveApp(id, app.zip, { version: app.version, entry: app.entry, root: app.root, uploadedAt });
  res.status(201).json({ version: app.version, entry: app.entry, fileCount: app.fileCount, size: app.size, uploadedAt, warnings: app.warnings });
}

function checkWidget(req: Request, res: Response): string | null {
  const problem = serverAppsProblem();
  if (problem) {
    res.status(503).json({ error: `Server apps aren’t set up yet: ${problem}` });
    return null;
  }
  const id = req.params.id;
  if (!WIDGET_ID.test(id)) {
    res.status(400).json({ error: 'That isn’t a valid widget id.' });
    return null;
  }
  return id;
}

/** POST /api/server-apps/<widget id>?name=<file name>: body is a .zip (or one .js/.ts file). */
serverAppRouter.post(
  '/server-apps/:id',
  requireAdmin,
  express.raw({ type: () => true, limit: MAX_BYTES }),
  wrap(async (req, res) => {
    const id = checkWidget(req, res);
    if (!id) return;
    const body = req.body as Buffer;
    if (!Buffer.isBuffer(body) || !body.length) return res.status(400).json({ error: 'The file is empty.' });
    const name = typeof req.query.name === 'string' ? req.query.name.slice(0, 200) : 'app.zip';
    await store(id, await checkApp(body, name), res);
  }),
);

/** POST /api/server-apps/<widget id>/example/<name>: start from a built-in example. */
serverAppRouter.post(
  '/server-apps/:id/example/:name',
  requireAdmin,
  wrap(async (req, res) => {
    const id = checkWidget(req, res);
    if (!id) return;
    const zip = await exampleZip(req.params.name);
    if (!zip) return res.status(404).json({ error: 'No such example.' });
    await store(id, await checkApp(zip, `${req.params.name}.zip`), res);
  }),
);

/** DELETE /api/server-apps/<widget id>: takes the app offline and removes its code. */
serverAppRouter.delete(
  '/server-apps/:id',
  requireAdmin,
  wrap(async (req, res) => {
    const id = checkWidget(req, res);
    if (!id) return;
    await removeApp(id);
    res.json({ ok: true });
  }),
);
