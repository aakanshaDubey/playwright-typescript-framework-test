import { test, expect } from '../../src/fixtures';

/**
 * Visual regression tests — captures screenshots and compares against stored baselines.
 *
 * First run: generates baseline snapshots in tests/ui/__snapshots__/
 * Subsequent runs: compares against baselines — fails if pixels differ beyond threshold
 *
 * Update baselines: npm run update:snapshots
 */

test.describe('Visual Regression', () => {
  test('@visual login page matches baseline', async ({ loginPage, page }) => {
    await loginPage.goto();
    await expect(page).toHaveScreenshot('login-page.png', {
      maxDiffPixelRatio: 0.02, // allow 2% pixel difference (fonts, anti-aliasing)
    });
  });

  test('@visual inventory page matches baseline', async ({ loggedInPage: _loggedInPage, page }) => {
    await expect(page).toHaveScreenshot('inventory-page.png', {
      maxDiffPixelRatio: 0.02,
    });
  });

  test('@visual cart page matches baseline', async ({ loggedInPage, page }) => {
    await loggedInPage.addProductToCartByName('Sauce Labs Backpack');
    await loggedInPage.goToCart();
    await expect(page).toHaveScreenshot('cart-page.png', {
      maxDiffPixelRatio: 0.02,
    });
  });

  test('@visual login error state matches baseline', async ({ loginPage, page }) => {
    await loginPage.goto();
    await loginPage.login({ username: 'wrong', password: 'wrong' });
    await expect(page).toHaveScreenshot('login-error.png', {
      maxDiffPixelRatio: 0.02,
    });
  });
});
