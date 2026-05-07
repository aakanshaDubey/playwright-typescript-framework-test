import { Page, expect } from '@playwright/test';
import { BasePage } from './BasePage';
import { User } from '../types';

export class LoginPage extends BasePage {
  readonly url = '/';

  private readonly usernameInput = this.locator('#user-name');
  private readonly passwordInput = this.locator('#password');
  private readonly loginButton = this.locator('#login-button');
  private readonly errorMessage = this.locator('[data-test="error"]');

  constructor(page: Page) {
    super(page);
  }

  async login(user: User): Promise<void> {
    await this.usernameInput.fill(user.username);
    await this.passwordInput.fill(user.password);
    await this.loginButton.click();
  }

  async expectError(message: string): Promise<void> {
    await expect(this.errorMessage).toBeVisible();
    await expect(this.errorMessage).toContainText(message);
  }

  async expectLoginFormVisible(): Promise<void> {
    await expect(this.usernameInput).toBeVisible();
    await expect(this.passwordInput).toBeVisible();
    await expect(this.loginButton).toBeVisible();
  }
}
