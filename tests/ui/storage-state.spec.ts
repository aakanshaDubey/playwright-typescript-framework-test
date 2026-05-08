/**
 * Storage State Tests @smoke
 *
 * These tests run under the 'logged-in' project which has storageState
 * pre-loaded from .auth/user.json (written by src/setup/auth-setup.ts).
 *
 * The browser starts ALREADY logged in — no username/password filled,
 * no login button clicked. This saves several seconds per test when you
 * have a large suite that all needs an authenticated session.
 */
import { test, expect } from '@playwright/test';

test.describe('Storage State — pre-authenticated session @smoke', () => {
  test('lands on inventory page without logging in', async ({ page }) => {
    // No login steps — the session cookie is already in the browser context
    await page.goto('/inventory.html');
    await expect(page.locator('.inventory_list')).toBeVisible();
    await expect(page).toHaveURL(/inventory/);
  });

  test('cart is accessible without re-logging in', async ({ page }) => {
    await page.goto('/inventory.html');
    await page.locator('.shopping_cart_link').click();
    await expect(page).toHaveURL(/cart/);
  });

  test('session persists across page navigations', async ({ page }) => {
    await page.goto('/inventory.html');
    await page.goto('/cart.html');
    // If session expired we'd be redirected to /; still on cart means auth is intact
    await expect(page).toHaveURL(/cart/);
  });
});
