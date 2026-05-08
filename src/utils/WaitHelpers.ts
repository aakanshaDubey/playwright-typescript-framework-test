import { Page, Locator, expect } from '@playwright/test';

/**
 * Stability helpers — wrappers around common "wait for X" patterns
 * that make tests more resilient to slow renders, animations, and
 * intermittent network delays.
 */
export class WaitHelpers {
  constructor(private page: Page) {}

  /** Wait until the network has been idle for at least 500 ms. */
  async waitForNetworkIdle(timeout = 10_000): Promise<void> {
    await this.page.waitForLoadState('networkidle', { timeout });
  }

  /** Wait for a locator to be both visible and enabled before interacting. */
  async waitForReady(locator: Locator, timeout = 8_000): Promise<void> {
    await locator.waitFor({ state: 'visible', timeout });
    await expect(locator).toBeEnabled({ timeout });
  }

  /** Poll a URL until the response status matches the expected code. */
  async waitForApiStatus(
    url: string,
    expectedStatus: number,
    { interval = 1_000, timeout = 15_000 }: { interval?: number; timeout?: number } = {},
  ): Promise<void> {
    const deadline = Date.now() + timeout;
    while (Date.now() < deadline) {
      const res = await this.page.request.get(url);
      if (res.status() === expectedStatus) return;
      await this.page.waitForTimeout(interval);
    }
    throw new Error(`URL ${url} did not return ${expectedStatus} within ${timeout}ms`);
  }

  /** Retry a callback up to maxAttempts times, waiting retryDelay between each. */
  async retry<T>(
    action: () => Promise<T>,
    { maxAttempts = 3, retryDelay = 500 }: { maxAttempts?: number; retryDelay?: number } = {},
  ): Promise<T> {
    let lastError: unknown;
    for (let attempt = 1; attempt <= maxAttempts; attempt++) {
      try {
        return await action();
      } catch (err) {
        lastError = err;
        if (attempt < maxAttempts) await this.page.waitForTimeout(retryDelay);
      }
    }
    throw lastError;
  }

  /** Wait for a locator's text to match a regexp (polls until timeout). */
  async waitForText(locator: Locator, pattern: RegExp | string, timeout = 8_000): Promise<void> {
    await expect(locator).toHaveText(pattern, { timeout });
  }

  /** Wait for the page URL to include a given substring. */
  async waitForNavigation(urlSubstring: string, timeout = 15_000): Promise<void> {
    await this.page.waitForURL(`**/*${urlSubstring}*`, { timeout });
  }

  /** Scroll an element into view before interacting (avoids "not in viewport" errors). */
  async scrollIntoView(locator: Locator): Promise<void> {
    await locator.scrollIntoViewIfNeeded();
  }
}
