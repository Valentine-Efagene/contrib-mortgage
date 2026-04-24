# QShelter Demo Frontend - Development Guidelines

## Current Direction Override (April 2026)

The following rules override older guidance where they conflict.

1. **LocalStack-first development**
   - Treat LocalStack as the default backend target for frontend development, QA, and Playwright validation.
   - Keep AWS/Amplify deployment support, but only after LocalStack validation is complete.

2. **External FSM product direction**
   - Frontend demos and docs should present the backend as an external FSM engine that can integrate with upstream apps owning their own users/properties/onboarding flows.
   - Favor integration-friendly payloads and examples that use external references and snapshot business values.

3. **Lean-first implementation policy**
   - Remove unused UI paths, stale mocks, and dead integration code.
   - Keep only flows that serve the FSM-first direction and active test scenarios.

4. **SQL dump usage policy**
   - A workspace SQL structure dump exists as integration reference material.
   - Do not wire frontend assumptions directly to that dump until explicitly instructed.

5. **Tenancy-aware UX and documentation**
   - Treat tenant isolation as a core product behavior in demo flows and docs.
   - Show that multiple upstream projects can integrate with the FSM engine under separate tenant scopes.

## Overview

This is the **demo frontend** for the QShelter real estate platform. It is a standalone Next.js application that interacts with the QShelter API services (hosted separately in the `Valentine-Efagene/real-estate` repo).

**Purpose:**

- Demo the full mortgage flow scenario from the API's `docs/FULL_E2E_MORTGAGE_FLOW.md`
- Provide a UI for both admin (Adaeze) and customer (Chidi) personas
- Test property browsing, mortgage applications, document uploads, and payments

**Tech Stack:** Next.js 15+, React 19, TailwindCSS, shadcn/ui, TanStack Query, Zod

```bash
pnpm dev  # Runs on http://localhost:3000
```

## Shared Library (`@valentine-efagene/qshelter-common`)

- All entities, enums, types, and utilities come from the published npm package `@valentine-efagene/qshelter-common`.
- **Never import directly from the API repo or local paths.** Always use the published package.
- After the API team publishes a new version, update: `pnpm add @valentine-efagene/qshelter-common@latest`

## AWS Amplify Hosting

The frontend is hosted on **AWS Amplify**:

- **App ID:** `d3rsdsiydtdawo`
- **Branch:** `main`
- **Auto-build:** Disabled (builds are triggered manually after API deployments change service URLs)
- **Repo:** `Valentine-Efagene/real-estate-demo-frontend`

### Environment Variables

Amplify env vars must stay in sync with `.env` — especially the `NEXT_PUBLIC_*_SERVICE_URL` values, which change after every API teardown/redeploy.

**CRITICAL — Auto-sync Amplify after `.env` changes**: Whenever Copilot edits `demo-frontend/.env` (or `.env` if working in the frontend repo directly), you **must** immediately run the sync script below. Do not wait to be asked.

```bash
cd demo-frontend
pnpm amplify:sync
```

This runs `scripts/sync-amplify-env.sh`, which:

1. Reads required values from `.env`
2. Calls `aws amplify update-branch` for app `d3rsdsiydtdawo`, branch `main` (or overrides)
3. Triggers `aws amplify start-job --job-type RELEASE` by default

**Useful options:**

```bash
# Show payload only (no update)
pnpm amplify:sync:dry

# Update env vars only, skip rebuild
pnpm amplify:sync -- --no-rebuild

# Override app/branch for one run
pnpm amplify:sync -- --app-id <APP_ID> --branch <BRANCH>
```

**Manual fallback** (only when script cannot be used):

```bash
aws amplify update-branch --app-id d3rsdsiydtdawo --branch-name main --environment-variables ...
aws amplify start-job --app-id d3rsdsiydtdawo --branch-name main --job-type RELEASE
```

## Playwright E2E Tests

### Full Mortgage Flow Test (`e2e/full-mortgage-flow.spec.ts`)

**This test must be kept in sync with the app.** Whenever you change the UI (field labels, button text, dialog structure, page routes, form flows, admin pages, etc.), update the Playwright test to match. The test exercises every admin page for entity creation and the full customer application flow — if the UI changes but the test doesn't, it will break.

- The test does ALL setup through the UI (reset DB, bootstrap, create orgs, properties, plans, payment methods, qualification flows, enroll orgs, etc.) — it does **not** call the demo-bootstrap API.
- **Never replace the UI-driven setup with API calls.** The purpose is to exercise the admin UI end-to-end.
- Run with: `cd demo-frontend && BOOTSTRAP_SECRET=<secret> pnpm test:e2e:mortgage`

### Running the E2E Test — Backend Must Be Healthy First

**CRITICAL**: The full mortgage flow test takes ~8–11 minutes and exercises 31 steps across 7 Lambda services. If any backend service is cold, unreachable, or has a stale API Gateway ID, the test will fail with cryptic timeouts — not clear error messages. **Always use the preflight wrapper script.**

**Recommended command:**

```bash
cd demo-frontend
BOOTSTRAP_SECRET=<secret> pnpm test:e2e:mortgage
```

This runs `scripts/run-e2e-mortgage.sh`, which performs these checks **before** launching Playwright:

1. **Docker running** — fails fast if Docker Desktop is not started
2. **LocalStack container** (`qshelter-localstack`) — fails if not running
3. **MySQL container** (`qshelter-mysql`) — fails if not running
4. **All 6 service /health endpoints** — polls up to 60s, warms up cold Lambdas
5. **Next.js dev server** — checks `http://localhost:3000` is responding

If any check fails, the script prints a clear error with a fix command (e.g., "Run: `cd api/local-dev && docker compose up -d`").

**Skip preflight** (only if you're sure services are already warm):

```bash
BOOTSTRAP_SECRET=<secret> pnpm test:e2e:mortgage:fast
```

### Playwright globalSetup (`e2e/global-setup.ts`)

As a second safety net, Playwright's `globalSetup` also checks backend health. This catches cases where services go down between the shell preflight and the first test step. It polls frontend, database, and all services with a 180s total timeout.

### Common E2E Failure Causes

| Symptom                                 | Cause                                      | Fix                                                                                   |
| --------------------------------------- | ------------------------------------------ | ------------------------------------------------------------------------------------- |
| Dialog assertion timeout                | Radix UI exit animation race               | `waitForDialogClose()` helper handles this — never use `not.toBeVisible()` on dialogs |
| Combobox shows "No plans available"     | Lambda cold start, API returned empty list | Retry logic is built into test — if persistent, warm up services first                |
| Upload step times out                   | Documents/uploader service cold            | `uploadDocumentWithRetry()` handles this — ensure services are healthy                |
| "Review Questionnaire" button not found | Data loading race                          | `pollUntilVisible()` handles this — ensure mortgage service is healthy                |
| API Gateway 403/404                     | Stale API Gateway IDs in `.env`            | Redeploy services or update `.env` with new IDs, restart dev server                   |

### After LocalStack Restart / Service Redeployment

API Gateway IDs change every time services are redeployed to LocalStack. After redeployment:

1. **Get new API Gateway IDs** from the deploy output
2. **Update `.env`** with the new `NEXT_PUBLIC_*_SERVICE_URL` values
3. **Restart the dev server** (`pnpm dev`) — Next.js inlines `NEXT_PUBLIC_*` at startup
4. **Verify health**: `curl -s http://localhost:4566/restapis/<new-id>/localstack/_user_request_/health`

### Test Reliability Patterns (Hard-Won Lessons)

These patterns keep the 31-step E2E test passing reliably. **Do not revert them.**

#### Dialog Close: Use `waitForDialogClose()`, Never `not.toBeVisible()`

shadcn/Radix UI dialogs set `data-state="closed"` during exit animation but remain in the DOM and "visible" to Playwright for ~200ms. Using `expect(dialog).not.toBeVisible()` or `toBeHidden()` will intermittently fail. The `waitForDialogClose(page)` helper waits for `[role="dialog"][data-state="open"]` to be `not.toBeAttached()` — this is the only reliable approach. Use it after every dialog submit/close.

#### Select/Combobox: Use `expect().toBeVisible()`, Never `isVisible()`

Playwright's `locator.isVisible()` checks visibility **once** and returns immediately. `expect(locator).toBeVisible({ timeout })` **polls repeatedly** until timeout. For dropdowns that depend on API data (roles, plans, categories), always use the polling version. The `pickSelect()` helper implements 3-attempt retry with `expect().toBeVisible()` — if options still don't load, it's a backend issue, not a test issue.

#### Upload Steps: Use `uploadDocumentWithRetry()`

Document/uploader services can be slow on cold start. The helper retries up to 3 times with dual success signals (toast or phase status change). Never do single-attempt uploads.

#### Data Loading Races: Use `pollUntilVisible()`

Some UI elements only appear after API data loads (e.g., "Review Questionnaire" button). Use `pollUntilVisible()` which reloads the page in a loop until the element appears. Don't just increase timeout on `toBeVisible()` — the data may never arrive on the initial page load.

#### No `globalTeardown` / No MP4 Conversion

Playwright records video as `.webm` natively. We do **not** convert to MP4 — there is no `globalTeardown`. Don't add one for video conversion; it adds complexity and the webm files are sufficient.

#### Step 13 (Payment Method): Plan Combobox Retry

The plan combobox in Step 13 sometimes shows "No plans available" on cold start because the API returns an empty list. The test has a 3-attempt retry that re-selects the category to trigger a fresh API call. Don't remove this retry.

#### Preflight Architecture (Two Layers)

1. **Shell script** (`scripts/run-e2e-mortgage.sh`): Checks Docker, containers, service health, frontend — runs before Playwright starts. Fast-fails with actionable error messages.
2. **Playwright globalSetup** (`e2e/global-setup.ts`): Second check inside Playwright process. Catches services that go down between shell check and first test step.

Both layers are needed. The shell script catches infra problems instantly; globalSetup catches race conditions.

## Key Demo Scenario (Lekki-Chidi Mortgage)

| Actor      | Role     | Email                | Description                 |
| ---------- | -------- | -------------------- | --------------------------- |
| **Adaeze** | Admin    | `adaeze@mailsac.com` | QShelter operations manager |
| **Chidi**  | Customer | `chidi@mailsac.com`  | First-time homebuyer        |

**Property:** Lekki Gardens Estate, Unit 14B, ₦85M, 10% down + 90% mortgage @ 9.5% p.a.

The full mortgage flow Playwright test must have a counterpart API-level test in the API repo (`tests/aws/full-mortgage-flow/`). Both tests cover the same Lekki-Chidi scenario to ensure the API and UI stay in sync.

## Development Philosophy

- We are in active development — **delete unused code, don't deprecate it**.
- When replacing a component or feature, **remove the old code entirely**.
- Don't use the `head` command in bash. It conflicts with a PERL command.
- Maximize token efficiency using compact commands and avoiding unnecessary output.

## Terminal

- Don't inject commands in a way that could break running tasks (e.g., piping into a terminal running Playwright will kill the test with SIGINT).

## API Services (Backend Reference)

The backend API services live in a separate repo: `Valentine-Efagene/real-estate`. Each service has its own API Gateway URL:

| Service      | Env Variable                           |
| ------------ | -------------------------------------- |
| User         | `NEXT_PUBLIC_USER_SERVICE_URL`         |
| Property     | `NEXT_PUBLIC_PROPERTY_SERVICE_URL`     |
| Mortgage     | `NEXT_PUBLIC_MORTGAGE_SERVICE_URL`     |
| Documents    | `NEXT_PUBLIC_DOCUMENTS_SERVICE_URL`    |
| Payment      | `NEXT_PUBLIC_PAYMENT_SERVICE_URL`      |
| Notification | `NEXT_PUBLIC_NOTIFICATION_SERVICE_URL` |
| Uploader     | `NEXT_PUBLIC_UPLOADER_SERVICE_URL`     |

These URLs change after every API teardown/redeploy. Always update `.env` and Amplify env vars after backend deployments.
