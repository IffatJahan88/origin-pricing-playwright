import { Page, TestInfo } from "@playwright/test";
import { allure } from "allure-playwright";
import { attachScreenshot } from "./ScreenshotUtils";

/** Step wrapper utilities for tests */

export async function step(
  name: string,
  page: Page,
  testInfo: TestInfo,
  fn: () => Promise<void>,
) {
  await allure.step(name, async () => {
    try {
      await fn();
      //  screenshot on successful step
      await attachScreenshot(page, testInfo, `Step - ${name}`);
    } catch (e) {
      //  screenshot on failed step too
      await attachScreenshot(page, testInfo, `Step Failed - ${name}`);
      throw e;
    }
  });
}
