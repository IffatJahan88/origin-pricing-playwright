import { defineConfig } from "@playwright/test";
import { ENV } from "./src/config/env";

export default defineConfig({
  testDir: "./tests",
  timeout: 60000,
  expect: { timeout: 15000 },

  use: {
    baseURL: ENV.baseUrl,
    headless: ENV.headless,
    screenshot: "only-on-failure",
    trace: "retain-on-failure",
    video: "retain-on-failure",
    testIdAttribute: "data-id",
  },

  reporter: [
    ["line"],
    ["allure-playwright", { outputFolder: "allure-results" }],
  ],
  outputDir: "test-results",
  globalSetup: require.resolve("./src/config/GlobalSetup"),
});
