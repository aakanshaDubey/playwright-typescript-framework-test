import { test, expect } from '../../src/fixtures';
import users from '../../test-data/users.json';
import products from '../../test-data/products.json';

/**
 * Data-driven tests — test inputs and expectations come from JSON files.
 * This pattern is essential in enterprise frameworks where test data is
 * managed separately from test logic (e.g. from a spreadsheet or database).
 */

test.describe('Login — data-driven', () => {
  for (const user of users) {
    test(`@regression ${user.scenario}`, async ({ loginPage, page }) => {
      await loginPage.goto();
      await loginPage.login({ username: user.username, password: user.password });

      if (user.expectedResult === 'success') {
        await expect(page).toHaveURL(user.expectedUrl!);
      } else {
        await loginPage.expectError(user.expectedError!);
      }
    });
  }
});

test.describe('Products — data-driven price validation', () => {
  test.beforeEach(async ({ loggedInPage: _loggedInPage }) => {
    // loggedInPage fixture handles login — tests start on inventory
  });

  for (const product of products) {
    test(`@regression ${product.name} shows correct price`, async ({
      loggedInPage,
      page: _page,
    }) => {
      const item = loggedInPage.productItem(product.name);
      await expect(item.locator('.inventory_item_price')).toHaveText(product.expectedPrice);
    });
  }
});
