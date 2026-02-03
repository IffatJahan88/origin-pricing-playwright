import type { FullConfig } from "@playwright/test";
import * as fs from "fs";
import * as path from "path";

async function globalSetup(config: FullConfig) {
  // Ensure allure-results exists
  const allureResultsDir = path.resolve(process.cwd(), "allure-results");
  fs.mkdirSync(allureResultsDir, { recursive: true });

  const baseURL =
    (config.projects[0]?.use as any)?.baseURL ??
    process.env.BASE_URL ??
    "unknown";

  const content =
    `BaseURL=${baseURL}\n` +
    `Node=${process.version}\n` +
    `CI=${process.env.CI ?? "false"}\n`;

  fs.writeFileSync(
    path.join(allureResultsDir, "environment.properties"),
    content,
  );
}

export default globalSetup;
