import { defineConfig } from '@playwright/test';

const baseURL = 'http://127.0.0.1:4173';

export default defineConfig({
  testDir: './tests',
  // Run the real-time countdown and boost checks without competing viewport resizes.
  workers: 1,
  use: { baseURL, viewport: { width: 390, height: 844 }, hasTouch: true },
  projects: [
    { name: 'chromium', use: { browserName: 'chromium', channel: 'chromium', isMobile: true } },
    { name: 'webkit', use: { browserName: 'webkit', isMobile: true } },
    { name: 'firefox', use: { browserName: 'firefox' } },
  ],
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --strictPort',
    url: baseURL,
    reuseExistingServer: !process.env.CI,
  },
});
