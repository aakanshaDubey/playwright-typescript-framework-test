import { test, expect } from '../../src/fixtures';
import type { ReqresAuthResponse } from '../../src/types';

test.describe('@api Auth', () => {

  test('@smoke POST /api/login returns token for valid credentials', async ({ apiClient }) => {
    const res = await apiClient.post('/api/login', {
      email: 'eve.holt@reqres.in',
      password: 'cityslicka',
    });
    expect(res.status()).toBe(200);

    const body = await apiClient.json<ReqresAuthResponse>(res);
    expect(body.token).toBeTruthy();
  });

  test('@regression POST /api/login missing password returns 400', async ({ apiClient }) => {
    const res = await apiClient.post('/api/login', {
      email: 'eve.holt@reqres.in',
    });
    expect(res.status()).toBe(400);

    const body = await res.json() as ReqresAuthResponse;
    expect(body.error).toBe('Missing password');
  });

  test('@regression POST /api/register succeeds with valid body', async ({ apiClient }) => {
    const res = await apiClient.post('/api/register', {
      email: 'eve.holt@reqres.in',
      password: 'pistol',
    });
    expect(res.status()).toBe(200);

    const body = await res.json();
    expect(body.id).toBeTruthy();
    expect(body.token).toBeTruthy();
  });

  test('@regression POST /api/register missing password returns 400', async ({ apiClient }) => {
    const res = await apiClient.post('/api/register', {
      email: 'sydney@fife',
    });
    expect(res.status()).toBe(400);

    const body = await res.json() as ReqresAuthResponse;
    expect(body.error).toBe('Missing password');
  });
});
