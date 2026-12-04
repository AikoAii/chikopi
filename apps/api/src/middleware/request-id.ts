import pino from "pino";
import { env } from "../config/env.js";

export const REDACT_PATHS = [
  "password",
  "currentPassword",
  "newPassword",
  "token",
  "cookie",
  "authorization",
  "*.password",
  "*.currentPassword",
  "*.newPassword",
  "*.token",
  "*.cookie",
  "*.authorization",
  "req.headers.cookie",
  "req.headers.authorization",
];

export const logger = pino({
  level: env.LOG_LEVEL,
  redact: {
    paths: REDACT_PATHS,
    censor: "[REDACTED]",
  },
});

export function resolveRequestId(headers: Headers): string {
  const incoming = headers.get("x-request-id")?.trim();
  if (incoming && incoming.length <= 64) {
    return incoming;
  }
  return `req_${crypto.randomUUID()}`;
}
