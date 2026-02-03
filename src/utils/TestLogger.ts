import { TestInfo } from "@playwright/test";
import { logger } from "./Logger";

/** Test-scoped logging utilities */

export function getTestLogger(testInfo?: TestInfo) {
  if (!testInfo) return logger;

  return logger.child({
    test: testInfo.title,
    file: testInfo.file?.split("/").pop(),
  });
}
