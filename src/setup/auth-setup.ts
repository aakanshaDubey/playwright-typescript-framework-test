/**
 * Auth setup — runs once before any test that needs a logged-in session.
 *
 * Logs in via the UI once, saves the browser storage (cookies + localStorage)
 * to a file. Tests that use the 'logged-in' storageState project skip the
 * login form entirely — much faster than logging in before every test.
 */
import { chromium } from '@playwright/test';
import path from 'path';

export const STORAGE_STATE_PATH = path.join(__dirname, '../../.auth/user.json');

async function authSetup(): Promise<void> {
  const browser = await chromium.launch();
  const page = await browser.newPage();

  await page.goto(process.env.BASE_URL ?? 'https://www.saucedemo.com');
  await page.fill('[data-test="username"]', process.env.STANDARD_USER ?? 'standard_user');
  await page.fill('[data-test="password"]', process.env.USER_PASSWORD ?? 'secret_sauce');
  await page.click('[data-test="login-button"]');
  await page.waitForURL('**/inventory.html');

  // Save the authenticated session to disk
  await page.context().storageState({ path: STORAGE_STATE_PATH });
  await browser.close();

  console.log(`[auth-setup] Session saved to ${STORAGE_STATE_PATH}`);
}

export default authSetup;
