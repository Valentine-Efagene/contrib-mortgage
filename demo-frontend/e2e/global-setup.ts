/**
 * Playwright globalSetup — Backend Preflight Check
 *
 * Runs BEFORE any test file. Ensures every backend service is warm and
 * responding to /health. If any service is unreachable after the timeout,
 * the entire test suite aborts immediately with a clear error message
 * instead of wasting 10+ minutes on cryptic assertion failures.
 *
 * This replaces the in-test warmUpDatabase() / warmUpAllServices() functions.
 */
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.resolve(__dirname, '..', '.env') });

// ─── Configuration ──────────────────────────────────────────────────────────

const SERVICE_URLS: Record<string, string> = {
    property: process.env.NEXT_PUBLIC_PROPERTY_SERVICE_URL || '',
    mortgage: process.env.NEXT_PUBLIC_MORTGAGE_SERVICE_URL || '',
    documents: process.env.NEXT_PUBLIC_DOCUMENTS_SERVICE_URL || '',
    payment: process.env.NEXT_PUBLIC_PAYMENT_SERVICE_URL || '',
    uploader: process.env.NEXT_PUBLIC_UPLOADER_SERVICE_URL || '',
};

/** Total time to wait for ALL services (including DB) to be ready. */
const TOTAL_TIMEOUT_MS = 180_000; // 3 minutes

/** How long to wait between polling rounds. */
const POLL_INTERVAL_MS = 5_000;

/** Timeout for each individual health-check fetch. */
const FETCH_TIMEOUT_MS = 15_000;

// ─── Helpers ────────────────────────────────────────────────────────────────

function log(msg: string) {
    console.log(`[Preflight] ${msg}`);
}

/**
 * Wait for a core backend service /health to return 200 with db confirmation.
 * This covers Aurora Serverless cold-start and Docker MySQL startup.
 */
async function waitForDatabase(deadline: number): Promise<void> {
    const url = SERVICE_URLS.mortgage || SERVICE_URLS.property || SERVICE_URLS.payment;
    if (!url) throw new Error('No core service URL is set in .env for DB readiness check');

    let attempt = 0;
    let lastError = '';
    log('Waiting for database to be ready (via core service /health)...');

    while (Date.now() < deadline) {
        attempt++;
        try {
            const res = await fetch(`${url}/health`, {
                signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
            });
            if (res.ok) {
                const body = await res.json().catch(() => ({}));
                const dbReady = !body.db || body.db === 'ok';
                if (dbReady) {
                    log(`Database ready after ${attempt} attempt(s).`);
                    return;
                }
                lastError = `db field = ${body.db}`;
            } else {
                lastError = `HTTP ${res.status}`;
            }
        } catch (e: any) {
            lastError = e?.message ?? String(e);
        }

        log(`  DB attempt ${attempt}: not ready (${lastError})`);
        await sleep(POLL_INTERVAL_MS);
    }

    throw new Error(
        `Database did not become ready within timeout. Last error: ${lastError}\n` +
        'Is LocalStack running? Try: cd api/local-dev && docker compose up -d',
    );
}

/**
 * Warm up ALL Lambda-backed services in parallel.
 * Polls until every service responds 200 to /health.
 */
async function waitForAllServices(deadline: number): Promise<void> {
    const entries = Object.entries(SERVICE_URLS).filter(([, url]) => url);
    if (entries.length === 0) {
        throw new Error('No service URLs configured in .env — cannot run tests.');
    }

    const pending = new Map(entries.map(([name, url]) => [name, url]));
    log(`Warming up ${pending.size} services: ${[...pending.keys()].join(', ')}`);

    while (pending.size > 0 && Date.now() < deadline) {
        const checks = [...pending.entries()].map(async ([name, url]) => {
            try {
                const res = await fetch(`${url}/health`, {
                    signal: AbortSignal.timeout(FETCH_TIMEOUT_MS),
                });
                if (res.ok) return name;
            } catch { /* ignore */ }
            return null;
        });

        const results = await Promise.all(checks);
        for (const name of results) {
            if (name) {
                pending.delete(name);
                log(`  ✓ ${name} ready (${entries.length - pending.size}/${entries.length})`);
            }
        }

        if (pending.size > 0) {
            log(`  ${pending.size} still warming up: ${[...pending.keys()].join(', ')}`);
            await sleep(POLL_INTERVAL_MS);
        }
    }

    if (pending.size > 0) {
        throw new Error(
            `These services did not become ready: ${[...pending.keys()].join(', ')}\n` +
            'Are all services deployed? Try: cd api/local-dev && ./scripts/setup.sh',
        );
    }

    log('All services ready ✓');
}

/**
 * Check that the Next.js frontend is responding.
 */
async function waitForFrontend(deadline: number): Promise<void> {
    const baseUrl = process.env.BASE_URL || 'http://localhost:3000';
    let attempt = 0;

    log(`Waiting for frontend at ${baseUrl}…`);

    while (Date.now() < deadline) {
        attempt++;
        try {
            const res = await fetch(baseUrl, {
                signal: AbortSignal.timeout(10_000),
            });
            if (res.ok) {
                log(`Frontend ready after ${attempt} attempt(s).`);
                return;
            }
        } catch { /* ignore */ }

        await sleep(3_000);
    }

    throw new Error(
        `Frontend at ${baseUrl} did not respond within timeout.\n` +
        'Is the dev server running? Try: cd demo-frontend && pnpm dev',
    );
}

function sleep(ms: number) {
    return new Promise((r) => setTimeout(r, ms));
}

// ─── Main ───────────────────────────────────────────────────────────────────

export default async function globalSetup(): Promise<void> {
    const start = Date.now();
    const deadline = start + TOTAL_TIMEOUT_MS;

    log('═══════════════════════════════════════════');
    log('  Backend Preflight Check');
    log('═══════════════════════════════════════════');

    // 1. Frontend must be reachable (Playwright webServer may still be starting)
    await waitForFrontend(deadline);

    // 2. Database must be live (covers Aurora cold start / Docker MySQL)
    await waitForDatabase(deadline);

    // 3. All Lambda services must respond to /health
    await waitForAllServices(deadline);

    const elapsed = ((Date.now() - start) / 1000).toFixed(1);
    log(`═══════════════════════════════════════════`);
    log(`  Preflight complete in ${elapsed}s — starting tests`);
    log(`═══════════════════════════════════════════`);
}
