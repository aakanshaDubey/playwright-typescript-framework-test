import { test, expect } from '../../src/fixtures';

test.describe('Cart', () => {
  test.beforeEach(async ({ loggedInPage }) => {
    await loggedInPage.addProductToCartByName('Sauce Labs Backpack');
    await loggedInPage.addProductToCartByName('Sauce Labs Bike Light');
    await loggedInPage.goToCart();
  });

  test('@smoke cart page loads with added items', async ({ cartPage }) => {
    await cartPage.expectLoaded();
    expect(await cartPage.getItemCount()).toBe(2);
  });

  test('@regression correct items appear in cart', async ({ cartPage }) => {
    await cartPage.expectItemPresent('Sauce Labs Backpack');
    await cartPage.expectItemPresent('Sauce Labs Bike Light');
  });

  test('@regression remove item from cart', async ({ cartPage }) => {
    await cartPage.removeItem('Sauce Labs Backpack');
    expect(await cartPage.getItemCount()).toBe(1);
    const names = await cartPage.getItemNames();
    expect(names).not.toContain('Sauce Labs Backpack');
  });

  test('@regression remove all items leaves empty cart', async ({ cartPage }) => {
    await cartPage.removeItem('Sauce Labs Backpack');
    await cartPage.removeItem('Sauce Labs Bike Light');
    await cartPage.expectEmpty();
  });

  test('@regression continue shopping returns to inventory', async ({ cartPage, page }) => {
    await cartPage.continueShopping();
    await expect(page).toHaveURL('/inventory.html');
  });

  test('@regression checkout button navigates forward', async ({ cartPage, page }) => {
    await cartPage.proceedToCheckout();
    await expect(page).toHaveURL('/checkout-step-one.html');
  });
});
