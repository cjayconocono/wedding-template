import { getApps, initializeApp, type FirebaseApp } from 'firebase/app'
import { connectFirestoreEmulator, getFirestore, type Firestore } from 'firebase/firestore/lite'
import { useEmulators } from './env'

const env = import.meta.env

export function firebaseApp(): FirebaseApp {
  return getApps()[0] ?? initializeApp(
    useEmulators
      ? { apiKey: 'demo-key', projectId: 'demo-itsdonnaberain', appId: 'demo-app', authDomain: 'demo-itsdonnaberain.firebaseapp.com' }
      : {
          apiKey: env.VITE_FIREBASE_API_KEY,
          authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
          projectId: env.VITE_FIREBASE_PROJECT_ID,
          appId: env.VITE_FIREBASE_APP_ID,
        },
  )
}

let database: Promise<Firestore> | undefined

export function db(): Promise<Firestore> {
  database ??= (async () => {
    const app = firebaseApp()
    if (!useEmulators && env.VITE_RECAPTCHA_ENTERPRISE_KEY) {
      const { initializeAppCheck, ReCaptchaEnterpriseProvider } = await import('firebase/app-check')
      initializeAppCheck(app, {
        provider: new ReCaptchaEnterpriseProvider(env.VITE_RECAPTCHA_ENTERPRISE_KEY),
        isTokenAutoRefreshEnabled: true,
      })
    }
    const firestore = getFirestore(app)
    if (useEmulators) connectFirestoreEmulator(firestore, '127.0.0.1', 8085)
    return firestore
  })()
  return database
}
