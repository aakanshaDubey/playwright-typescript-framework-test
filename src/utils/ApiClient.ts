import { APIRequestContext, APIResponse } from '@playwright/test';

export class ApiClient {
  constructor(
    private readonly request: APIRequestContext,
    private readonly baseUrl: string,
  ) {}

  async get(path: string, params?: Record<string, string | number | boolean>): Promise<APIResponse> {
    return this.request.get(`${this.baseUrl}${path}`, { params });
  }

  async post(path: string, body: unknown): Promise<APIResponse> {
    return this.request.post(`${this.baseUrl}${path}`, {
      data: body,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  async put(path: string, body: unknown): Promise<APIResponse> {
    return this.request.put(`${this.baseUrl}${path}`, {
      data: body,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  async patch(path: string, body: unknown): Promise<APIResponse> {
    return this.request.patch(`${this.baseUrl}${path}`, {
      data: body,
      headers: { 'Content-Type': 'application/json' },
    });
  }

  async delete(path: string): Promise<APIResponse> {
    return this.request.delete(`${this.baseUrl}${path}`);
  }

  async json<T>(response: APIResponse): Promise<T> {
    if (!response.ok()) {
      const text = await response.text();
      throw new Error(`HTTP ${response.status()}: ${text}`);
    }
    return response.json() as Promise<T>;
  }
}
