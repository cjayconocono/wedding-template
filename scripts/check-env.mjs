// Runs before `firebase deploy`: refuses to publish a site that could not take RSVPs.
import { loadEnv } from 'vite'

const env = loadEnv('production', process.cwd(), 'VITE_')
const missing = ['VITE_FIREBASE_API_KEY', 'VITE_FIREBASE_AUTH_DOMAIN', 'VITE_FIREBASE_PROJECT_ID', 'VITE_FIREBASE_APP_ID'].filter((k) => !env[k])

if (env.VITE_USE_EMULATORS === 'true') {
  console.error('Refusing to deploy: VITE_USE_EMULATORS is true. Remove it from your production env files.')
  process.exit(1)
}
if (env.VITE_SKIP_INTRO === 'true') {
  console.error('Refusing to deploy: VITE_SKIP_INTRO is true (test-only). Remove it from your production env files.')
  process.exit(1)
}
if (missing.length) {
  console.error(`Refusing to deploy: set ${missing.join(', ')} in .env.production.local (see docs/FIREBASE_DEPLOYMENT.md).`)
  process.exit(1)
}
console.log(`Building for Firebase project "${env.VITE_FIREBASE_PROJECT_ID}".`)
