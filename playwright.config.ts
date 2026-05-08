import { defineConfig, devices, type ReporterDescription } from '@playwright/test';
import dotenv from 'dotenv';
import { envConfig } from './src/config/environments';
dotenv.config();

const baseReporters: ReporterDescription[] = [
  ['list'],
  ['html', { outputFolder: 'playwright-report', open: 'never' }],
  ['junit', { outputFile: 'test-results/results.xml' }],
  ['allure-playwright', { detail: true, outputFolder: 'allure-results', suiteTitle: true }],
  ['./src/reporters/CustomReporter.ts'],
];

export default defineConfig({
  testDir: './tests',
  globalSetup: './src/setup/global-setup.ts',
  globalTeardown: './src/setup/global-teardown.ts',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 1,
  workers: process.env.CI ? 2 : undefined,
  timeout: 30_000,
  expect: {
    timeout: 8_000,
    toHaveScreenshot: {
      maxDiffPixelRatio: 0.02,
      animations: 'disabled',
    },
  },

  reporter: process.env.CI ? [...baseReporters, ['github']] : baseReporters,

  use: {
    baseURL: process.env.BASE_URL ?? envConfig.baseUrl,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'on-first-retry',
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
  },

  projects: [
    // ── Auth setup: logs in once and saves session to .auth/user.json ──────
    {
      name: 'setup',
      testMatch: '**/auth-setup.ts',
    },

    // ── UI projects ──────────────────────────────────────
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
      testIgnore: 'tests/api/**',
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
      testIgnore: 'tests/api/**',
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
      testIgnore: 'tests/api/**',
    },
    {
      name: 'mobile-chrome',
      use: { ...devices['Pixel 7'] },
      testIgnore: 'tests/api/**',
    },

    // ── Logged-in project: skips login form using saved storage state ─────
    {
      name: 'logged-in',
      use: {
        ...devices['Desktop Chrome'],
        storageState: '.auth/user.json',
      },
      testMatch: 'tests/ui/storage-state.spec.ts',
      dependencies: ['setup'],
    },

    // ── API project (no browser) ──────────────────────────
    {
      name: 'api',
      testMatch: 'tests/api/**/*.spec.ts',
      use: {
        baseURL: process.env.API_BASE_URL ?? envConfig.apiUrl,
        extraHTTPHeaders: {
          Accept: 'application/json',
          ...(process.env.REQRES_API_KEY
            ? { 'x-api-key': process.env.REQRES_API_KEY }
            : {}),
        },
      },
    },
  ],

  snapshotDir: './tests/snapshots',
  outputDir: 'test-results',
});
