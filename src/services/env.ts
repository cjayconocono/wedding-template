const env = import.meta.env

export const useEmulators = env.VITE_USE_EMULATORS === 'true'

/** False until real Firebase values exist; the UI then says RSVP is not open yet. */
export const isConfigured =
  useEmulators || Boolean(env.VITE_FIREBASE_API_KEY && env.VITE_FIREBASE_PROJECT_ID && env.VITE_FIREBASE_APP_ID)
