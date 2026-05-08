/**
 * Hooks Demo @smoke
 *
 * Shows all four Playwright test hooks in one file so you can see
 * exactly when each one runs:
 *
 *  beforeAll  — once before the first test in this describe block (worker-scoped)
 *  beforeEach — before every individual test
 *  afterEach  — after every individual test (runs even on failure)
 *  afterAll   — once after the last test in this describe block
 *
 * Global hooks (run once across all workers) live in:
 *  src/setup/global-setup.ts      ← registered in playwright.config.ts
 *  src/setup/global-teardown.ts   ← registered in playwright.config.ts
 */
import { test, expect } from '@playwright/test';

test.describe('Hooks Demo @smoke', () => {
  // ── suite-level: run once per worker, not per test ──────────────────────
  test.beforeAll(async () => {
    // Ideal for: creating a shared API resource, opening a DB connection,
    // generating a one-time auth token used by all tests in this suite.
    console.log('[beforeAll]  Suite setup — runs once before all tests');
  });

  test.afterAll(async () => {
    // Ideal for: deleting resources created in beforeAll, closing connections.
    console.log('[afterAll]   Suite teardown — runs once after all tests');
  });

  // ── test-level: run before/after every individual test ──────────────────
  test.beforeEach(async ({ page }) => {
    // Ideal for: navigating to the start URL, clearing cookies, resetting state.
    console.log('[beforeEach] Navigate to home page');
    await page.goto('/');
  });

  test.afterEach(async ({ page }, testInfo) => {
    // Ideal for: capturing extra debug info on failure, cleaning up test data.
    if (testInfo.status !== testInfo.expectedStatus) {
      // On unexpected failure, attach a screenshot for debugging
      const screenshot = await page.screenshot();
      await testInfo.attach('failure-screenshot', {
        body: screenshot,
        contentType: 'image/png',
      });
    }
    console.log(`[afterEach]  "${testInfo.title}" → ${testInfo.status}`);
  });

  // ── tests ────────────────────────────────────────────────────────────────
  test('login page renders the username field', async ({ page }) => {
    await expect(page.locator('[data-test="username"]')).toBeVisible();
  });

  test('login page renders the password field', async ({ page }) => {
    await expect(page.locator('[data-test="password"]')).toBeVisible();
  });

  test('login page renders the login button', async ({ page }) => {
    await expect(page.locator('[data-test="login-button"]')).toBeVisible();
  });
});
