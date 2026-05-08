/**
 * test.step() Demo @smoke
 *
 * test.step() wraps a block of actions under a named step.
 * These steps appear as nested entries in:
 *  - Playwright HTML report (collapsible tree)
 *  - Allure report (timeline + nested steps with screenshots)
 *
 * Why it matters:
 *  - Failures show exactly WHICH step failed, not just which test
 *  - Reports become readable by non-engineers (product, QA leads)
 *  - Steps can be reused across tests as plain async functions
 */
import { test, expect } from '@playwright/test';

// Reusable step functions — each wraps related actions under one label
async function loginStep(page: import('@playwright/test').Page): Promise<void> {
  await test.step('Log in as standard_user', async () => {
    await page.goto('/');
    await page.fill('[data-test="username"]', 'standard_user');
    await page.fill('[data-test="password"]', 'secret_sauce');
    await page.click('[data-test="login-button"]');
    await page.waitForURL('**/inventory.html');
  });
}

async function addToCartStep(page: import('@playwright/test').Page, productName: string): Promise<void> {
  await test.step(`Add "${productName}" to cart`, async () => {
    const item = page.locator('.inventory_item').filter({ hasText: productName });
    await item.getByRole('button', { name: /add to cart/i }).click();
  });
}

async function verifyCartCountStep(page: import('@playwright/test').Page, expected: number): Promise<void> {
  await test.step(`Verify cart badge shows ${expected}`, async () => {
    await expect(page.locator('.shopping_cart_badge')).toHaveText(String(expected));
  });
}

// ── Tests ────────────────────────────────────────────────────────────────────

test.describe('test.step() named steps', () => {
  test('@smoke add two items — steps visible in report', async ({ page }) => {
    await loginStep(page);
    await addToCartStep(page, 'Sauce Labs Backpack');
    await addToCartStep(page, 'Sauce Labs Bike Light');
    await verifyCartCountStep(page, 2);
  });

  test('@smoke checkout flow — each stage is a named step', async ({ page }) => {
    await loginStep(page);
    await addToCartStep(page, 'Sauce Labs Onesie');

    await test.step('Navigate to cart', async () => {
      await page.locator('.shopping_cart_link').click();
      await expect(page).toHaveURL(/cart/);
    });

    await test.step('Proceed to checkout', async () => {
      await page.click('[data-test="checkout"]');
      await expect(page).toHaveURL(/checkout-step-one/);
    });

    await test.step('Fill shipping information', async () => {
      await page.fill('[data-test="firstName"]', 'Test');
      await page.fill('[data-test="lastName"]', 'User');
      await page.fill('[data-test="postalCode"]', '12345');
      await page.click('[data-test="continue"]');
      await expect(page).toHaveURL(/checkout-step-two/);
    });
  });
});
