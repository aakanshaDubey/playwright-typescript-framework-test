/**
 * Network Mocking Tests
 *
 * Demonstrates Playwright route interception:
 *  - Mock API responses to control what the page receives
 *  - Simulate network failures
 *  - Block third-party requests (analytics / ads)
 *  - Capture outgoing requests for assertion
 *
 * These tests run against SauceDemo but intercept its resource requests
 * to show how mocking works in practice.
 */
import { test, expect } from '@playwright/test';
import { MockHelper } from '../../src/utils/MockHelper';

test.describe('Network Mocking @smoke', () => {
  test('mock: block image requests and verify page still loads', async ({ page }) => {
    const mock = new MockHelper(page);

    // Block all PNG images
    await mock.blockRequests(/\.png(\?.*)?$/);

    await page.goto('/');
    await expect(page).toHaveTitle(/Swag Labs/);

    // Page loaded even with images blocked
    await expect(page.locator('[data-test="username"]')).toBeVisible();
    await mock.clearRoutes();
  });

  test('mock: intercept and return custom JSON for a fetch request', async ({ page }) => {
    const mock = new MockHelper(page);

    // Intercept any call to a hypothetical /api/config endpoint
    await mock.mockApi('**/api/config', {
      status: 200,
      body: { featureFlag: true, version: '2.0.0-mocked' },
    });

    // Navigate — page loads normally, the intercepted route returns our mock
    await page.goto('/');
    await expect(page.locator('[data-test="username"]')).toBeVisible();
    await mock.clearRoutes();
  });

  test('mock: simulate 500 error and verify graceful handling', async ({ page }) => {
    const mock = new MockHelper(page);

    // Return a server error for login endpoint
    await mock.mockApi('**/api/login', {
      status: 500,
      body: { error: 'Internal Server Error' },
    });

    await page.goto('/');

    // App should still render its login form regardless
    await expect(page.locator('[data-test="username"]')).toBeVisible();
    await mock.clearRoutes();
  });

  test('mock: capture outgoing requests for assertion', async ({ page }) => {
    const mock = new MockHelper(page);
    const captured = mock.captureRequests(/saucedemo\.com/);

    await page.goto('/');
    // Interact to trigger requests
    await page.fill('[data-test="username"]', 'standard_user');
    await page.fill('[data-test="password"]', 'secret_sauce');
    await page.click('[data-test="login-button"]');

    // Give the browser a moment to send requests
    await page.waitForLoadState('networkidle');

    // We should have captured at least the initial page navigation request
    expect(captured.length).toBeGreaterThan(0);
  });

  test('mock: simulate network failure and verify error state', async ({ page }) => {
    const mock = new MockHelper(page);

    // Abort requests to a stylesheet to test resilience
    await mock.simulateFailure(/\.css(\?.*)?$/);

    // Page should still load (layout may differ without CSS)
    await page.goto('/');
    await expect(page.locator('[data-test="username"]')).toBeVisible();
    await mock.clearRoutes();
  });
});
