import { Page, Route, Request } from '@playwright/test';

export interface MockResponse {
  status?: number;
  contentType?: string;
  body?: unknown;
  headers?: Record<string, string>;
}

export class MockHelper {
  constructor(private page: Page) {}

  /** Intercept a URL pattern and return a custom JSON response. */
  async mockApi(urlPattern: string | RegExp, response: MockResponse): Promise<void> {
    await this.page.route(urlPattern, (route: Route) => {
      route.fulfill({
        status: response.status ?? 200,
        contentType: response.contentType ?? 'application/json',
        body: typeof response.body === 'string'
          ? response.body
          : JSON.stringify(response.body ?? {}),
        headers: response.headers,
      });
    });
  }

  /** Simulate a network failure for a URL pattern. */
  async simulateFailure(urlPattern: string | RegExp): Promise<void> {
    await this.page.route(urlPattern, (route: Route) => {
      route.abort('failed');
    });
  }

  /** Simulate a slow network response (adds artificial delay). */
  async simulateSlow(urlPattern: string | RegExp, delayMs: number, response: MockResponse): Promise<void> {
    await this.page.route(urlPattern, async (route: Route) => {
      await new Promise(r => setTimeout(r, delayMs));
      route.fulfill({
        status: response.status ?? 200,
        contentType: response.contentType ?? 'application/json',
        body: JSON.stringify(response.body ?? {}),
      });
    });
  }

  /** Block all requests matching a URL pattern (e.g. analytics, ads). */
  async blockRequests(urlPattern: string | RegExp): Promise<void> {
    await this.page.route(urlPattern, (route: Route) => {
      route.abort('blockedbyclient');
    });
  }

  /** Capture all requests matching a URL pattern for later assertion. */
  captureRequests(urlPattern: string | RegExp): Request[] {
    const captured: Request[] = [];
    this.page.on('request', (req: Request) => {
      const url = req.url();
      const matches = urlPattern instanceof RegExp
        ? urlPattern.test(url)
        : url.includes(urlPattern as string);
      if (matches) captured.push(req);
    });
    return captured;
  }

  /** Remove all route handlers (clean up after tests). */
  async clearRoutes(): Promise<void> {
    await this.page.unrouteAll({ behavior: 'ignoreErrors' });
  }
}
