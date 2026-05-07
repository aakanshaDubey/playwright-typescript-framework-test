import { test as base, expect } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';
import { CartPage } from '../pages/CartPage';
import { ApiClient } from '../utils/ApiClient';
import { Users } from '../utils/TestData';

export { expect };

const GITHUB_API = 'https://api.github.com';

interface AppFixtures {
  loginPage: LoginPage;
  inventoryPage: InventoryPage;
  cartPage: CartPage;
  apiClient: ApiClient;
  /** Lands on /inventory.html already logged in as standard_user */
  loggedInPage: InventoryPage;
  /**
   * ApiClient pre-configured for GitHub REST API.
   * Works unauthenticated (rate-limited to 60 req/hr).
   * Set GITHUB_TOKEN in .env for 5 000 req/hr and private-repo access.
   */
  githubClient: ApiClient;
}

export const test = base.extend<AppFixtures>({
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },

  inventoryPage: async ({ page }, use) => {
    await use(new InventoryPage(page));
  },

  cartPage: async ({ page }, use) => {
    await use(new CartPage(page));
  },

  apiClient: async ({ request }, use) => {
    const baseUrl = process.env.API_BASE_URL ?? 'https://reqres.in';
    await use(new ApiClient(request, baseUrl));
  },

  loggedInPage: async ({ page }, use) => {
    const login = new LoginPage(page);
    await login.goto();
    await login.login(Users.standard);
    const inventory = new InventoryPage(page);
    await inventory.expectLoaded();
    await use(inventory);
  },

  githubClient: async ({ playwright }, use) => {
    const token = process.env.GITHUB_TOKEN;
    const ctx = await playwright.request.newContext({
      baseURL: GITHUB_API,
      extraHTTPHeaders: {
        Accept: 'application/vnd.github+json',
        'X-GitHub-Api-Version': '2022-11-28',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
    });
    await use(new ApiClient(ctx, GITHUB_API));
    await ctx.dispose();
  },
});
