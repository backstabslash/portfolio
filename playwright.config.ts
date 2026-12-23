import { defineConfig } from '@playwright/test';

export default defineConfig({
  testDir: 'tests/e2e',
  webServer: {
    command: 'npm run preview',
    port: 4321,
    reuseExistingServer: true,
  },
  use: {
    baseURL: 'http://localhost:4321',
    // CI has no GPU, and drawing the moving penguin in software starves the page
    contextOptions: { reducedMotion: 'reduce' },
  },
});
