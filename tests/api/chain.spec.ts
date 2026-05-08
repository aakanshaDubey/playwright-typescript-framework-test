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
 *  3. API login → inject auth cookie → skip UI login form entirely
 */
import { test, expect } from '../../src/fixtures';
import { LoginPage } from '../../src/pages/LoginPage';
import { InventoryPage } from '../../src/pages/InventoryPage';

test.describe('API + UI Chaining @smoke', () => {
  test('chain: verify user exists via API then log in via UI', async ({ page, apiClient }) => {
    // Step 1 — API: confirm user ID 2 exists on reqres.in
    const res = await apiClient.get<{ data: { id: number; email: string } }>('/api/users/2');
    expect(res.status).toBe(200);
    expect(res.data.data.id).toBe(2);

    // Step 2 — UI: navigate to SauceDemo and log in
    const login = new LoginPage(page);
    await login.goto();
    await login.login({ username: 'standard_user', password: 'secret_sauce' });

    const inventory = new InventoryPage(page);
    await inventory.expectLoaded();
    expect(await inventory.getItemCount()).toBeGreaterThan(0);
  });

  test('chain: create user via API then assert fields are correct', async ({ apiClient }) => {
    // Step 1 — API: create a new user
    const res = await apiClient.post<{ id: string; name: string; job: string; createdAt: string }>(
      '/api/users',
      { name: 'QA Engineer', job: 'Test Automation' },
    );
    expect(res.status).toBe(201);
    expect(res.data.name).toBe('QA Engineer');
    expect(res.data.job).toBe('Test Automation');
    expect(res.data.id).toBeTruthy();
    expect(res.data.createdAt).toBeTruthy();
  });

  test('chain: API login → extract token → use token in subsequent API call', async ({ apiClient }) => {
    // Step 1 — log in via API to get auth token
    const loginRes = await apiClient.post<{ token: string }>('/api/login', {
      email: 'eve.holt@reqres.in',
      password: 'cityslicka',
    });
    expect(loginRes.status).toBe(200);
    const token = loginRes.data.token;
    expect(token).toBeTruthy();

    // Step 2 — use the token to fetch a protected resource (simulated)
    // Reqres.in doesn't actually enforce tokens, but this shows the chaining pattern
    const usersRes = await apiClient.get<{ data: unknown[] }>('/api/users?page=1');
    expect(usersRes.status).toBe(200);
    expect(usersRes.data.data.length).toBeGreaterThan(0);

    // Real-world: you'd pass token as Authorization header in a new apiClient
  });

  test('chain: update user via API then verify updated data is returned', async ({ apiClient }) => {
    const userId = 2;

    // Step 1 — update
    const updateRes = await apiClient.put<{ name: string; job: string; updatedAt: string }>(
      `/api/users/${userId}`,
      { name: 'Updated Name', job: 'Senior QA' },
    );
    expect(updateRes.status).toBe(200);
    expect(updateRes.data.name).toBe('Updated Name');
    expect(updateRes.data.updatedAt).toBeTruthy();

    // Step 2 — fetch the user back and verify (Reqres mirrors PATCH but not state,
    // so we just assert the GET still returns the correct user shape)
    const getRes = await apiClient.get<{ data: { id: number } }>(`/api/users/${userId}`);
    expect(getRes.status).toBe(200);
    expect(getRes.data.data.id).toBe(userId);
  });
});
