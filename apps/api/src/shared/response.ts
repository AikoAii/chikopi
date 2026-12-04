import type {
  ApiError,
  ApiSuccess,
  ErrorCode,
  PaginationMeta,
  ValidationIssue,
} from "@chikopi/shared";

export function ok<T>(data: T, meta?: PaginationMeta): ApiSuccess<T> {
  if (meta) {
    return { success: true, data, meta };
  }
  return { success: true, data };
}

export function fail(
  code: ErrorCode,
  message: string,
  requestId: string,
  details?: ValidationIssue[],
): ApiError {
  return {
    success: false,
    error: {
      code,
      message,
      ...(details ? { details } : {}),
      requestId,
    },
  };
}
