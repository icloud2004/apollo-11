import { defineConfig } from '@playwright/test';

const baseURL = 'http://127.0.0.1:4399';
const channel = process.env.PW_CHANNEL || 'msedge';

export default defineConfig({
  testDir: './tests',
  timeout: process.env.CI ? 60000 : 30000,
  workers: 1,
  webServer: {
    command: 'npm run preview -- --host 127.0.0.1 --port 4399',
    reuseExistingServer: !process.env.CI,
    url: baseURL,
  },
  use: {
    baseURL,
    reducedMotion: 'reduce',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'desktop', use: { channel, viewport: { width: 1440, height: 900 } } },
    {
      name: 'mobile',
      use: { channel, viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
    },
    { name: 'firefox', use: { browserName: 'firefox' } },
    { name: 'webkit', use: { browserName: 'webkit' } },
  ],
});
