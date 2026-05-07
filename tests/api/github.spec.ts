import { test, expect } from '../../src/fixtures';
import type { GitHubUser, GitHubRepo, GitHubRateLimit } from '../../src/types';

/**
 * GitHub REST API tests — demonstrates Bearer token (PAT) auth pattern.
 *
 * Runs WITHOUT a token by default (public, rate-limited to 60 req/hr).
 * Set GITHUB_TOKEN in .env to unlock authenticated endpoints and raise limit to 5 000 req/hr.
 * This mirrors the OAuth2 client credentials pattern used in enterprise apps.
 */

const KNOWN_PUBLIC_USER = 'octocat';
const KNOWN_PUBLIC_REPO = { owner: 'microsoft', repo: 'playwright' };

test.describe('@api GitHub — Public endpoints (no token required)', () => {

  test('@smoke GET /rate_limit shows current quota', async ({ githubClient }) => {
    const res = await githubClient.get('/rate_limit');
    expect(res.status()).toBe(200);

    const body = await githubClient.json<GitHubRateLimit>(res);
    expect(body.rate.limit).toBeGreaterThan(0);
    expect(body.rate.remaining).toBeGreaterThanOrEqual(0);

    if (body.rate.remaining < 10) {
      console.warn(`⚠ GitHub rate limit low: ${body.rate.remaining} remaining. Set GITHUB_TOKEN to raise limit.`);
    }
  });

  test('@smoke GET /users/:username returns public profile', async ({ githubClient }) => {
    const res = await githubClient.get(`/users/${KNOWN_PUBLIC_USER}`);
    expect(res.status()).toBe(200);

    const user = await githubClient.json<GitHubUser>(res);
    expect(user.login).toBe(KNOWN_PUBLIC_USER);
    expect(user.type).toBe('User');
    expect(user.public_repos).toBeGreaterThan(0);
  });

  test('@regression GET /users/:username response shape is correct', async ({ githubClient }) => {
    const res = await githubClient.get(`/users/${KNOWN_PUBLIC_USER}`);
    const user = await githubClient.json<GitHubUser>(res);

    expect(typeof user.id).toBe('number');
    expect(typeof user.login).toBe('string');
    expect(typeof user.public_repos).toBe('number');
    expect(typeof user.followers).toBe('number');
  });

  test('@smoke GET /repos/:owner/:repo returns public repo', async ({ githubClient }) => {
    const { owner, repo } = KNOWN_PUBLIC_REPO;
    const res = await githubClient.get(`/repos/${owner}/${repo}`);
    expect(res.status()).toBe(200);

    const body = await githubClient.json<GitHubRepo>(res);
    expect(body.name).toBe(repo);
    expect(body.full_name).toBe(`${owner}/${repo}`);
    expect(body.private).toBe(false);
    expect(body.default_branch).toBeTruthy();
  });

  test('@regression GET /users/nonexistent-user-xyz returns 404', async ({ githubClient }) => {
    const res = await githubClient.get('/users/nonexistent-user-xyz-99999');
    expect(res.status()).toBe(404);
  });

  test('@regression response includes required GitHub API headers', async ({ githubClient }) => {
    const res = await githubClient.get(`/users/${KNOWN_PUBLIC_USER}`);
    const headers = res.headers();

    expect(headers['content-type']).toContain('application/json');
    expect(headers['x-ratelimit-limit']).toBeTruthy();
    expect(headers['x-ratelimit-remaining']).toBeTruthy();
  });
});

test.describe('@api GitHub — Authenticated endpoints (requires GITHUB_TOKEN)', () => {

  test.beforeEach(() => {
    test.skip(!process.env.GITHUB_TOKEN, 'Set GITHUB_TOKEN in .env to run authenticated tests');
  });

  test('@smoke GET /user returns authenticated user profile', async ({ githubClient }) => {
    const res = await githubClient.get('/user');
    expect(res.status()).toBe(200);

    const user = await githubClient.json<GitHubUser>(res);
    expect(user.login).toBeTruthy();
    expect(user.id).toBeGreaterThan(0);
  });

  test('@regression GET /user/repos returns array of repos', async ({ githubClient }) => {
    const res = await githubClient.get('/user/repos', { per_page: 5 });
    expect(res.status()).toBe(200);

    const repos = await githubClient.json<GitHubRepo[]>(res);
    expect(Array.isArray(repos)).toBe(true);
    for (const repo of repos) {
      expect(typeof repo.id).toBe('number');
      expect(typeof repo.name).toBe('string');
      expect(typeof repo.private).toBe('boolean');
    }
  });

  test('@regression authenticated requests have higher rate limit', async ({ githubClient }) => {
    const res = await githubClient.get('/rate_limit');
    const body = await githubClient.json<GitHubRateLimit>(res);
    expect(body.rate.limit).toBeGreaterThanOrEqual(5000);
  });

  test('@regression invalid token returns 401', async ({ playwright }) => {
    const ctx = await playwright.request.newContext({
      baseURL: 'https://api.github.com',
      extraHTTPHeaders: {
        Accept: 'application/vnd.github+json',
        Authorization: 'Bearer this-is-not-a-valid-token',
        'X-GitHub-Api-Version': '2022-11-28',
      },
    });
    const res = await ctx.get('/user');
    expect(res.status()).toBe(401);
    await ctx.dispose();
  });
});
