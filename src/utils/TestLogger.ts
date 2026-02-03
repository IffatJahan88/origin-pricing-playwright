import { TestInfo } from "@playwright/test";
import { logger } from "./Logger";

export function getTestLogger(testInfo?: TestInfo) {
  if (!testInfo) return logger;

  return logger.child({
    test: testInfo.title,
    file: testInfo.file?.split("/").pop(),
  });
}
