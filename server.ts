import express from 'express';
import compression from 'compression';
import path from 'path';
import fs from 'fs';
import { createServer as createViteServer } from 'vite';
import dotenv from 'dotenv';
import { securityHeaders } from './server/securityHeaders';
import { healthRouter } from './server/routes/healthRoutes';
import { pageRouter } from './server/routes/pageRoutes';
import { sectionRouter } from './server/routes/sectionRoutes';
import { uploadRouter, uploadServeRouter } from './server/routes/uploadRoutes';
import { thumbRouter } from './server/routes/thumbRoutes';
import { siteRouter } from './server/routes/siteRoutes';
import { schoolRouter } from './server/routes/schoolRoutes';
import { moveWidgetRouter } from './server/routes/moveWidgetRoute';
import { widgetSaveRouter } from './server/routes/widgetSaveRoute';
import { widgetRouter, widgetShortLinkRouter } from './server/routes/widgetRoutes';
import { vendorFileFilter, vendorRouter } from './server/routes/vendorRoutes';
import { serverAppRouter } from './server/routes/serverAppRoutes';
import { aiPlanningRouter } from './server/routes/aiPlanningRoutes';
import { startDevAppsRunner } from './server/devAppsRunner';
import { initFirebaseAdmin } from './server/firebaseAdmin';
import { injectMeta, metaFor, seoRouter, siteUrl } from './server/seo';
import { initFileStorage } from './server/fileStorage';
import { schoolForRequest } from './server/schools';

dotenv.config();
initFirebaseAdmin();
initFileStorage();

/** index.html with this address's title, description and preview tags (server/seo.ts); 404 for no such page. */
async function pageHtml(template: string, req: express.Request): Promise<{ html: string; status: number }> {
  const base = siteUrl(req);
  const meta = await metaFor(req.path, base, (await schoolForRequest(req))?.id ?? null);
  return { html: injectMeta(template, meta, base, req.path), status: meta.notFound ? 404 : 200 };
}

async function startServer() {
  const app = express();
  // 3001 by default so ByteShaw can run alongside Compshaw (which uses 3000).
  const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3001;
  const HMR_PORT = process.env.HMR_PORT ? parseInt(process.env.HMR_PORT, 10) : 24679;

  app.use(compression());
  // Pages (with all their widgets) are saved in one request: up to ~24 MB (big widgets are stored in parts).
  app.use(express.json({ limit: '25mb' }));
  app.use(securityHeaders);

  app.use('/api', healthRouter);
  app.use('/api', pageRouter);
  app.use('/api', sectionRouter);
  app.use('/api', moveWidgetRouter);
  app.use('/api', widgetSaveRouter);
  app.use('/api', uploadRouter);
  app.use('/api', siteRouter);
  app.use('/api', schoolRouter);
  app.use('/api', widgetRouter);
  app.use('/api', serverAppRouter);
  app.use('/api', aiPlanningRouter);
  // /w/<widget id>: short links to a widget wherever it is.
  app.use(widgetShortLinkRouter);
  // Uploaded files, served to everyone at /uploads/<path>.
  app.use(uploadServeRouter);
  // Small copies of pictures for widget icons.
  app.use(thumbRouter);
  app.use(vendorFileFilter, vendorRouter);
  app.use(seoRouter);

  // Unknown /api/* calls get a JSON 404 instead of the SPA page.
  app.use('/api/*', (req, res) => {
    res.status(404).json({ error: `API endpoint ${req.originalUrl} not found` });
  });

  const isProduction =
    process.env.NODE_ENV === 'production' ||
    (typeof __filename !== 'undefined' && __filename.includes('dist')) ||
    !fs.existsSync(path.join(process.cwd(), 'vite.config.ts'));

  if (!isProduction) {
    // Server-app widgets: run their apps on this computer too (apps-runner/, port 3002).
    startDevAppsRunner();
    const vite = await createViteServer({
      // Own live-reload port, so it doesn't clash with Compshaw's (24678).
      server: { middlewareMode: true, hmr: process.env.DISABLE_HMR === 'true' ? false : { port: HMR_PORT } },
      appType: 'custom',
    });
    app.use(vite.middlewares);
    app.get('*', async (req, res, next) => {
      try {
        const template = await vite.transformIndexHtml(req.originalUrl, fs.readFileSync(path.join(process.cwd(), 'index.html'), 'utf8'));
        const page = await pageHtml(template, req);
        res.status(page.status).type('html').send(page.html);
      } catch (err) {
        next(err);
      }
    });
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    const template = fs.readFileSync(path.join(distPath, 'index.html'), 'utf8');
    app.use(express.static(distPath, { maxAge: '7d', index: false }));
    app.get('*', (req, res) => {
      if (/\.(js|css|json|map|png|jpg|jpeg|gif|svg|webp|ico|woff2?|ttf)$/i.test(req.path)) {
        return res.status(404).type('text/plain').send('Asset not found');
      }
      pageHtml(template, req).then(
        (page) => res.status(page.status).setHeader('Cache-Control', 'no-cache').type('html').send(page.html),
        () => res.sendFile(path.join(distPath, 'index.html')),
      );
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[ByteShaw] Server running on http://localhost:${PORT}`);
  });
}

startServer();
