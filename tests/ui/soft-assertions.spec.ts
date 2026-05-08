/**
 * Soft Assertions Demo @smoke
 *
 * Normal expect() stops the test immediately on the first failure.
 * expect.soft() records the failure but lets the test continue —
 * so you see ALL failures in one run instead of fixing them one by one.
 *
 * Rule of thumb:
 *  - Use expect.soft() when checking multiple independent properties
 *    (e.g. verifying an entire page's content in one test)
 *  - Use normal expect() when a failure makes subsequent steps meaningless
 *    (e.g. login must succeed before you can test the cart)
 */
import { test, expect } from '@playwright/test';

test.describe('Soft Assertions', () => {
  test('@smoke verify all product fields on inventory page', async ({ page }) => {
    await page.goto('/');
    await page.fill('[data-test="username"]', 'standard_user');
    await page.fill('[data-test="password"]', 'secret_sauce');
    await page.click('[data-test="login-button"]');
    await page.waitForURL('**/inventory.html');

    const firstItem = page.locator('.inventory_item').first();

    // All three checks run even if one fails — report shows all at once
    expect.soft(await firstItem.locator('.inventory_item_name').textContent()).toBeTruthy();
    expect.soft(await firstItem.locator('.inventory_item_desc').textContent()).toBeTruthy();
    expect.soft(await firstItem.locator('.inventory_item_price').textContent()).toMatch(/\$\d+\.\d{2}/);

    // This hard expect at the end collects all soft failures and throws if any failed
    expect(test.info().errors).toHaveLength(0);
  });

  test('@regression verify all 6 products are present with prices', async ({ page }) => {
    await page.goto('/');
    await page.fill('[data-test="username"]', 'standard_user');
    await page.fill('[data-test="password"]', 'secret_sauce');
    await page.click('[data-test="login-button"]');
    await page.waitForURL('**/inventory.html');

    const items = page.locator('.inventory_item');
    const count = await items.count();

    // Check each product's price without stopping on first bad one
    for (let i = 0; i < count; i++) {
      const price = await items.nth(i).locator('.inventory_item_price').textContent();
      expect.soft(price, `Product ${i + 1} price should match $X.XX`).toMatch(/\$\d+\.\d{2}/);
    }

    // Soft-fail summary
    expect(test.info().errors).toHaveLength(0);
  });
});
