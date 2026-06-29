type LogLevel = "info" | "warn" | "error";

function normalizeValue(value: unknown, seen: WeakSet<object>): unknown {
  if (value instanceof Error) {
    const normalized: Record<string, unknown> = {
      name: value.name,
      message: value.message,
    };
    if (value.stack) normalized.stack = value.stack;
    if ("cause" in value && value.cause) {
      normalized.cause = normalizeValue(value.cause, seen);
    }
    return normalized;
  }

  if (typeof value === "bigint") return value.toString();
  if (value instanceof Date) return value.toISOString();
  if (!value || typeof value !== "object") return value;

  if (seen.has(value)) return "[Circular]";
  seen.add(value);

  if (Array.isArray(value)) {
    return value.map((item) => normalizeValue(item, seen));
  }

  const entries = Object.entries(value as Record<string, unknown>);
  if (entries.length === 0) {
    const tag = Object.prototype.toString.call(value);
    return tag === "[object Object]" ? {} : String(value);
  }

  return Object.fromEntries(
    entries.map(([key, entryValue]) => [key, normalizeValue(entryValue, seen)])
  );
}

function normalizeMeta(meta?: Record<string, unknown>): Record<string, unknown> | undefined {
  if (!meta) return undefined;
  const seen = new WeakSet<object>();
  return normalizeValue(meta, seen) as Record<string, unknown>;
}

function log(level: LogLevel, message: string, meta?: Record<string, unknown>) {
  if (process.env.NODE_ENV === "production" && level === "info") return;
  const normalizedMeta = normalizeMeta(meta);
  const payload = normalizedMeta ? { message, ...normalizedMeta } : { message };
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
