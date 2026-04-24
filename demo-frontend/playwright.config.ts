import { defineConfig, devices } from '@playwright/test';
import dotenv from 'dotenv';
import path from 'path';

// Playwright runs outside Next.js, so NEXT_PUBLIC_* vars from .env
// aren't loaded automatically. Load them here for the test process.
dotenv.config({ path: path.resolve(__dirname, '.env') });

/**
 * Playwright configuration for QShelter Demo Frontend E2E tests
 * @see https://playwright.dev/docs/test-configuration
 */
export default defineConfig({
    testDir: './e2e',
    fullyParallel: true,
    forbidOnly: !!process.env.CI,
    retries: process.env.CI ? 2 : 0,
    workers: process.env.CI ? 1 : undefined,
    reporter: 'html',
    globalSetup: './e2e/global-setup.ts',

    use: {
        baseURL: process.env.BASE_URL || 'http://localhost:3000',
        trace: 'on-first-retry',
        screenshot: 'only-on-failure',
        video: { mode: 'on', size: { width: 1920, height: 1080 } },
        actionTimeout: 30_000,
    },

    projects: [
        {
            name: 'chromium',
            use: { ...devices['Desktop Chrome'], viewport: { width: 1920, height: 1080 } },
        },
    ],

    /* Run local dev server before starting tests if not in CI */
    webServer: process.env.CI ? undefined : {
        command: 'pnpm dev',
        cwd: __dirname,
        url: 'http://localhost:3000',
        reuseExistingServer: !process.env.CI,
        timeout: 120 * 1000,
    },
});
