import { ORDER_STATUS_TRANSITIONS, type OrderStatus } from "./constants.js";

/**
 * Format integer IDR amount into Indonesian Rupiah string (e.g., "Rp 28.000").
 */
export function formatIdr(amount: number): string {
  const safeAmount = Math.max(0, Math.round(amount));
  const formatted = new Intl.NumberFormat("id-ID").format(safeAmount);
  return `Rp ${formatted}`;
}

/**
 * Format a Date or ISO string into Asia/Jakarta (WIB) readable date-time.
 */
export function formatWibDateTime(input: Date | string): string {
  const date = typeof input === "string" ? new Date(input) : input;
  return `${new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  }).format(date)} WIB`;
}

/**
 * Normalize Indonesian phone numbers to international digits starting with "62".
 * Returns null if the input is not a valid Indonesian mobile number (10-15 digits).
 */
export function normalizeIndonesiaPhone(raw: string): string | null {
  const digits = raw.replace(/\D/g, "");
  let normalized = digits;

  if (normalized.startsWith("0")) {
    normalized = `62${normalized.slice(1)}`;
  } else if (normalized.startsWith("8")) {
    normalized = `62${normalized}`;
  }

  if (!normalized.startsWith("628")) {
    return null;
  }

  if (normalized.length < 10 || normalized.length > 15) {
    return null;
  }

  return normalized;
}

/**
 * Check whether an order status transition is allowed by the MVP state machine.
 */
export function isValidOrderTransition(from: OrderStatus, to: OrderStatus): boolean {
  return ORDER_STATUS_TRANSITIONS[from].includes(to);
}
