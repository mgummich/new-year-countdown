import { defineConfig } from '@playwright/test';

// Not 8080, so that a running `npm start` is neither disturbed nor tested by accident.
const port = 8091;

/** Each size runs in another browser: together they cover both without testing every combination. */
const screen = (name, browserName, width, height) => ({ name, use: { browserName, viewport: { width, height } } });

export default defineConfig({
  testDir: 'tests/browser',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  reporter: process.env.CI ? [['list'], ['github']] : 'list',
  use: {
    baseURL: `http://localhost:${port}/`,
    reducedMotion: 'reduce',
    // The offline copy would answer requests that a test wants to delay or block.
    serviceWorkers: 'block',
  },
  projects: [
    screen('phone', 'webkit', 390, 664),
    screen('small phone', 'firefox', 320, 568),
    screen('phone held sideways', 'chromium', 667, 375),
    screen('desktop', 'chromium', 1280, 720),
  ],
  webServer: {
    command: `npx http-server public -p ${port} -c-1 --silent`,
    port,
    reuseExistingServer: false,
  },
});
