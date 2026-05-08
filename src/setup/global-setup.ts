import { FullConfig } from '@playwright/test';

/**
 * Global setup — runs ONCE before the entire test suite starts.
 *
 * Use it for:
 *  - Verifying that target environments are reachable
 *  - Seeding shared test data (users, DB records)
 *  - Generating auth tokens / storage-state files that all workers share
 */
async function globalSetup(config: FullConfig): Promise<void> {
  const baseUrl = config.projects[0]?.use?.baseURL ?? process.env.BASE_URL;
  console.log(`\n[global-setup] Target: ${baseUrl}`);
  console.log(`[global-setup] Environment: ${process.env.ENV ?? 'staging'}`);
  console.log('[global-setup] Suite initialisation complete.\n');

  // Example — verify the UI target is reachable before spending runner minutes:
  // const { chromium } = await import('@playwright/test');
  // const browser = await chromium.launch();
  // const page = await browser.newPage();
  // await page.goto(baseUrl!);
  // await browser.close();
}

export default globalSetup;
