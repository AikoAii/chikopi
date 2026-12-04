import { RateLimitError } from "../shared/errors.js";

export interface RateLimiterOptions {
  windowMs: number;
  maxRequests: number;
  keyPrefix: string;
}

export function extractClientIp(headers: Headers): string {
  const forwarded = headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0]?.trim() || "unknown";
  }
  return headers.get("x-real-ip")?.trim() || "unknown";
}

export function createRateLimiter(options: RateLimiterOptions) {
  const hits = new Map<string, number[]>();

  return {
    check(key: string): void {
      const now = Date.now();
      const windowStart = now - options.windowMs;
      const fullKey = `${options.keyPrefix}:${key}`;
      const timestamps = (hits.get(fullKey) ?? []).filter((ts) => ts > windowStart);

      if (timestamps.length >= options.maxRequests) {
        hits.set(fullKey, timestamps);
        throw new RateLimitError();
      }

      timestamps.push(now);
      hits.set(fullKey, timestamps);
    },
    reset(key?: string): void {
      if (key) {
        hits.delete(`${options.keyPrefix}:${key}`);
      } else {
        hits.clear();
      }
    },
  };
}
