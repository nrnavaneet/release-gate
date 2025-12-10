type Level = "debug" | "info" | "warn" | "error";

const levelOrder: Record<Level, number> = {
  debug: 10,
  info: 20,
  warn: 30,
  error: 40,
};

const currentLevel = process.env.LOG_LEVEL as Level || "info";

function shouldLog(level: Level): boolean {
  return levelOrder[level] >= levelOrder[currentLevel];
}

function log(level: Level, message: string, meta?: Record<string, unknown>): void {
  if (!shouldLog(level)) return;
  const payload = {
    level,
    message,
    ...meta,
    ts: new Date().toISOString(),
  };
  // Avoid JSON serialization errors in early boot; stringify best-effort.
  try {
    // eslint-disable-next-line no-console
    console.log(JSON.stringify(payload));
  } catch {
    // eslint-disable-next-line no-console
    console.log(`[${level}] ${message}`);
  }
}

export const logger = {
  debug: (message: string, meta?: Record<string, unknown>) => log("debug", message, meta),
  info: (message: string, meta?: Record<string, unknown>) => log("info", message, meta),
  warn: (message: string, meta?: Record<string, unknown>) => log("warn", message, meta),
  error: (message: string, meta?: Record<string, unknown>) => log("error", message, meta),
};

