import addresses from "../src/test-data/addresses.json";
import { test } from "../src/config/TestOptions";
import {
  openFirstGasPlanPdfTab,
  downloadAndVerifyGasPdf,
} from "../src/flows/GasPlanPdf.flow";
import { step } from "../src/utils/StepUtils";
import { getTestLogger } from "../src/utils/TestLogger";

test("Origin pricing plan PDF validation", async ({
  pricingPage,
  testContext,
  page,
}, testInfo) => {
  const log = getTestLogger(testInfo);
  log.info("Test started");

  await step("Open first gas plan PDF tab", page, testInfo, async () => {
    log.info("Opening first gas plan PDF tab");
    await openFirstGasPlanPdfTab(
      pricingPage,
      testContext,
      addresses.searchAddressSample.address,
    );
  });

  const activePage = testContext.pdfPage ?? page;
  log.info(
    activePage === page
      ? "Using original page for PDF actions"
      : "Using newly opened PDF tab",
  );

  await step("Download and verify Gas PDF", activePage, testInfo, async () => {
    log.info("Downloading and verifying Gas PDF");
    await downloadAndVerifyGasPdf(testContext);
  });

  log.info("Test completed");
});
