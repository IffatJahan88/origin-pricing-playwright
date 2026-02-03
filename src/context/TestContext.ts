import { Page } from "@playwright/test";

export type TestContext = {
  selectedPlanName?: string;
  selectedPlanId?: string;
  selectedPdfUrl?: string;
  pdfPage?: Page;
  downloadedPdfPath?: string;
};
