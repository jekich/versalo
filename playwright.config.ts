import { defineConfig } from '@playwright/test';

// BASE_URL=https://jekich.github.io/versalo/ npm test  -> run against the live site
const live = process.env.BASE_URL;

export default defineConfig({
  testDir: 'tests',
  fullyParallel: true,
  use: { baseURL: live ?? 'http://localhost:4321/versalo/', viewport: { width: 390, height: 844 } },
  webServer: live
    ? undefined
    : { command: 'npm run build && npm run preview -- --ignore-lock', url: 'http://localhost:4321/versalo/', reuseExistingServer: true },
});
