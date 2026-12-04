import { ERROR_CODES, type ErrorCode, type ValidationIssue } from "@chikopi/shared";

export class AppError extends Error {
  readonly statusCode: number;
  readonly code: ErrorCode;
  readonly details?: ValidationIssue[];

  constructor(statusCode: number, code: ErrorCode, message: string, details?: ValidationIssue[]) {
    super(message);
    this.name = "AppError";
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }
}

export class ValidationError extends AppError {
  constructor(message = "Data tidak valid", details?: ValidationIssue[]) {
    super(400, ERROR_CODES.VALIDATION_ERROR, message, details);
  }
}

export class UnauthorizedError extends AppError {
  constructor(message = "Autentikasi diperlukan") {
    super(401, ERROR_CODES.UNAUTHORIZED, message);
  }
}

export class ForbiddenError extends AppError {
  constructor(message = "Akses ditolak") {
    super(403, ERROR_CODES.FORBIDDEN, message);
  }
}

export class NotFoundError extends AppError {
  constructor(message = "Data tidak ditemukan") {
    super(404, ERROR_CODES.NOT_FOUND, message);
  }
}

export class ConflictError extends AppError {
  constructor(
    message = "Terjadi konflik data",
    code: ErrorCode = ERROR_CODES.CONFLICT,
    details?: ValidationIssue[],
  ) {
    super(409, code, message, details);
  }
}

export class UnprocessableError extends AppError {
  constructor(
    message = "Permintaan tidak dapat diproses",
    code: ErrorCode = ERROR_CODES.UNPROCESSABLE_ENTITY,
  ) {
    super(422, code, message);
  }
}

export class RateLimitError extends AppError {
  constructor(message = "Terlalu banyak percobaan. Silakan tunggu sebentar.") {
    super(429, ERROR_CODES.RATE_LIMITED, message);
  }
}
