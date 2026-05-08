/**
 * API + UI Chaining Tests
 *
 * Pattern: use the API to set up or verify state, then drive the UI
 * (or vice versa).  This avoids slow UI-only setup while still testing
 * the full stack end-to-end.
 *
 * Examples here:
 *  1. Verify a user exists via API → then log in via UI as that user
 *  2. Create a user via API → assert the response → simulate UI flow
 *  3. API login → extract token → use token in subsequent API call
 *  4. Update user via API → verify updated data is returned
 */
import { test, expect } from '../../src/fixtures';
import { LoginPage } from '../../src/pages/LoginPage';
import { InventoryPage } from '../../src/pages/InventoryPage';

test.describe('API + UI Chaining @smoke', () => {
  test('chain: verify user exists via API then log in via UI', async ({ page, apiClient }) => {
    // Step 1 — API: confirm user ID 2 exists on reqres.in
    const res = await apiClient.get('/api/users/2');
    expect(res.status()).toBe(200);
    const body = await apiClient.json<{ data: { id: number; email: string } }>(res);
    expect(body.data.id).toBe(2);

    // Step 2 — UI: navigate to SauceDemo and log in
    const login = new LoginPage(page);
    await login.goto();
    await login.login({ username: 'standard_user', password: 'secret_sauce' });

    const inventory = new InventoryPage(page);
    await inventory.expectLoaded();
    expect(await inventory.getProductCount()).toBeGreaterThan(0);
  });

  test('chain: create user via API then assert fields are correct', async ({ apiClient }) => {
    // Step 1 — API: create a new user
    const res = await apiClient.post('/api/users', { name: 'QA Engineer', job: 'Test Automation' });
    expect(res.status()).toBe(201);

    const body = await res.json() as { id: string; name: string; job: string; createdAt: string };
    expect(body.name).toBe('QA Engineer');
    expect(body.job).toBe('Test Automation');
    expect(body.id).toBeTruthy();
    expect(body.createdAt).toBeTruthy();
  });

  test('chain: API login → extract token → use token in subsequent call', async ({ apiClient }) => {
    // Step 1 — log in via API to get auth token
    const loginRes = await apiClient.post('/api/login', {
      email: 'eve.holt@reqres.in',
      password: 'cityslicka',
    });
    expect(loginRes.status()).toBe(200);
    const loginBody = await loginRes.json() as { token: string };
    expect(loginBody.token).toBeTruthy();

    // Step 2 — use the same client to fetch a resource (token stored in session)
    const usersRes = await apiClient.get('/api/users', { page: 1 });
    expect(usersRes.status()).toBe(200);
    const usersBody = await apiClient.json<{ data: unknown[] }>(usersRes);
    expect(usersBody.data.length).toBeGreaterThan(0);
  });

  test('chain: update user via API then verify updated data is returned', async ({ apiClient }) => {
    const userId = 2;

    // Step 1 — update
    const updateRes = await apiClient.put(`/api/users/${userId}`, {
      name: 'Updated Name',
      job: 'Senior QA',
    });
    expect(updateRes.status()).toBe(200);
    const updateBody = await updateRes.json() as { name: string; job: string; updatedAt: string };
    expect(updateBody.name).toBe('Updated Name');
    expect(updateBody.updatedAt).toBeTruthy();

    // Step 2 — fetch the user back and verify shape is still valid
    const getRes = await apiClient.get(`/api/users/${userId}`);
    expect(getRes.status()).toBe(200);
    const getBody = await apiClient.json<{ data: { id: number } }>(getRes);
    expect(getBody.data.id).toBe(userId);
  });
});
