import { expect, Locator, Page } from "@playwright/test";
import { logger } from "../utils/Logger";

export class PricingPage {
  private readonly page: Page;
  private readonly addressSuggestions: Locator;

  // page unique locator
  private readonly aboutEnergyPricesText: Locator;

  // Address search
  private readonly addressInputBox: Locator;

  // Energy type toggles
  private readonly electricityCheckbox: Locator;
  private readonly gasCheckbox: Locator;

  // Results table + BPID/EFS links
  private readonly plansTable: Locator;
  private readonly planBPIDColumnHeader: Locator;

  private readonly log = logger;

  constructor(page: Page) {
    this.page = page;

    this.aboutEnergyPricesText = page.getByText("About energy prices");

    this.addressInputBox = page.getByRole("combobox", { name: "Your address" });
    this.addressSuggestions = page.getByRole("option");

    this.plansTable = page.getByTestId("plan-info-table-desktop");
    this.planBPIDColumnHeader = page
      .getByTestId("table-cell")
      .filter({ hasText: "Plan BPID/EFS" })
      .nth(0);

    this.electricityCheckbox = page
      .getByTestId("elc-checkbox-checkbox-base")
      .nth(0);
    this.gasCheckbox = page.getByTestId("gas-checkbox-checkbox-base").nth(0);
  }

  async goto(): Promise<void> {
    this.log.info("Navigating to pricing page");

    await this.page.goto("/pricing.html", { waitUntil: "domcontentloaded" });
    await expect(this.page).toHaveURL(/\/pricing\.html/i);
    await expect(this.aboutEnergyPricesText).toBeVisible();

    this.log.info(
      { title: await this.page.title() },
      "Pricing page loaded successfully",
    );
  }

  async searchAndSelectAddress(fullAddress: string): Promise<void> {
    this.log.info({ address: fullAddress }, "Searching for address");

    await expect(this.addressInputBox).toBeVisible();

    const normalisedAddress = fullAddress.replace(/,/g, "");
    await this.addressInputBox.fill(normalisedAddress);

    const addressRegex = new RegExp(
      normalisedAddress.split(" ").join("\\s*,?\\s*"),
      "i",
    );

    const addressMatched = this.addressSuggestions
      .filter({ hasText: addressRegex })
      .first();

    const matchedAddressText = (await addressMatched.innerText())
      .replace(/,/g, "")
      .trim()
      .toLowerCase();

    expect(matchedAddressText).toBe(normalisedAddress.trim().toLowerCase());

    await addressMatched.click();

    this.log.info(
      { matchedAddress: matchedAddressText },
      "Address selected successfully",
    );
  }

  async assertPlansDisplayed(): Promise<void> {
    this.log.info("Asserting plans table is displayed");

    await expect(this.plansTable).toBeVisible();
    await expect(this.planBPIDColumnHeader).toBeVisible();
  }

  async setCheckbox(isChecked: boolean, label: string): Promise<void> {
    const checkbox = this.getCheckboxByLabel(label);
    const currentlyChecked = await checkbox.evaluate((el) =>
      el.hasAttribute("fill"),
    );

    this.log.info(
      { label, currentlyChecked, targetState: isChecked },
      "Evaluating checkbox state",
    );

    if (currentlyChecked !== isChecked) {
      await checkbox.scrollIntoViewIfNeeded();
      await checkbox.click();

      this.log.info({ label, newState: isChecked }, "Checkbox toggled");

      expect(currentlyChecked).toBe(isChecked);
    }
  }

  async openFirstPlanInBpidColumn(): Promise<{
    planName: string;
    pdfUrl: string;
    pdfPage: Page;
  }> {
    const firstPlanLink = await this.firstPlanLink();

    const planName = (await firstPlanLink.innerText()).trim();
    const pdfUrl = (await firstPlanLink.getAttribute("href")) ?? "";

    this.log.info({ planName, pdfUrl }, "Opening first gas plan PDF");

    const [pdfPage] = await Promise.all([
      this.page.context().waitForEvent("page"),
      firstPlanLink.click(),
    ]);

    await pdfPage.waitForLoadState("domcontentloaded");

    this.log.info("PDF page opened in new tab");

    return { planName, pdfUrl, pdfPage };
  }

  private getCheckboxByLabel(label: string): Locator {
    const normalized = label.trim().toLowerCase();

    if (normalized.includes("electricity")) {
      return this.electricityCheckbox.getByLabel("Electricity", {
        exact: true,
      });
    }

    if (normalized.includes("gas")) {
      return this.gasCheckbox.getByLabel("Natural gas", { exact: true });
    }

    this.log.error({ label }, "Unknown checkbox label");
    throw new Error(`Unknown checkbox label: "${label}"`);
  }

  private async firstPlanLink(): Promise<Locator> {
    const columnIndex = await this.planBPIDColumnHeader.evaluate((th) =>
      Array.from(th.parentElement!.children).indexOf(th),
    );

    const firstRow = this.plansTable.locator('tr[data-id^="row-"]').first();

    const firstPlanLink = firstRow
      .getByTestId("table-cell")
      .nth(columnIndex)
      .locator("a")
      .first();

    await expect(firstPlanLink).toBeVisible();

    this.log.info(
      { columnIndex },
      "Located first plan link in BPID/EFS column",
    );

    return firstPlanLink;
  }
}
