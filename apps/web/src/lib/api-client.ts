import type { ApiResponse } from "@chikopi/shared";
import { webEnv } from "./env.js";

export interface ApiFetchOptions {
  method?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  body?: unknown;
  cookie?: string | null;
  timeoutMs?: number;
  baseUrl?: string;
}

export class ApiClientError extends Error {
  readonly statusCode: number;
  readonly code: string;

  constructor(statusCode: number, code: string, message: string) {
    super(message);
    this.name = "ApiClientError";
    this.statusCode = statusCode;
    this.code = code;
  }
}

export async function apiFetch<T>(path: string, options: ApiFetchOptions = {}): Promise<T> {
  const {
    method = "GET",
    body,
    cookie,
    timeoutMs = 5000,
    baseUrl = webEnv.API_INTERNAL_URL,
  } = options;

  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  const headers: Record<string, string> = {
    Accept: "application/json",
  };
  if (body !== undefined) {
    headers["Content-Type"] = "application/json";
  }
  if (cookie) {
    headers.Cookie = cookie;
  }

  try {
    const response = await fetch(`${baseUrl}${path}`, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    const payload = (await response.json()) as ApiResponse<T>;
    if (!response.ok || !payload.success) {
      const errCode = !payload.success ? payload.error.code : "API_ERROR";
      const errMsg = !payload.success
        ? payload.error.message
        : `Request failed with status ${response.status}`;
      throw new ApiClientError(response.status, errCode, errMsg);
    }

    return payload.data;
  } catch (error) {
    if (error instanceof ApiClientError) {
      throw error;
    }
    if (error instanceof Error && error.name === "AbortError") {
      throw new ApiClientError(504, "API_TIMEOUT", "Koneksi ke server API melebihi batas waktu");
    }
    throw new ApiClientError(503, "API_UNAVAILABLE", "Layanan API sedang tidak tersedia");
  } finally {
    clearTimeout(timer);
  }
}
