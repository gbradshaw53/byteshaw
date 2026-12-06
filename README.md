# ByteShaw

KS3, GCSE and A Level Computer Science website. Same stack as Compshaw V7:
React 19 + Vite 6 + Tailwind 4, served by an Express server (`server.ts`).

## Run locally
1. `npm install`
2. Copy `.env.example` to `.env` (Firebase keys are optional; without them the Login page says sign-in isn't set up).
3. `npm run dev` → http://localhost:3001

## Pages, widgets and admin mode
Lesson pages (`/learn/ks3`, `/learn/gcse`, `/learn/alevel`) are stored in ByteShaw's own Firestore database and
edited in the browser by admins. To connect Firebase and make yourself an admin, follow
[docs/FIREBASE_SETUP.md](docs/FIREBASE_SETUP.md).

## Build and run for production
- `npm run build` — builds the site into `dist/` and bundles the server into `dist/server.cjs`.
- `npm start` (or `npm run start:windows` on Windows).
- Or `docker build -t byteshaw .` then `docker run -p 8080:8080 byteshaw`.
- Hosting must be in London (UK DPA): e.g. `gcloud run deploy byteshaw --source . --region europe-west2`. See "UK data location" in [docs/FIREBASE_SETUP.md](docs/FIREBASE_SETUP.md).

Project rules: see [GEMINI.md](GEMINI.md).
