/**
 * Stability Helpers Tests
 *
 * Shows WaitHelpers in action — each test intentionally uses a helper
 * rather than bare page.waitForTimeout or hard sleeps.
 */
import { test, expect } from '@playwright/test';
import { WaitHelpers } from '../../src/utils/WaitHelpers';

test.describe('Stability Helpers @smoke', () => {
  test('waitForReady: element is visible and enabled before click', async ({ page }) => {
    const wait = new WaitHelpers(page);

    await page.goto('/');
    const loginBtn = page.locator('[data-test="login-button"]');

    // Ensure button is stable before we interact
    await wait.waitForReady(loginBtn);
    await expect(loginBtn).toBeVisible();
    await expect(loginBtn).toBeEnabled();
  });

  test('waitForNavigation: URL contains expected path after login', async ({ page }) => {
    const wait = new WaitHelpers(page);

    await page.goto('/');
    await page.fill('[data-test="username"]', 'standard_user');
    await page.fill('[data-test="password"]', 'secret_sauce');
    await page.click('[data-test="login-button"]');

    // Use helper instead of hardcoded waitForURL
    await wait.waitForNavigation('inventory');
    await expect(page).toHaveURL(/inventory/);
  });

  test('waitForNetworkIdle: page is fully settled after navigation', async ({ page }) => {
    const wait = new WaitHelpers(page);

    await page.goto('/');
    await wait.waitForNetworkIdle();

    // After network idle, all elements should be rendered
    await expect(page.locator('[data-test="username"]')).toBeVisible();
  });

  test('retry: retries a flaky assertion until it passes', async ({ page }) => {
    const wait = new WaitHelpers(page);

    await page.goto('/');
    await page.fill('[data-test="username"]', 'standard_user');
    await page.fill('[data-test="password"]', 'secret_sauce');
    await page.click('[data-test="login-button"]');

    // Retry wrapper — in real tests this handles intermittent render delays
    await wait.retry(async () => {
      await expect(page.locator('.inventory_list')).toBeVisible();
    });
  });

  test('scrollIntoView: scroll item into view before asserting', async ({ page }) => {
    const wait = new WaitHelpers(page);

    await page.goto('/');
    await page.fill('[data-test="username"]', 'standard_user');
    await page.fill('[data-test="password"]', 'secret_sauce');
    await page.click('[data-test="login-button"]');

    // Last item may be below fold — scroll it into view first
    const lastItem = page.locator('.inventory_item').last();
    await wait.scrollIntoView(lastItem);
    await expect(lastItem).toBeVisible();
  });
});
