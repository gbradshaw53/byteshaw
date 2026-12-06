import { Router, type NextFunction, type Request, type Response } from 'express';
import { getDb } from '../firebaseAdmin';
import { requireAdmin } from '../auth';
import { cleanAppearance, type SiteAppearance } from '../../src/content/siteAppearance';

/**
 * The site's appearance (colours, font, logo), in ByteShaw's own database
 * (settings/appearance). Everyone can read it; only admins change it.
 */
export const siteRouter = Router();

type Handler = (req: Request, res: Response, next: NextFunction) => Promise<unknown>;
const wrap = (fn: Handler) => (req: Request, res: Response, next: NextFunction) =>
  fn(req, res, next).catch((err) => {
    console.error('[site]', err);
    if (!res.headersSent) res.status(500).json({ error: 'Something went wrong on the server.' });
  });

const doc = () => getDb()?.collection('settings').doc('appearance') ?? null;

siteRouter.get(
  '/site-appearance',
  wrap(async (_req, res) => {
    const ref = doc();
    const data = ref ? ((await ref.get()).data() as SiteAppearance | undefined) : undefined;
    res.set('Cache-Control', 'no-cache').json(cleanAppearance(data));
  }),
);

siteRouter.put(
  '/site-appearance',
  requireAdmin,
  wrap(async (req, res) => {
    const ref = doc();
    if (!ref) return res.status(503).json({ error: 'Storage isn’t set up yet.' });
    const appearance = cleanAppearance(req.body);
    await ref.set({ ...appearance, updatedAt: new Date().toISOString(), updatedBy: req.user!.email });
    res.json(appearance);
  }),
);
