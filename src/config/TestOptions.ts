import { test as base } from "@playwright/test";
import { PricingPage } from "../pages/PricingPage";
import { TestContext } from "../context/TestContext";
import { attachScreenshot } from "../utils/ScreenshotUtils";

export type TestOptions = {
  pricingPage: PricingPage;
  testContext: TestContext;
};

/**
 * Fixture design notes:
 *
 * - PricingPage IS a fixture because it represents a stable, primary UI page
 *   that exists for the entire lifetime of the test.
 *
 * - PlanPDFPage is intentionally NOT a fixture.
 *   Reason:
 *   1) It is created dynamically only after a user action (clicking a plan)
 *   2) It opens in a new tab and may not exist in all test paths
 *   3) Its lifecycle depends on runtime data (selected plan, PDF URL)
 *
 * For this reason, PlanPDFPage is instantiated explicitly when needed,
 * and any state (pdfPage, pdfUrl, downloaded file path) is stored in
 * testContext for cross-step access.
 *
 * This keeps fixtures stable, avoids flakiness, and makes ownership
 * of dynamic pages explicit.
 */

export const test = base.extend<TestOptions>({
  pricingPage: async ({ page }, use) => {
    await use(new PricingPage(page));
  },

  testContext: async ({}, use) => {
    await use({}); // fresh per test
  },
});

test.afterEach(async ({ page }, testInfo) => {
  if (testInfo.status !== testInfo.expectedStatus) {
    await testInfo.attach("Last URL", {
      body: Buffer.from(page.url(), "utf-8"),
      contentType: "text/plain",
    });

    await attachScreenshot(page, testInfo, "Failure Screenshot");
  }
});
