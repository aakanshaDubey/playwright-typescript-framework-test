import { test, expect } from '../../src/fixtures';
import type { ReqresListResponse, ReqresSingleResponse, ReqresUser } from '../../src/types';

test.describe('@api Users', () => {

  test('@smoke GET /api/users returns paginated list', async ({ apiClient }) => {
    const res = await apiClient.get('/api/users', { page: 1 });
    expect(res.status()).toBe(200);

    const body = await apiClient.json<ReqresListResponse<ReqresUser>>(res);
    expect(body.data.length).toBeGreaterThan(0);
    expect(body.page).toBe(1);
    expect(body.total).toBeGreaterThan(0);
  });

  test('@smoke GET /api/users/2 returns a single user', async ({ apiClient }) => {
    const res = await apiClient.get('/api/users/2');
    expect(res.status()).toBe(200);

    const body = await apiClient.json<ReqresSingleResponse<ReqresUser>>(res);
    expect(body.data.id).toBe(2);
    expect(body.data.email).toBeTruthy();
    expect(body.data.first_name).toBeTruthy();
  });

  test('@regression GET /api/users/999 returns 404', async ({ apiClient }) => {
    const res = await apiClient.get('/api/users/999');
    expect(res.status()).toBe(404);
  });

  test('@regression response has correct content-type', async ({ apiClient }) => {
    const res = await apiClient.get('/api/users');
    expect(res.headers()['content-type']).toContain('application/json');
  });

  test('@regression POST /api/users creates a new user', async ({ apiClient }) => {
    const payload = { name: 'Jane Doe', job: 'QA Engineer' };
    const res = await apiClient.post('/api/users', payload);
    expect(res.status()).toBe(201);

    const body = await res.json();
    expect(body.name).toBe(payload.name);
    expect(body.job).toBe(payload.job);
    expect(body.id).toBeTruthy();
    expect(body.createdAt).toBeTruthy();
  });

  test('@regression PUT /api/users/2 updates user fully', async ({ apiClient }) => {
    const payload = { name: 'Jane Updated', job: 'Senior QA' };
    const res = await apiClient.put('/api/users/2', payload);
    expect(res.status()).toBe(200);

    const body = await res.json();
    expect(body.name).toBe(payload.name);
    expect(body.updatedAt).toBeTruthy();
  });

  test('@regression PATCH /api/users/2 partially updates user', async ({ apiClient }) => {
    const payload = { job: 'Lead QA' };
    const res = await apiClient.patch('/api/users/2', payload);
    expect(res.status()).toBe(200);

    const body = await res.json();
    expect(body.job).toBe(payload.job);
    expect(body.updatedAt).toBeTruthy();
  });

  test('@regression DELETE /api/users/2 returns 204', async ({ apiClient }) => {
    const res = await apiClient.delete('/api/users/2');
    expect(res.status()).toBe(204);
  });

  test('@regression second page of users is distinct from first', async ({ apiClient }) => {
    const page1Res = await apiClient.get('/api/users', { page: 1 });
    const page2Res = await apiClient.get('/api/users', { page: 2 });

    const page1 = await apiClient.json<ReqresListResponse<ReqresUser>>(page1Res);
    const page2 = await apiClient.json<ReqresListResponse<ReqresUser>>(page2Res);

    const page1Ids = page1.data.map((u) => u.id);
    const page2Ids = page2.data.map((u) => u.id);
    expect(page1Ids.some((id) => page2Ids.includes(id))).toBe(false);
  });
});
