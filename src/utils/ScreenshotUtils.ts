import { Page, TestInfo } from "@playwright/test";

/** Screenshot attachment utilities for tests */

export async function attachScreenshot(
  page: Page,
  testInfo: TestInfo,
  name: string = "Screenshot",
) {
  const image = await page.screenshot({ fullPage: true });
  await testInfo.attach(name, {
    body: image,
    contentType: "image/png",
  });
}
