import { defineConfig, devices } from '@playwright/test'

// Run with `npm run test:e2e`, which starts the Firebase emulators first.
export default defineConfig({
  testDir: 'tests/e2e',
  workers: 1, // one shared emulator database
  timeout: 45_000,
  reporter: [['list']],
  use: { baseURL: 'http://localhost:4184', trace: 'retain-on-failure' },
  projects: [
    { name: 'chromium', use: { ...devices['Desktop Chrome'] } },
    { name: 'iphone-webkit', use: { ...devices['iPhone 14'] }, testMatch: /(public|rsvp)\.spec\.ts/ },
    { name: 'android-chrome', use: { ...devices['Pixel 7'] }, testMatch: /(public|rsvp)\.spec\.ts/ },
    { name: 'firefox', use: { ...devices['Desktop Firefox'] }, testMatch: /(public|rsvp)\.spec\.ts/ },
  ],
  webServer: {
    command: 'npx vite build --outDir dist-e2e && npx vite preview --outDir dist-e2e --port 4184 --strictPort',
    url: 'http://localhost:4184',
    env: { VITE_USE_EMULATORS: 'true' },
    reuseExistingServer: false,
    timeout: 120_000,
  },
})
