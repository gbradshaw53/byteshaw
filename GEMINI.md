# Project Guidelines & Rules

## Codebase File Length Limit
- **Maximum File Length**: Every source code file under `src/` must remain under **500 lines**.
- **Refactoring Strategy**: Complex components and pages should be decomposed into modular sub-views, custom hooks, and standalone helper utility files.
- **Verification**: Always run `npm run build` after structural edits to guarantee type safety and zero compilation errors.

## Autonomous Execution
- **Autonomous Mode**: Do not prompt or interrupt to ask for permission for routine implementation actions, code modifications, or verifications. Proceed directly and execute all required tasks autonomously.
- **Direct Action**: Execute steps decisively, verify changes automatically, and report back concise summaries of actions taken.

## UK data location (DPA)
- All ByteShaw data must be stored in London (`europe-west2`): Firestore, storage, logs, hosting, backups. Create anything new there.
- Don't add third-party requests from visitors' browsers (CDNs, Google Fonts, analytics); bundle and serve assets from ByteShaw.

## Project layout
- `server.ts` — Express server: API routes, Vite middleware in development, `dist/` in production.
- `server/` — server-side routes and helpers (one router per file).
- `src/pages/` — one file per route; `src/components/<area>/` — the sections that make up each page.
- `src/data/` — site content (topics, lessons, FAQs, prices). Change wording here, not inside components.
- `src/lib/firebase.ts` — Firebase sign-in, configured only from `VITE_FIREBASE_*` in `.env`.
- `src/content/types.ts` — the page/widget data model, shared with the server. Block fields use CompshawV7's names so V7 widgets can be ported.
- `src/widgets/` — one file per widget type (View + Editor + starting data), listed in `src/widgets/registry.ts`.
  To add a widget: create its file, add its type to `BLOCK_TYPES` (and any data field to `CurriculumBlock` + `BLOCK_FIELDS`), and register it.
- `src/admin/AdminContext.tsx` + `src/components/admin/` — admin mode (toolbars, Add widget, page bar). The server decides who is an admin.
- `server/routes/pageRoutes.ts` — pages API; Firestore collection `pages` in ByteShaw's **own** database (`FIRESTORE_DATABASE_ID`, default `byteshaw`; Compshaw's `compshaw-co-uk` is refused).
- `server/routes/uploadRoutes.ts` + `server/fileStorage.ts` — file uploads in ByteShaw's **own** private bucket (`STORAGE_BUCKET`, `byteshaw-site-uploads`), served at `/uploads/...`; admins upload via `/api/uploads`. Rules shared with the browser: `src/content/uploads.ts`.
- Pages have a `layout`: `icons` (default, like CompshawV7: widgets as icon tiles that open full-window at `?open=<id>`; text, heroes, callouts, pictures, links and lesson cards stay in place — `src/components/learn/WidgetTiles.tsx`) or `full`. Admins choose it in the page editor bar. Icons and lesson cards show a small picture where the widget has one (`src/widgets/shared/widgetPicture.ts`): `/thumbs/u/<upload path>` and `/thumbs/yt/<video id>` (`server/routes/thumbRoutes.ts`, sharp) make 160px copies once and keep them in the bucket under `thumbs/`, so visitors never contact YouTube for them.
- Stage pages list pages as cards (`src/components/learn/StagePageList.tsx`): picture + "N lessons · N activities" from the page's `card` (`src/content/pageCard.ts`), which the server works out on each save (`scripts/page-cards.ts` redoes all pages). Section icons/colours: `src/data/sectionStyles.ts`.
- Shared scripts for HTML widgets: an inline script repeated in 2+ HTML widgets (e.g. the slide-deck engine) is stored once as `/uploads/widgets/shared/<content hash>.js` (never changes; cached for a year) by `scripts/share-scripts.ts` (run after an import; `--dry-run`; backs up pages to `.v7-export/backups/`). Download .zip puts everything a lesson loads from ByteShaw (`/uploads/...`, `/vendor/...`) in `byteshaw-lib/` so it works offline; upload .zip turns unchanged ones back into links (`src/widgets/interactive/html/zipLinks.ts`).
- Search engines: `server/seo.ts` puts each address's title, description, canonical link, Open Graph/Twitter tags and JSON-LD between `<!-- seo -->` markers in `index.html` (dev and production); `/robots.txt`, `/sitemap.xml` (from Firestore); missing pages get a real 404; admin/login are `noindex`. `SITE_URL` sets the public address. Tab titles: `src/hooks/usePageTitle.ts`.
- Admin page manager (stage page): `src/components/admin/StagePageManager.tsx` — search, collapsible sections, "+" per section, move up/down.
- Page themes (like V7): `Page.theme` (`src/content/pageTheme.ts`, cleaned by `cleanTheme`), drawn by `src/components/theme/ThemedArea.tsx` + `ThemeBackdrop.tsx`, edited with the Theme button in the page editor bar (`src/components/admin/ThemeEditor.tsx`). Background pictures are `/uploads/...` only; theme fonts come from `/vendor/fonts` (`src/theme/themeFonts.ts`, packages in `server/routes/vendorRoutes.ts`).
- Site appearance (colours, font, logo for the whole site): Firestore `settings/appearance` via `server/routes/siteRoutes.ts` (GET public, PUT admin); admins edit it at `/admin/appearance` (`src/pages/AppearancePage.tsx`); applied as CSS variables by `src/theme/siteAppearanceStore.ts`. Presets/fonts: `src/content/siteAppearance.ts`.
- Pages have an optional `section` (a heading on the stage page and sidebar, e.g. "Year 7: Digital Citizens"); admins set it from the stage page's page list.
- `src/widgets/v7/` — widgets ported from CompshawV7. Big V7 apps are copied with few changes and use `src/widgets/v7/shims.ts` instead of V7's helpers (no accounts, XP or markbook: progress stays in the visitor's browser); they load lazily.
  Flowchart designers (`flowchart`, `system_flowchart`): `src/widgets/v7/FlowchartWidgets.tsx` + `src/widgets/v7/flowchart/`; diagram type in `src/content/flowchart.ts`. `block.data` is the starting diagram (admins draw it in the Edit panel); a pupil's own diagram is kept in their browser under `byteshaw:flowchart:<block id>`.
- `scripts/import-v7.ts` — imports V7's built-in curriculum (year groups → sections and pages) and, with `--school=.v7-export/downe-house-school.json`, Downe House's curriculum (exported read-only by `scripts/export-downe.ts`). Re-runnable: adds only what's missing (`--dry-run`, `--refresh=<widgetIds>`, `--retitle`). Where pages go: `scripts/v7Sources.ts` (`GROUPS`, `TOPICS`, `ALIASES`, `OWN_PAGE` for widgets that get a page of their own). Widgets with the same type and title on one page count as one (V7 copies). HTML lessons: Google Fonts → `/vendor/fonts/...` (`server/routes/vendorRoutes.ts`), embedded pictures → the uploads bucket.
- ByteShaw is public with no pupil logins and no markbook; AI runs through ByteShaw's server only, in Europe (Vertex AI EU regions such as europe-west1/west4; the user agreed AI may leave London but stay in Europe). Nothing sent to the AI is stored; stored data stays in London.
- Setup: `docs/FIREBASE_SETUP.md`. Deploy: Cloud Run in europe-west2, see `docs/CLOUD_RUN.md` (service account `byteshaw-run`, no key file on Cloud Run; browser Firebase settings in `.env.production`). `.v7-export/` (Downe House export) is never committed.
- Styling is Tailwind 4; colours and fonts are theme tokens in `src/index.css` (`bg-navy`, `text-teal`, `font-mono`…). Light/dark follows the device setting.
