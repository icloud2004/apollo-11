import { defineConfig } from '@playwright/test';

const baseURL = 'http://127.0.0.1:4399';

export default defineConfig({
  testDir: './tests',
  workers: 1,
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4399',
    reuseExistingServer: !process.env.CI,
    url: baseURL,
  },
  use: {
    baseURL,
    channel: process.env.PW_CHANNEL || 'msedge',
    reducedMotion: 'reduce',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'desktop', use: { viewport: { width: 1440, height: 900 } } },
    { name: 'mobile', use: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } },
  ],
});
