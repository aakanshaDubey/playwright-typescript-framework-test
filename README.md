# Playwright TypeScript Framework

![CI](https://github.com/aakanshaDubey/playwright-typescript-framework-test/actions/workflows/playwright.yml/badge.svg)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue)
![Playwright](https://img.shields.io/badge/Playwright-1.49-green)
![License](https://img.shields.io/badge/license-MIT-brightgreen)

An industry-level UI and API test automation framework built with **Playwright** and **TypeScript**, featuring Allure reporting, visual regression, data-driven tests, Docker support, and GitHub Actions CI/CD.

---

## Features

| Feature | Details |
|---|---|
| **UI Testing** | Page Object Model, cross-browser (Chromium, Firefox, WebKit, Mobile) |
| **API Testing** | Full CRUD coverage — Reqres.in + GitHub REST API |
| **Auth Patterns** | API key, Bearer token (PAT), OAuth2-ready fixtures |
| **Visual Regression** | Screenshot baseline comparison with `toHaveScreenshot()` |
| **Data-Driven Tests** | JSON-driven test cases decoupled from test logic |
| **Allure Reporting** | Rich HTML reports with steps, screenshots, and history |
| **Custom Reporter** | JSON + text summary written to `test-results/` |
| **Environment Config** | Dev / Staging / Prod switching via `ENV` variable |
| **CI/CD** | GitHub Actions — parallel browser matrix, artifact upload |
| **Docker** | Containerised test runs with `docker-compose` |
| **MCP Agent** | `@playwright/mcp` configured for AI-assisted test generation |

---

## Project Structure

```
playwright-ts-framework/
├── src/
│   ├── config/
│   │   └── environments.ts       # Dev / Staging / Prod config
│   ├── fixtures/
│   │   └── index.ts              # Custom fixtures (loggedInPage, apiClient, githubClient)
│   ├── pages/                    # Page Object Models
│   │   ├── BasePage.ts
│   │   ├── LoginPage.ts
│   │   ├── InventoryPage.ts
│   │   └── CartPage.ts
│   ├── reporters/
│   │   └── CustomReporter.ts     # Custom JSON + text reporter
│   ├── types/
│   │   └── index.ts              # Shared TypeScript interfaces
│   └── utils/
│       ├── ApiClient.ts          # Typed HTTP client
│       └── TestData.ts           # Static test data constants
├── test-data/
│   ├── users.json                # Data-driven login scenarios
│   └── products.json             # Data-driven product assertions
├── tests/
│   ├── ui/
│   │   ├── login.spec.ts         # Login — smoke + regression
│   │   ├── inventory.spec.ts     # Inventory — sorting, cart, logout
│   │   ├── cart.spec.ts          # Cart — add, remove, checkout
│   │   ├── data-driven.spec.ts   # JSON-driven login + product tests
│   │   └── visual.spec.ts        # Visual regression baselines
│   └── api/
│       ├── users.spec.ts         # Reqres.in CRUD
│       ├── auth.spec.ts          # Reqres.in login + register
│       └── github.spec.ts        # GitHub API — public + authenticated
├── .github/workflows/
│   └── playwright.yml            # CI — parallel browser matrix
├── Dockerfile
├── docker-compose.yml
└── playwright.config.ts
```

---

## Getting Started

### Prerequisites
- Node.js 20+
- Docker (optional)

### Install

```bash
git clone https://github.com/aakanshaDubey/playwright-typescript-framework-test.git
cd playwright-typescript-framework-test
npm install
npx playwright install chromium
cp .env.example .env   # fill in your keys
```

### Run Tests

```bash
# Smoke tests (fast — chromium + mobile + API)
npm run test:smoke

# Regression tests
npm run test:regression

# API tests only
npm run test:api

# Visual regression
npm run test:visual

# All browsers (CI mode)
npm run test:all-browsers

# Headed mode (watch browser)
npm run test:headed

# Debug mode
npm run test:debug
```

### Reports

```bash
# Playwright HTML report
npm run test:report

# Allure report (requires allure CLI)
npm run allure:generate
npm run allure:open
```

### Visual Regression Baselines

```bash
# Generate baselines for the first time
npm run update:snapshots

# Run visual tests against baselines
npm run test:visual
```

### Docker

```bash
# Build image
npm run docker:build

# Run smoke tests in container
npm run docker:test

# Run with docker-compose
docker-compose run smoke
```

---

## Environment Switching

Set `ENV` in your `.env` file:

```bash
ENV=dev      # http://localhost:3000
ENV=staging  # https://www.saucedemo.com (default)
ENV=prod     # https://www.saucedemo.com
```

---

## Test Tags

| Tag | Purpose | Command |
|---|---|---|
| `@smoke` | Critical path — runs on every PR | `npm run test:smoke` |
| `@regression` | Full suite — runs nightly | `npm run test:regression` |
| `@api` | API tests only — no browser | `npm run test:api` |
| `@visual` | Visual regression | `npm run test:visual` |

---

## CI/CD

GitHub Actions runs on every push to `main`:
- **API job** — all API tests in parallel
- **UI job** — browser matrix (Chromium, Firefox, WebKit)
- **Summary** — test results posted to GitHub step summary
- **Artifacts** — HTML report + JUnit XML uploaded (14-day retention)

**Secrets required:**

| Secret | Purpose |
|---|---|
| `REQRES_API_KEY` | Reqres.in API authentication |
| `GH_PAT` | GitHub authenticated tests (optional) |

---

## Auth Patterns Demonstrated

| API | Pattern | Header |
|---|---|---|
| SauceDemo | Form-based login via UI | Session cookie |
| Reqres.in | API Key | `x-api-key` |
| GitHub (public) | None | — |
| GitHub (authenticated) | Bearer Token | `Authorization: Bearer` |

---

## Author

**Aakansha Dubey** — [GitHub](https://github.com/aakanshaDubey)
