# Connecting ByteShaw to Firebase

ByteShaw keeps its lesson pages and widgets in **its own Firestore database**, separate from Compshaw's.
Admins sign in with Firebase Authentication. Until this is set up, the site still runs, but the KS3/GCSE/A Level
pages say "Lessons are coming soon" and nobody can sign in.

## 1. Choose the Firebase project

Either option keeps the data separate:

- **A new project** (cleanest): [Firebase console](https://console.firebase.google.com) → *Add project*, e.g. `byteshaw`.
- **Compshaw's existing project, with a second database**: ByteShaw then shares that project's sign-in accounts
  but has its own database. Only do this if you're happy for both sites to share one list of sign-in accounts.

## 2. Create the Firestore database

Firebase console → *Firestore Database* → *Create database*.

- **Database ID: `byteshaw`** (not `(default)`, and never `compshaw-co-uk` — the server refuses to use that one).
- Location: `europe-west2 (London)` for UK pupils' data.
- Start in **production mode**.

Then publish ByteShaw's rules, which block all direct browser access (only the ByteShaw server reads and writes):

```
firebase deploy --only firestore:rules --project <your-project-id>
```

(`firebase.json` already points the `byteshaw` database at `firestore.rules`.)

## 3. Turn on sign-in

Firebase console → *Authentication* → *Sign-in method*: enable **Email/Password** and **Google**.
Under *Settings → Authorised domains*, add the domain ByteShaw will run on (`localhost` is there already).

## 4. Web app keys (for the browser)

*Project settings → Your apps → Add app → Web*. Copy these into `.env`:

```
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=...
VITE_FIREBASE_PROJECT_ID=...
VITE_FIREBASE_APP_ID=...
```

## 5. Service-account key (for the server)

*Project settings → Service accounts → Generate new private key*. Keep the file **outside** the project folder
(never commit it), then in `.env` set either:

```
GOOGLE_APPLICATION_CREDENTIALS=C:\keys\byteshaw-service-account.json
```

or paste the whole JSON on one line into `FIREBASE_SERVICE_ACCOUNT_KEY=`. Also set:

```
FIREBASE_PROJECT_ID=<your-project-id>
FIRESTORE_DATABASE_ID=byteshaw
```

## 6. Make yourself an admin

Put your email in `.env`:

```
ADMIN_EMAILS=you@example.com
```

(Several admins: separate with commas. The email must be verified — Google sign-in always is.)
Later you can instead give an account `roles: ["admin"]` in the Firestore document `users/{uid}`, as in Compshaw.

Restart the server (`npm run dev`). The console should say:

```
[Firebase Admin] Project <id>, Firestore database "byteshaw"
```

## 7. File uploads (optional, needs the Blaze plan)

Uploads (pictures in the Image widget, pictures/sound/fonts in the HTML widget) go to ByteShaw's own private
Cloud Storage bucket, never Compshaw's. The project needs a billing account (Blaze plan) for storage.

```
gcloud services enable storage.googleapis.com --project <your-project-id>
gcloud storage buckets create gs://<your-project-id>-uploads --project=<your-project-id>   --location=europe-west2 --uniform-bucket-level-access --public-access-prevention
gcloud storage buckets add-iam-policy-binding gs://<your-project-id>-uploads   --member=serviceAccount:<service-account-email> --role=roles/storage.objectAdmin
```

Then set `STORAGE_BUCKET=<your-project-id>-uploads` in `.env` and restart. The bucket stays private: only the
server reads it, and it serves files at `/uploads/...`. Each file can be up to 25 MB. The server logs:

```
[Storage] Uploads go to bucket "<your-project-id>-uploads"
```

ByteShaw's bucket is `byteshaw-site-uploads` (London).

## 8. Use it

1. Go to **Log in** and sign in. The page says "You're an admin".
2. Switch on **Admin** in the top bar.
3. Open **KS3**, **GCSE** or **A Level** → *Add page*.
4. On the new page, press **Add widget**, pick one, and press ✏️ to edit it.
5. Press **Save**. Nothing is public until you save.

## UK data location (DPA)

ByteShaw's data must stay in London (`europe-west2`):

| What | Where |
|---|---|
| Firestore database `byteshaw` (pages, admin roles) | europe-west2 (fixed when the database was created) |
| File uploads, bucket `byteshaw-site-uploads` | europe-west2 |
| Logs (`_Default` sink → log bucket `byteshaw-london`, 30 days) | europe-west2 |
| Fonts | bundled and served by ByteShaw (no Google Fonts) |
| Website server | **deploy it in europe-west2**, e.g. `gcloud run deploy byteshaw --source . --region europe-west2 --project byteshaw-site` |

Not in London: Firebase Authentication keeps sign-in accounts (admin emails) in Google's global systems and has no
region setting; Google's `_Required` audit-log bucket is always global. YouTube videos are played from YouTube
(the widget uses youtube-nocookie.com). Anything new (backups, other services) must be created in europe-west2.

## Testing without a real project

The server also works with the local Firebase emulators (Firestore + Auth). Set `FIREBASE_PROJECT_ID=demo-byteshaw`,
`FIRESTORE_EMULATOR_HOST=127.0.0.1:8181`, `FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9199` and
`VITE_FIREBASE_AUTH_EMULATOR_HOST=127.0.0.1:9199` (plus dummy `VITE_FIREBASE_*` values), then run
`firebase emulators:start --only firestore,auth --project demo-byteshaw` alongside `npm run dev`.
For uploads too, add `FIREBASE_STORAGE_EMULATOR_HOST=127.0.0.1:9299` and `STORAGE_BUCKET=demo-byteshaw.appspot.com` and start
the emulators with `--only firestore,auth,storage` (`npm run dev:local` does all of this).

Deploy only the Firestore rules (`firebase deploy --only firestore`): the `storage` entry in `firebase.json` is for the
emulator, and ByteShaw's bucket is reached through the server, not Firebase's client rules.
