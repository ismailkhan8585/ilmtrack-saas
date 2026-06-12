type LogLevel = "info" | "warn" | "error";

function log(level: LogLevel, message: string, meta?: Record<string, unknown>) {
  if (process.env.NODE_ENV === "production" && level === "info") return;
  const payload = meta ? { message, ...meta } : { message };
  if (level === "error") {
    console.error(`[IlmTrack]`, payload);
  } else if (level === "warn") {
    console.warn(`[IlmTrack]`, payload);
  } else {
    console.info(`[IlmTrack]`, payload);
  }
}

export const logger = {
  info: (message: string, meta?: Record<string, unknown>) => log("info", message, meta),
  warn: (message: string, meta?: Record<string, unknown>) => log("warn", message, meta),
  error: (message: string, meta?: Record<string, unknown>) => log("error", message, meta),
};
