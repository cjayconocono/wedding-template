# ItsDonnaBeRain

Wedding invitation site for Donna & Rain, Saturday, July 17, 2027.
Vue 3 + TypeScript + Vite + Tailwind, with Firebase Hosting, Authentication and
Firestore on the free Spark plan.

## Requirements

- Node 22 (`nvm use` reads `.nvmrc`)
- Java 21, only for the Firebase emulator. With Homebrew:
  `export PATH="/opt/homebrew/opt/openjdk@21/bin:$PATH"`

## Run it locally

```bash
npm install
npm run dev                 # design preview: drafts visible, RSVP off
```

Add `?live=1` to the address to see exactly what guests would see.

To try RSVP and the admin dashboard, use the local emulator (three terminals):

```bash
npm run emulators           # 1: local database and sign-in
npm run seed                # 2: creates a test admin and invitation, prints both links
npm run dev:emulators       # 3: the site, connected to the emulator
```

## Checks

```bash
npm run lint
npm run typecheck
npm test                    # unit tests
npm run test:rules          # security rules, against the emulator
npm run test:e2e            # browser tests (first run: npx playwright install)
npm run build
npm run preview             # serves the build with the production security headers
```

## Deploy

Read [docs/FIREBASE_DEPLOYMENT.md](docs/FIREBASE_DEPLOYMENT.md) first. After setup: `npm run deploy`.

## Documentation

| For | Read |
|---|---|
| The couple and coordinators | [Admin guide](docs/ADMIN_USER_GUIDE.md), [Content guide](docs/WEDDING_CONTENT_GUIDE.md) |
| Launch | [Deployment](docs/FIREBASE_DEPLOYMENT.md), [Production readiness](docs/PRODUCTION_READINESS.md), [Free-tier costs](docs/FREE_TIER_COST_ANALYSIS.md) |
| Developers | [Architecture](docs/ARCHITECTURE.md), [Design system](docs/DESIGN_SYSTEM.md), [Firestore schema](docs/FIRESTORE_SCHEMA.md), [Security rules](docs/SECURITY_RULES.md), [Requirements](docs/PROJECT_REQUIREMENTS.md) |
| Evidence | [Testing](docs/TESTING_REPORT.md), [Performance](docs/PERFORMANCE_REPORT.md), [Reference audit](docs/REFERENCE_WEBSITE_AUDIT.md) |
