import { Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';

export class CartPage extends BasePage {
  readonly url = '/cart.html';

  private readonly pageTitle = this.locator('.title');
  private readonly cartItems = this.locator('.cart_item');
  private readonly checkoutButton = this.locator('[data-test="checkout"]');
  private readonly continueShoppingButton = this.locator('[data-test="continue-shopping"]');

  constructor(page: Page) {
    super(page);
  }

  async expectLoaded(): Promise<void> {
    await expect(this.pageTitle).toHaveText('Your Cart');
  }

  async getItemCount(): Promise<number> {
    return this.cartItems.count();
  }

  async getItemNames(): Promise<string[]> {
    return this.cartItems.locator('.inventory_item_name').allTextContents();
  }

  async removeItem(name: string): Promise<void> {
    const item = this.cartItems.filter({ hasText: name });
    await item.getByRole('button', { name: /remove/i }).click();
  }

  async expectItemPresent(name: string): Promise<void> {
    await expect(this.cartItems.filter({ hasText: name })).toBeVisible();
  }

  async expectEmpty(): Promise<void> {
    await expect(this.cartItems).toHaveCount(0);
  }

  async proceedToCheckout(): Promise<void> {
    await this.checkoutButton.click();
  }

  async continueShopping(): Promise<void> {
    await this.continueShoppingButton.click();
  }
}
