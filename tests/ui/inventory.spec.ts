import { test, expect } from '../../src/fixtures';
import { SortOptions } from '../../src/utils/TestData';

test.describe('Inventory', () => {
  test('@smoke inventory page loads with products', async ({ loggedInPage }) => {
    const count = await loggedInPage.getProductCount();
    expect(count).toBeGreaterThan(0);
  });

  test('@smoke all 6 products are displayed', async ({ loggedInPage }) => {
    const count = await loggedInPage.getProductCount();
    expect(count).toBe(6);
  });

  test('@regression sort by name A-Z', async ({ loggedInPage }) => {
    await loggedInPage.sortBy(SortOptions.nameAZ);
    const names = await loggedInPage.getProductNames();
    const sorted = [...names].sort();
    expect(names).toEqual(sorted);
  });

  test('@regression sort by name Z-A', async ({ loggedInPage }) => {
    await loggedInPage.sortBy(SortOptions.nameZA);
    const names = await loggedInPage.getProductNames();
    const sorted = [...names].sort().reverse();
    expect(names).toEqual(sorted);
  });

  test('@regression sort by price low to high', async ({ loggedInPage }) => {
    await loggedInPage.sortBy(SortOptions.priceLowHigh);
    const prices = await loggedInPage.getProductPrices();
    const sorted = [...prices].sort((a, b) => a - b);
    expect(prices).toEqual(sorted);
  });

  test('@regression sort by price high to low', async ({ loggedInPage }) => {
    await loggedInPage.sortBy(SortOptions.priceHighLow);
    const prices = await loggedInPage.getProductPrices();
    const sorted = [...prices].sort((a, b) => b - a);
    expect(prices).toEqual(sorted);
  });

  test('@regression add single item updates cart badge', async ({ loggedInPage }) => {
    expect(await loggedInPage.getCartCount()).toBe(0);
    await loggedInPage.addProductToCartByName('Sauce Labs Backpack');
    expect(await loggedInPage.getCartCount()).toBe(1);
  });

  test('@regression add multiple items updates cart badge correctly', async ({ loggedInPage }) => {
    await loggedInPage.addProductToCartByName('Sauce Labs Backpack');
    await loggedInPage.addProductToCartByName('Sauce Labs Bike Light');
    expect(await loggedInPage.getCartCount()).toBe(2);
  });

  test('@regression remove item decrements cart badge', async ({ loggedInPage }) => {
    await loggedInPage.addProductToCartByName('Sauce Labs Backpack');
    await loggedInPage.removeProductFromCartByName('Sauce Labs Backpack');
    expect(await loggedInPage.getCartCount()).toBe(0);
  });

  test('@regression user can log out from inventory', async ({ loggedInPage, page }) => {
    await loggedInPage.logout();
    await expect(page).toHaveURL('/');
  });
});
