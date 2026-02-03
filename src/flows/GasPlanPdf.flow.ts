import { test, expect } from "@playwright/test";
import type { PricingPage } from "../pages/PricingPage";
import type { TestContext } from "../context/TestContext";
import { PlanPDFPage } from "../pages/PlanPDFPage";
import * as path from "path";
import { logger } from "../utils/Logger";

/**
 * Flow layer encapsulates business journeys that span
 * multiple pages and actions, keeping specs readable
 * and enabling reuse across scenarios.
 */

export async function openFirstGasPlanPdfTab(
  pricingPage: PricingPage,
  testContext: TestContext,
  address: string,
): Promise<void> {
  await test.step("Navigate to pricing page", async () => {
    logger.info("Navigating to pricing page");
    await pricingPage.goto();
  });

  await test.step("Search for address and select correct address from suggested", async () => {
    logger.info({ address }, "Searching and selecting address");
    await pricingPage.searchAndSelectAddress(address);
  });

  await test.step("Verify plans list for the address is displayed", async () => {
    logger.info("Asserting plans are displayed");
    await pricingPage.assertPlansDisplayed();
  });

  await test.step("Uncheck Electricity and verify plans still displayed", async () => {
    logger.info("Unchecking Electricity filter");
    await pricingPage.setCheckbox(false, "electricity");
    await pricingPage.assertPlansDisplayed();
  });

  await test.step("Click first gas plan in Plan BPID/EFS column and capture context", async () => {
    logger.info("Opening first gas plan in BPID/EFS column");

    const result = await pricingPage.openFirstPlanInBpidColumn();

    logger.info(
      {
        planName: result.planName,
        pdfUrl: result.pdfUrl,
      },
      "Captured selected plan details",
    );

    testContext.selectedPlanName = result.planName;
    testContext.selectedPdfUrl = result.pdfUrl;
    testContext.pdfPage = result.pdfPage;
  });
}

export async function downloadAndVerifyGasPdf(
  testContext: TestContext,
): Promise<void> {
  await test.step("Verify the plan info pdf loads in the new tab", async () => {
    if (!testContext.pdfPage) {
      logger.error("PDF page missing in testContext");
      throw new Error("PDF page was not stored in testContext");
    }

    logger.info("PDF page exists, asserting it opened in a new tab");

    const planPdfPage = new PlanPDFPage(testContext.pdfPage);
    await planPdfPage.assertOpenedInNewTab();
  });

  await test.step("Download plan PDF to local file system", async () => {
    if (
      !testContext.selectedPlanName ||
      !testContext.selectedPdfUrl ||
      !testContext.pdfPage
    ) {
      logger.error(
        {
          selectedPlanName: testContext.selectedPlanName,
          selectedPdfUrl: testContext.selectedPdfUrl,
          pdfPageExists: !!testContext.pdfPage,
        },
        "Missing plan information in testContext",
      );
      throw new Error("Plan info missing from testContext");
    }

    const downloadDir = path.resolve(process.cwd(), "downloads");

    logger.info(
      {
        planName: testContext.selectedPlanName,
        downloadDir,
      },
      "Downloading plan PDF",
    );

    const planPdfPage = new PlanPDFPage(testContext.pdfPage);
    testContext.downloadedPdfPath = await planPdfPage.downloadPlanPdf(
      downloadDir,
      testContext.selectedPlanName,
      testContext.selectedPdfUrl,
    );

    logger.info(
      { downloadedPdfPath: testContext.downloadedPdfPath },
      "PDF downloaded successfully",
    );
  });

  await test.step("Assert PDF content confirms it is a Gas plan", async () => {
    if (!testContext.downloadedPdfPath || !testContext.pdfPage) {
      logger.error(
        {
          downloadedPdfPath: testContext.downloadedPdfPath,
          pdfPageExists: !!testContext.pdfPage,
        },
        "PDF verification prerequisites missing",
      );
      throw new Error("PDF verification prerequisites missing");
    }

    logger.info(
      {
        planName: testContext.selectedPlanName,
        pdfPath: testContext.downloadedPdfPath,
      },
      "Verifying PDF content for Gas plan",
    );

    const planPdfPage = new PlanPDFPage(testContext.pdfPage);
    await planPdfPage.verifyPdfFromPath(
      testContext.downloadedPdfPath,
      testContext.selectedPlanName!,
      "gas",
    );

    logger.info("PDF content verified as Gas plan");
  });
}
