import { Router, type NextFunction, type Request, type Response } from 'express';
import sharp from 'sharp';
import { getBucket } from '../fileStorage';
import { isValidUploadPath, uploadTypeOf } from '../../src/content/uploads';

/**
 * Small pictures for widget icons (WidgetTiles), made once and kept in
 * ByteShaw's own bucket under thumbs/:
 *   /thumbs/u/<upload path>   a 160px copy of an uploaded picture
 *   /thumbs/yt/<video id>     a YouTube video's picture, fetched by this server
 *                             (visitors' browsers never contact YouTube for it)
 */
export const thumbRouter = Router();

const SIZE = 160;
const YOUTUBE_ID = /^[\w-]{11}$/;

type Handler = (req: Request, res: Response, next: NextFunction) => Promise<unknown>;
const wrap = (fn: Handler) => (req: Request, res: Response, next: NextFunction) =>
  fn(req, res, next).catch((err) => {
    console.error('[thumbs]', err);
    if (!res.headersSent) res.status(404).type('text/plain').send('Not found');
  });

/** Sends the cached thumbnail, making it first from source() if it isn't there yet. */
async function sendThumb(res: Response, cachePath: string, source: () => Promise<Buffer | null>) {
  const bucket = getBucket();
  if (!bucket) return res.status(404).type('text/plain').send('Not found');
  const cached = bucket.file(cachePath);
  let bytes: Buffer;
  if ((await cached.exists())[0]) {
    [bytes] = await cached.download();
  } else {
    const original = await source();
    if (!original) return res.status(404).type('text/plain').send('Not found');
    bytes = await sharp(original).rotate().resize(SIZE, SIZE, { fit: 'cover' }).webp({ quality: 72 }).toBuffer();
    await cached.save(bytes, { contentType: 'image/webp', resumable: false });
  }
  res.set('Cache-Control', 'public, max-age=86400').type('image/webp').send(bytes);
}

thumbRouter.get(
  '/thumbs/u/*',
  wrap(async (req, res) => {
    const path = decodeURIComponent(req.path.slice('/thumbs/u/'.length));
    if (!isValidUploadPath(path) || !uploadTypeOf(path)?.startsWith('image/')) return res.status(404).type('text/plain').send('Not found');
    await sendThumb(res, `thumbs/u/${path}.webp`, async () => {
      const file = getBucket()!.file(path);
      return (await file.exists())[0] ? (await file.download())[0] : null;
    });
  }),
);

thumbRouter.get(
  '/thumbs/yt/:id',
  wrap(async (req, res) => {
    const id = req.params.id;
    if (!YOUTUBE_ID.test(id)) return res.status(404).type('text/plain').send('Not found');
    await sendThumb(res, `thumbs/youtube/${id}.webp`, async () => {
      const r = await fetch(`https://i.ytimg.com/vi/${id}/hqdefault.jpg`);
      return r.ok ? Buffer.from(await r.arrayBuffer()) : null;
    });
  }),
);
