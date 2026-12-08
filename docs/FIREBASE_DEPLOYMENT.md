# Deploying to Firebase (free Spark plan)

Nothing has been deployed yet. These steps need your Google account.
**Never upgrade to Blaze or attach a billing account**; no step needs it.

## 1. Create the project

```bash
nvm use
npx firebase login
npx firebase projects:create itsdonnaberain --display-name ItsDonnaBeRain
```

The preferred address is `https://itsdonnaberain.web.app`. On 2026-12-08 it
returned "404 Not Found", which suggests but does not prove it is free. If the
ID is taken, decide on another before continuing, for example
`its-donna-be-rain`, `itsdonnaberain2027` or `donnaandrain2027`. If you pick a
different one, update `siteUrl` in `src/config/wedding.ts`, the URLs in
`index.html`, and the invitation address in this guide.

Check you are in the right project; do not reuse an unrelated one:

```bash
npx firebase use --add          # choose itsdonnaberain, alias "default"
```

## 2. Console setup (<https://console.firebase.google.com>)

1. **Firestore Database** > Create database > production mode, location
   `asia-southeast1` (Singapore). The location cannot be changed later.
2. **Authentication** > Sign-in method > enable **Email/Password** only.
3. **Authentication** > Settings > User actions > turn off account creation
   (sign-up), if the option is offered. Even without it, a new account has no
   admin rights.
4. **Authentication** > Users > Add user, for each of you. Copy each **User UID**.
5. **Firestore** > Start collection `administrators`, document ID = the UID,
   with any field (for example `name`). Repeat per admin.
6. **Project settings** > Your apps > add a **Web app** (no Hosting wizard).

## 3. Configuration

Create `.env.production.local` (ignored by git) from `.env.example`:

```
VITE_FIREBASE_API_KEY=...
VITE_FIREBASE_AUTH_DOMAIN=itsdonnaberain.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=itsdonnaberain
VITE_FIREBASE_APP_ID=...
VITE_USE_EMULATORS=false
```

## 4. Verify, then deploy

```bash
export PATH="/opt/homebrew/opt/openjdk@21/bin:$PATH"
npm ci && npm run lint && npm test && npm run test:rules && npm run test:e2e
npm run deploy          # rules, indexes and hosting
```

`firebase deploy` first checks the configuration and builds. It refuses to
publish if the Firebase values are missing or emulator mode is on.

`firebase.json` already defines SPA routing, cache and security headers.
`firebase init` is **not** needed and would overwrite these files.

## 5. After the first deploy

1. Sign in at `/admin`.
2. Create a test invitation, open its link on a phone, send a reply, check it
   appears, then delete the test invitation.
3. Check the link preview by sending the plain address to yourself in
   Messenger. If it looks stale, use <https://developers.facebook.com/tools/debug/>.
4. Hosting > Release history > settings: keep only a few releases to save storage.
5. Check response headers: `curl -sI https://itsdonnaberain.web.app`.

## Rollback

Hosting > Release history > pick a previous release > Rollback. Rules are not
rolled back by this; redeploy them from git if needed.

## Local emulator

`npm run emulators` (the equivalent of `firebase emulators:start` with the demo
project), then `npm run seed` and `npm run dev:emulators`.

## Optional CI

`.github/workflows/ci.yml` runs checks on push. It never deploys and needs no
secrets. Private repositories use GitHub's free Actions minutes.
