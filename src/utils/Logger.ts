import pino from "pino";

const isCI = !!process.env.CI;
const logLevel = process.env.LOG_LEVEL ?? "info";

export const logger = pino({
  level: logLevel,

  transport: !isCI
    ? {
        target: "pino-pretty",
        options: {
          colorize: true,
          translateTime: "HH:MM:ss",
          ignore: "pid,hostname",
        },
      }
    : undefined,
});
