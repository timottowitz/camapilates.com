import { test as base, expect } from '@playwright/test';

// GitHub's runners are turned away by the backend's bot filter. There the live connection is
// stubbed: these tests are about the pages. Local runs use the real backend.
export const test = base.extend({
  page: async ({ page }, provide) => {
    if (process.env.CI) await page.routeWebSocket(/convex\.camadepilates\.com/, () => {});
    await provide(page);
  },
});
export { expect };
