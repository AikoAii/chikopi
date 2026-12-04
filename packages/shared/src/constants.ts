export const ORDER_STATUS = [
  "pending",
  "confirmed",
  "preparing",
  "ready",
  "completed",
  "cancelled",
] as const;

export type OrderStatus = (typeof ORDER_STATUS)[number];

export const ORDER_STATUS_TRANSITIONS: Record<OrderStatus, readonly OrderStatus[]> = {
  pending: ["confirmed", "cancelled"],
  confirmed: ["preparing", "cancelled"],
  preparing: ["ready", "cancelled"],
  ready: ["completed", "cancelled"],
  completed: [],
  cancelled: [],
};

export const ADMIN_ROLE = ["owner", "editor", "staff"] as const;
export type AdminRole = (typeof ADMIN_ROLE)[number];

export const GALLERY_CATEGORY = ["ambiance", "drinks", "pastry", "events"] as const;
export type GalleryCategory = (typeof GALLERY_CATEGORY)[number];

export const PROMO_OFFER_TYPE = [
  "percentage_info",
  "fixed_info",
  "bundle_info",
  "announcement",
] as const;
export type PromoOfferType = (typeof PROMO_OFFER_TYPE)[number];

export const UPLOAD_FOLDERS = ["products", "promotions", "gallery", "content", "seo"] as const;
export type UploadFolder = (typeof UPLOAD_FOLDERS)[number];

export const ERROR_CODES = {
  VALIDATION_ERROR: "VALIDATION_ERROR",
  UNAUTHORIZED: "UNAUTHORIZED",
  FORBIDDEN: "FORBIDDEN",
  NOT_FOUND: "NOT_FOUND",
  CONFLICT: "CONFLICT",
  ITEM_UNAVAILABLE: "ITEM_UNAVAILABLE",
  UNPROCESSABLE_ENTITY: "UNPROCESSABLE_ENTITY",
  INVALID_STATUS_TRANSITION: "INVALID_STATUS_TRANSITION",
  PREORDER_DISABLED: "PREORDER_DISABLED",
  RATE_LIMITED: "RATE_LIMITED",
  INTERNAL_ERROR: "INTERNAL_ERROR",
} as const;

export type ErrorCode = (typeof ERROR_CODES)[keyof typeof ERROR_CODES];
