import { expect, Locator, Page, Download } from "@playwright/test";
import * as fs from "fs";
import { downloadFileViaRequest } from "../utils/DownloadUtils";
import { readPdfText } from "../utils/PdfUtils";
import { logger } from "../utils/Logger";

export class PlanPDFPage {
  readonly page: Page;
  filePath: string | undefined;
  private readonly log = logger;

  constructor(page: Page) {
    this.page = page;
  }

  async assertOpenedInNewTab(): Promise<void> {
    this.log.info({ url: this.page.url() }, "Asserting PDF opened in new tab");
    await expect(this.page).toHaveURL(/\.pdf(\?|$)/i);
  }

  async downloadPlanPdf(
    downloadDir: string,
    planName: string,
    pdfUrl: string,
  ): Promise<string> {
    if (!pdfUrl) {
      this.log.error("PDF URL was empty");
      throw new Error("No PDF URL provided.");
    }

    const safeName = String(planName)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "");

    const fileName = `${safeName}.pdf`;

    this.log.info(
      { planName, pdfUrl, downloadDir, fileName },
      "Downloading plan PDF",
    );

    this.filePath = await downloadFileViaRequest(
      this.page.request,
      pdfUrl,
      downloadDir,
      fileName,
    );

    const exists = fs.existsSync(this.filePath);
    const size = exists ? fs.statSync(this.filePath).size : 0;

    this.log.info(
      { exists, size, filePath: this.filePath },
      "Downloaded PDF file validation",
    );

    expect(exists).toBeTruthy();
    expect(size).toBeGreaterThan(0);

    return this.filePath;
  }

  async verifyPdfFromPath(
    filePath: string,
    planName: string,
    planType: string,
  ): Promise<void> {
    this.log.info({ filePath, planName, planType }, "Verifying PDF content");

    const text = await readPdfText(filePath);

    expect(text).toContain(planName.toLowerCase());
    expect(text).toContain(planType.toLowerCase());

    this.log.info("PDF content verification successful");
  }
}
