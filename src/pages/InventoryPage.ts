import { Page, Locator, expect } from '@playwright/test';
import { BasePage } from './BasePage';
import { SortOptions } from '../utils/TestData';

export class InventoryPage extends BasePage {
  readonly url = '/inventory.html';

  private readonly pageTitle = this.locator('.title');
  private readonly productList = this.locator('.inventory_list');
  private readonly productItems = this.locator('.inventory_item');
  private readonly sortDropdown = this.locator('[data-test="product-sort-container"]');
  private readonly cartBadge = this.locator('.shopping_cart_badge');
  private readonly cartLink = this.locator('.shopping_cart_link');
  private readonly hamburgerMenu = this.locator('#react-burger-menu-btn');

  constructor(page: Page) {
    super(page);
  }

  protected async waitForReady(): Promise<void> {
    await this.productList.waitFor({ state: 'visible' });
  }

  async expectLoaded(): Promise<void> {
    await expect(this.pageTitle).toHaveText('Products');
    await expect(this.productList).toBeVisible();
  }

  async getProductCount(): Promise<number> {
    return this.productItems.count();
  }

  async addProductToCartByName(name: string): Promise<void> {
    const item = this.productItems.filter({ hasText: name });
    await item.getByRole('button', { name: /add to cart/i }).click();
  }

  async removeProductFromCartByName(name: string): Promise<void> {
    const item = this.productItems.filter({ hasText: name });
    await item.getByRole('button', { name: /remove/i }).click();
  }

  async sortBy(option: typeof SortOptions[keyof typeof SortOptions]): Promise<void> {
    await this.sortDropdown.selectOption(option);
  }

  async getProductNames(): Promise<string[]> {
    return this.productItems.locator('.inventory_item_name').allTextContents();
  }

  async getProductPrices(): Promise<number[]> {
    const texts = await this.productItems.locator('.inventory_item_price').allTextContents();
    return texts.map((t) => parseFloat(t.replace('$', '')));
  }

  async getCartCount(): Promise<number> {
    const visible = await this.cartBadge.isVisible();
    if (!visible) return 0;
    const text = await this.cartBadge.textContent();
    return parseInt(text ?? '0', 10);
  }

  async goToCart(): Promise<void> {
    await this.cartLink.click();
  }

  async openMenu(): Promise<void> {
    await this.hamburgerMenu.click();
  }

  async logout(): Promise<void> {
    await this.openMenu();
    await this.page.getByRole('link', { name: 'Logout' }).click();
  }

  productItem(name: string): Locator {
    return this.productItems.filter({ hasText: name });
  }
}
