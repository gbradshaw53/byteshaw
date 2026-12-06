import express, { Router, type NextFunction, type Request, type Response } from 'express';
import { getBucket, uploadsProblem } from '../fileStorage';
import { requireAdmin } from '../auth';
import { MAX_UPLOAD_BYTES, isValidUploadPath, uploadTypeOf, uploadUrl } from '../../src/content/uploads';

/**
 * File uploads (CompshawV7-style). Admins upload, list and delete under
 * /api/uploads; anyone can read a file at /uploads/<path>.
 */
export const uploadRouter = Router();
export const uploadServeRouter = Router();

type Handler = (req: Request, res: Response, next: NextFunction) => Promise<unknown>;
const wrap = (fn: Handler) => (req: Request, res: Response, next: NextFunction) =>
  fn(req, res, next).catch((err) => {
    console.error('[uploads]', err);
    if (!res.headersSent) res.status(500).json({ error: 'Something went wrong with file storage.' });
    else res.end();
  });

function needBucket(res: Response) {
  const bucket = getBucket();
  if (!bucket) res.status(503).json({ error: `File uploads aren't set up yet: ${uploadsProblem()}` });
  return bucket;
}

const queryString = (v: unknown) => (typeof v === 'string' ? v : '');

/** POST /api/uploads?path=widgets/abc/img/logo.png — body is the file's bytes. */
uploadRouter.post(
  '/uploads',
  requireAdmin,
  express.raw({ type: () => true, limit: MAX_UPLOAD_BYTES }),
  wrap(async (req, res) => {
    const bucket = needBucket(res);
    if (!bucket) return;
    const path = queryString(req.query.path);
    if (!isValidUploadPath(path)) return res.status(400).json({ error: 'That file name or type isn’t allowed.' });
    const body = req.body as Buffer;
    if (!Buffer.isBuffer(body) || body.length === 0) return res.status(400).json({ error: 'The file is empty.' });
    const contentType = uploadTypeOf(path)!;
    await bucket.file(path).save(body, {
      resumable: false,
      contentType,
      metadata: { cacheControl: 'public, max-age=300', metadata: { uploadedBy: req.user!.email ?? '' } },
    });
    res.status(201).json({ path, url: uploadUrl(path), size: body.length, contentType });
  }),
);

/** GET /api/uploads?prefix=widgets/abc/ — the files in a folder. */
uploadRouter.get(
  '/uploads',
  requireAdmin,
  wrap(async (req, res) => {
    const bucket = needBucket(res);
    if (!bucket) return;
    const prefix = queryString(req.query.prefix);
    if (!/^(widgets|images)\//.test(prefix) || prefix.includes('..')) return res.status(400).json({ error: 'Choose a folder.' });
    const [files] = await bucket.getFiles({ prefix, maxResults: 1000 });
    res.json(files.map((f) => ({
      path: f.name,
      url: uploadUrl(f.name),
      size: Number(f.metadata.size ?? 0),
      contentType: f.metadata.contentType ?? '',
    })));
  }),
);

/** DELETE /api/uploads?path=… (one file) or ?prefix=widgets/abc/ (a whole widget folder). */
uploadRouter.delete(
  '/uploads',
  requireAdmin,
  wrap(async (req, res) => {
    const bucket = needBucket(res);
    if (!bucket) return;
    const path = queryString(req.query.path);
    const prefix = queryString(req.query.prefix);
    if (path) {
      if (!isValidUploadPath(path)) return res.status(400).json({ error: 'That isn’t a valid file.' });
      await bucket.file(path).delete({ ignoreNotFound: true });
      return res.json({ deleted: 1 });
    }
    if (!/^widgets\/[A-Za-z0-9_-]+\/$/.test(prefix)) return res.status(400).json({ error: 'Choose one widget folder.' });
    const [files] = await bucket.getFiles({ prefix, maxResults: 1000 });
    await Promise.all(files.map((f) => f.delete({ ignoreNotFound: true })));
    res.json({ deleted: files.length });
  }),
);

/** GET /uploads/<path> — serves a file to anyone (with Range support for audio/video). */
uploadServeRouter.get(
  '/uploads/*',
  wrap(async (req, res) => {
    const bucket = getBucket();
    if (!bucket) return res.status(404).type('text/plain').send('Not found');
    let path: string;
    try {
      path = decodeURIComponent(req.path.slice('/uploads/'.length));
    } catch {
      return res.status(400).type('text/plain').send('Bad path');
    }
    if (!isValidUploadPath(path)) return res.status(404).type('text/plain').send('Not found');
    const file = bucket.file(path);
    const [meta] = await file.getMetadata().catch(() => [null] as const);
    if (!meta) return res.status(404).type('text/plain').send('Not found');

    const size = Number(meta.size ?? 0);
    const etag = `"${meta.etag ?? meta.generation}"`;
    res.setHeader('Content-Type', uploadTypeOf(path)!);
    res.setHeader('ETag', etag);
    // Shared scripts are named by their content, so they never change: browsers keep them.
    res.setHeader('Cache-Control', path.startsWith('widgets/shared/') ? 'public, max-age=31536000, immutable' : 'public, max-age=300');
    res.setHeader('Accept-Ranges', 'bytes');
    // HTML widgets run in a sandboxed (opaque-origin) frame and may fetch() these or load them as modules/fonts.
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    // An uploaded page or SVG opened directly can't run script as ByteShaw.
    res.setHeader('Content-Security-Policy', 'sandbox');
    if (req.headers['if-none-match'] === etag) return res.status(304).end();

    const range = /^bytes=(\d*)-(\d*)$/.exec(String(req.headers.range ?? ''));
    let start = 0;
    let end = size - 1;
    if (range && size > 0) {
      start = range[1] ? parseInt(range[1], 10) : Math.max(0, size - parseInt(range[2] || '0', 10));
      end = range[1] && range[2] ? Math.min(parseInt(range[2], 10), size - 1) : size - 1;
      if (start > end || start >= size) {
        res.setHeader('Content-Range', `bytes */${size}`);
        return res.status(416).end();
      }
      res.status(206).setHeader('Content-Range', `bytes ${start}-${end}/${size}`);
    }
    res.setHeader('Content-Length', String(end - start + 1));
    if (req.method === 'HEAD' || size === 0) return res.end();
    file
      .createReadStream(range ? { start, end } : {})
      .on('error', (err) => {
        console.error('[uploads] read failed', err);
        res.destroy(err);
      })
      .pipe(res);
  }),
);
