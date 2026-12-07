import express, { Router } from 'express';
import path from 'node:path';

/**
 * Fonts used by imported HTML lessons, served by ByteShaw itself instead of
 * Google Fonts (UK data protection: no third-party requests from visitors).
 * Lessons link e.g. /vendor/fonts/outfit/latin-400.css. CORS is open because
 * lesson frames are sandboxed (no origin) and fonts are fetched with CORS.
 */
export const VENDOR_FONTS = [
  'outfit', 'inter', 'space-grotesk', 'fira-code', 'jetbrains-mono', 'nunito', 'ibm-plex-mono',
  'press-start-2p', 'atkinson-hyperlegible', 'chakra-petch', 'work-sans', 'ibm-plex-sans', 'archivo', 'dm-sans', 'sora',
  'nunito-sans', 'public-sans', 'orbitron', 'fraunces', 'manrope', 'bricolage-grotesque', 'poppins', 'vt323', 'lexend',
  'pixelify-sans', 'baloo-2', 'fredoka', 'space-mono',
  // Page-theme fonts (src/theme/themeFonts.ts).
  'cinzel-decorative', 'uncial-antiqua', 'medievalsharp', 'im-fell-english-sc', 'cinzel', 'creepster', 'bangers', 'caveat',
  'lora', 'im-fell-english', 'patrick-hand', 'special-elite',
  // Ported V7 widgets (Hex Clash game, planner exports).
  'share-tech-mono', 'plus-jakarta-sans',
] as const;

export const vendorRouter = Router();

for (const family of VENDOR_FONTS) {
  vendorRouter.use(
    `/vendor/fonts/${family}`,
    (_req, res, next) => {
      res.setHeader('Access-Control-Allow-Origin', '*');
      res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
      next();
    },
    express.static(path.join(process.cwd(), 'node_modules', '@fontsource', family), {
      maxAge: '30d',
      index: false,
      fallthrough: false,
    }),
  );
}

/** Skulpt (Python in the browser) for the Python widgets, instead of a CDN. */
vendorRouter.use(
  '/vendor/skulpt',
  express.static(path.join(process.cwd(), 'node_modules', 'skulpt', 'dist'), { maxAge: '30d', index: false, fallthrough: false }),
);

/** three.js (r128) for the Hex Clash game, instead of a CDN. */
vendorRouter.use(
  '/vendor/three',
  express.static(path.join(process.cwd(), 'node_modules', 'three', 'build'), { maxAge: '30d', index: false, fallthrough: false }),
);

/** Blocks anything under /vendor that isn't a stylesheet, font or (for Skulpt) script. */
export function vendorFileFilter(req: express.Request, res: express.Response, next: express.NextFunction) {
  if (!req.path.startsWith('/vendor/')) return next();
  const ok = req.path.startsWith('/vendor/skulpt/')
    ? /^\/vendor\/skulpt\/skulpt(-stdlib|\.min)\.js$/.test(req.path)
    : req.path.startsWith('/vendor/three/')
      ? req.path === '/vendor/three/three.min.js'
      : /\.(css|woff2?)$/i.test(req.path);
  if (!ok) return res.status(404).end();
  next();
}
