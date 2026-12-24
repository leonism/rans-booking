import { defineConfig } from 'playwright/test';

const baseURL = process.env.E2E_BASE_URL || 'http://127.0.0.1:4173';
const isMac = process.platform === 'darwin';

export default defineConfig({
  testDir: './tests/e2e',
  timeout: 30_000,
  retries: 0,
  use: {
    baseURL,
    trace: 'on-first-retry',
    ...(isMac ? { channel: 'chrome' } : {}),
  },
  webServer: process.env.E2E_BASE_URL
    ? undefined
    : {
        command: 'POSTHOG_API_KEY="" npx vite build && PORT=4173 NODE_ENV=production npx tsx server.ts',
        url: baseURL,
        reuseExistingServer: !process.env.CI,
        timeout: 180_000,
      },
});
