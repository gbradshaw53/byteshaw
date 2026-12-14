# Putting ByteShaw on Cloud Run (London)

ByteShaw runs as one Cloud Run service in **`europe-west2` (London)**: the Express server serves the built site and the
API. Firestore (`byteshaw`) and the uploads bucket (`byteshaw-site-uploads`) are already in London.

Run these commands from the `byteshaw` folder. Every command names `--project byteshaw-site`, because
gcloud's default project on this computer is a different one.

## 1. Once: a service account for the site

On Cloud Run the server signs in as this account, so **no key file is uploaded**.

```
gcloud iam service-accounts create byteshaw-run --display-name "ByteShaw (Cloud Run)" --project byteshaw-site
gcloud projects add-iam-policy-binding byteshaw-site --member serviceAccount:byteshaw-run@byteshaw-site.iam.gserviceaccount.com --role roles/datastore.user
gcloud storage buckets add-iam-policy-binding gs://byteshaw-site-uploads --member serviceAccount:byteshaw-run@byteshaw-site.iam.gserviceaccount.com --role roles/storage.objectAdmin
```

When the AI route is added (Vertex AI in an EU region), also give it `roles/aiplatform.user`.

## 2. Each time: deploy

```
gcloud run deploy byteshaw --source . --region europe-west2 --project byteshaw-site --service-account byteshaw-run@byteshaw-site.iam.gserviceaccount.com --allow-unauthenticated --memory 1Gi --max-instances 3 --set-env-vars FIREBASE_PROJECT_ID=byteshaw-site,FIRESTORE_DATABASE_ID=byteshaw,STORAGE_BUCKET=byteshaw-site-uploads
```

- Once the site has its own domain, add `,SITE_URL=https://your-domain` to `--set-env-vars`. Search engines,
  `sitemap.xml` and link previews then always use that address, even when someone opens the `run.app` one.

- `--source .` builds the `Dockerfile` with Cloud Build and keeps the image in Artifact Registry in europe-west2.
  The first time, gcloud asks to enable the Cloud Run, Cloud Build and Artifact Registry APIs: answer yes.
- The browser's Firebase settings come from `.env.production`. They are public, so they are safe to commit.
  `.env` and keys are never sent.
- `ADMIN_EMAILS` isn't needed: admins are the accounts whose `users/{uid}` document has the `admin` role.
  To add one with an env var instead, add `,ADMIN_EMAILS=you@example.com` to `--set-env-vars`.
- `--max-instances 3` caps the cost. With no minimum, the first visit after a quiet spell takes a few seconds.
  Adding `--min-instances 1` removes that wait but costs more.

The command prints the address, such as `https://byteshaw-xxxxx-nw.a.run.app`.

## Automatic deploys from GitHub

Every push to `main` on GitHub (`gbradshaw53/byteshaw`) runs `.github/workflows/deploy.yml`. It type-checks the
code, then runs `gcloud run deploy byteshaw --source .` in europe-west2, keeping the service's settings. GitHub signs
in to Google with workload identity federation, so no keys are stored in GitHub:

- pool `github`, provider `byteshaw-repo`, which only accepts this repository's `main` branch;
- service account `github-deploy`, which can deploy from source (`roles/run.sourceDeveloper`) and act as
  `byteshaw-run` and the build account, and nothing else.

Progress is shown in the repository's *Actions* tab. If a build fails, the site keeps the previous version.
Firebase Hosting (`firebase.json`) is not part of it: after changing that, run `firebase deploy --only hosting --project byteshaw-site`.

## 3. Once: allow sign-in on the new address

Go to Firebase console → *Authentication* → *Settings* → *Authorised domains* and add the `run.app` address,
and later your own domain. Without this, admin sign-in fails on the live site.

## 4. Your own domain (e.g. byteshaw.co.uk)

Cloud Run's simple "domain mapping" feature isn't offered in europe-west2. There are two ways to do it instead:

- **Firebase Hosting in front** (cheap): a `firebase.json` `hosting` rewrite of `**` to the Cloud Run service
  `byteshaw` in `europe-west2`. Firebase Hosting is a global CDN, so pages pass through it, but nothing is stored
  except cached public files.
- **A global external Application Load Balancer** with a serverless network endpoint group pointing at the service.
  This costs roughly £15–20 a month.

Either way, the server and all data stay in London.

## Checking it

- Logs: Cloud Run → `byteshaw` → *Logs*. The `_Default` sink sends them to the London log bucket `byteshaw-london`.
- A healthy start logs `[Firebase Admin] Project byteshaw-site, Firestore database "byteshaw"` and
  `[Storage] Uploads go to bucket "byteshaw-site-uploads"`.

## Server apps (the "Server app" widget)

Uploaded Node.js apps run in a second Cloud Run service, `byteshaw-apps`, built from `apps-runner/`. It has its own
service account that can only read the server-apps bucket, so an app can't reach ByteShaw's data. It runs one
instance (`--max-instances 1`), so everyone in a live session reaches the same app; it scales to zero when unused.

Once:

```
gcloud storage buckets create gs://byteshaw-server-apps --location europe-west2 --uniform-bucket-level-access --public-access-prevention --project byteshaw-site
gcloud storage buckets add-iam-policy-binding gs://byteshaw-server-apps --member serviceAccount:byteshaw-run@byteshaw-site.iam.gserviceaccount.com --role roles/storage.objectAdmin
gcloud iam service-accounts create byteshaw-apps --display-name "ByteShaw app runner" --project byteshaw-site
gcloud storage buckets add-iam-policy-binding gs://byteshaw-server-apps --member serviceAccount:byteshaw-apps@byteshaw-site.iam.gserviceaccount.com --role roles/storage.objectViewer
gcloud run deploy byteshaw-apps --source apps-runner --region europe-west2 --project byteshaw-site --service-account byteshaw-apps@byteshaw-site.iam.gserviceaccount.com --allow-unauthenticated --max-instances 1 --concurrency 1000 --timeout 3600 --memory 1Gi --set-env-vars SERVER_APPS_BUCKET=byteshaw-server-apps
gcloud run services update byteshaw --region europe-west2 --project byteshaw-site --update-env-vars SERVER_APPS_BUCKET=byteshaw-server-apps,APPS_URL=https://<byteshaw-apps address>
```

Teacher passes (only signed-in teachers and admins can start live sessions) need the same random key on both services:

```
KEY=$(openssl rand -base64 32 | tr '+/' '-_' | tr -d '=')
gcloud run services update byteshaw --region europe-west2 --project byteshaw-site --update-env-vars APPS_TEACHER_KEY=$KEY
gcloud run services update byteshaw-apps --region europe-west2 --project byteshaw-site --update-env-vars APPS_TEACHER_KEY=$KEY
```

Pupils' browsers connect to the `byteshaw-apps` address directly (it is ByteShaw's own server in London), so
WebSockets work even on school addresses that go through Firebase Hosting. To update the runner later, repeat the
`gcloud run deploy byteshaw-apps` line; uploaded apps don't need a deploy.
