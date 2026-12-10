import { defineConfig, devices } from '@playwright/test'

// Run with `npm run test:e2e`, which starts the Firebase emulators first.
export default defineConfig({
  testDir: 'tests/e2e',
  workers: 1, // one shared emulator database
  timeout: 45_000,
  reporter: [['list']],
  use: { baseURL: 'http://localhost:4184', trace: 'retain-on-failure' },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] }, testIgnore: /intro\.spec\.ts/ },
    // The only project served by a build that plays the 3-second welcome intro.
    { name: 'intro', use: { ...devices['Desktop Chrome'], baseURL: 'http://localhost:4185' }, testMatch: /intro\.spec\.ts/ },
    { name: 'iphone-webkit', use: { ...devices['iPhone 14'] }, testMatch: /(public|rsvp)\.spec\.ts/ },
    { name: 'android-chrome', use: { ...devices['Pixel 7'] }, testMatch: /(public|rsvp)\.spec\.ts/ },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] }, testMatch: /(public|rsvp)\.spec\.ts/ },
  ],
  webServer: [
    {
      // Skips the 3-second intro so the other specs stay fast. The flag is refused by `npm run deploy`.
      command: 'npx vite build --outDir dist-e2e --bypass-lock && npx vite preview --outDir dist-e2e --port 4184 --strictPort --bypass-lock',
      url: 'http://localhost:4184',
      env: { VITE_USE_EMULATORS: 'true', VITE_SKIP_INTRO: 'true' },
      reuseExistingServer: false,
      timeout: 120_000,
    },
    {
      command: 'npx vite build --outDir dist-e2e-intro --bypass-lock && npx vite preview --outDir dist-e2e-intro --port 4185 --strictPort --bypass-lock',
      url: 'http://localhost:4185',
      env: { VITE_USE_EMULATORS: 'true' },
      reuseExistingServer: false,
      timeout: 120_000,
    },
  ],
})
