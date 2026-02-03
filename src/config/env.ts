import "dotenv/config";

function asBool(value: string | undefined, defaultValue: boolean): boolean {
  if (value === undefined) return defaultValue;
  return value.toLowerCase() === "true";
}

export const ENV = {
  baseUrl: process.env.BASE_URL || "https://www.originenergy.com.au",
  headless: asBool(process.env.HEADLESS, true),
};
