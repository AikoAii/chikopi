import {
  ERROR_CODES,
  type OrderStatusUpdateInput,
  type OrderSubmitInput,
  type ValidationIssue,
  formatIdr,
  isValidOrderTransition,
  normalizeIndonesiaPhone,
} from "@chikopi/shared";
import {
  ConflictError,
  ForbiddenError,
  NotFoundError,
  UnprocessableError,
  ValidationError,
} from "../../shared/errors.js";
import { authRepository } from "../auth/auth.repository.js";
import type { AuthenticatedAdmin } from "../auth/auth.service.js";
import { ordersRepository } from "./orders.repository.js";

export function generateOrderCode(now = new Date()): string {
  const datePart = now.toISOString().slice(0, 10).replace(/-/g, "");
  const rand = crypto.randomUUID().replace(/-/g, "").slice(0, 4).toUpperCase();
  return `CHK-${datePart}-${rand}`;
}

export function buildWhatsappOrderUrl(
  whatsappNumber: string,
  orderCode: string,
  customerName: string,
  subtotalIdr: number,
  items: Array<{
    productNameSnapshot: string;
    variantNameSnapshot: string | null;
    quantity: number;
  }>,
): string {
  const lines = items.map(
    (i) =>
      `- ${i.quantity}x ${i.productNameSnapshot}${i.variantNameSnapshot ? ` (${i.variantNameSnapshot})` : ""}`,
  );
  const text = [
    `Halo ChiKopi, saya ingin konfirmasi Pre-Order *${orderCode}*`,
    `Nama: ${customerName}`,
    "",
    "Rincian:",
    ...lines,
    "",
    `Estimasi Total: *${formatIdr(subtotalIdr)}*`,
  ].join("\n");

  return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(text)}`;
}

export const ordersService = {
  async previewOrder(
    rawItems: Array<{ productId: number; variantId?: number | null; quantity: number }>,
  ) {
    const productIds = [...new Set(rawItems.map((i) => i.productId))];
    const { productRows, variantRows } =
      await ordersRepository.findProductsAndVariantsByIds(productIds);

    const productMap = new Map(productRows.map((p) => [p.id, p]));
    const variantMap = new Map(variantRows.map((v) => [v.id, v]));

    let totalItems = 0;
    let subtotalIdr = 0;
    let hasUnavailable = false;

    const resolvedItems = rawItems.map((item) => {
      const product = productMap.get(item.productId);
      if (!product || !product.isActive) {
        hasUnavailable = true;
        return {
          productId: item.productId,
          variantId: item.variantId ?? null,
          quantity: item.quantity,
          available: false,
          unitPriceIdr: 0,
          lineTotalIdr: 0,
          productName: "Menu tidak tersedia",
          variantName: null,
        };
      }

      let unitPriceIdr = product.basePriceIdr;
      let variantName: string | null = null;
      let available = product.isAvailable;

      if (item.variantId) {
        const variant = variantMap.get(item.variantId);
        if (!variant || variant.productId !== product.id || !variant.isAvailable) {
          available = false;
        } else {
          unitPriceIdr = variant.priceIdr;
          variantName = variant.name;
        }
      }

      if (!available) hasUnavailable = true;

      const lineTotalIdr = unitPriceIdr * item.quantity;
      totalItems += item.quantity;
      subtotalIdr += lineTotalIdr;

      return {
        productId: product.id,
        variantId: item.variantId ?? null,
        quantity: item.quantity,
        available,
        unitPriceIdr,
        lineTotalIdr,
        productName: product.name,
        variantName,
      };
    });

    return {
      items: resolvedItems,
      totalItems,
      subtotalIdr,
      hasUnavailable,
    };
  },

  async submitOrder(input: OrderSubmitInput) {
    const settings = await ordersRepository.getPreorderSettings();
    if (!settings.preorderEnabled) {
      throw new ForbiddenError("Fitur pre-order sedang dinonaktifkan sementara");
    }

    const normalizedPhone = normalizeIndonesiaPhone(input.customerPhone);
    if (!normalizedPhone) {
      throw new ValidationError("Nomor WhatsApp tidak valid", [
        {
          field: "customerPhone",
          message: "Gunakan nomor HP Indonesia yang valid (contoh: 0812...)",
        },
      ]);
    }

    const productIds = [...new Set(input.items.map((i) => i.productId))];
    const { productRows, variantRows } =
      await ordersRepository.findProductsAndVariantsByIds(productIds);
    const productMap = new Map(productRows.map((p) => [p.id, p]));
    const variantMap = new Map(variantRows.map((v) => [v.id, v]));

    const unavailableIssues: ValidationIssue[] = [];
    const itemsToInsert: Array<{
      productId: number;
      variantId: number | null;
      productNameSnapshot: string;
      variantNameSnapshot: string | null;
      unitPriceIdr: number;
      quantity: number;
      lineTotalIdr: number;
      itemNotes: string | null;
    }> = [];

    let totalItems = 0;
    let subtotalIdr = 0;

    for (const [idx, item] of input.items.entries()) {
      const product = productMap.get(item.productId);
      if (!product || !product.isActive || !product.isAvailable) {
        unavailableIssues.push({
          field: `items[${idx}]`,
          message: `${product?.name ?? `Produk #${item.productId}`} sedang habis atau tidak tersedia`,
        });
        continue;
      }

      let unitPriceIdr = product.basePriceIdr;
      let variantName: string | null = null;

      if (item.variantId) {
        const variant = variantMap.get(item.variantId);
        if (!variant || variant.productId !== product.id || !variant.isAvailable) {
          unavailableIssues.push({
            field: `items[${idx}]`,
            message: `Varian untuk ${product.name} sedang tidak tersedia`,
          });
          continue;
        }
        unitPriceIdr = variant.priceIdr;
        variantName = variant.name;
      }

      const lineTotalIdr = unitPriceIdr * item.quantity;
      totalItems += item.quantity;
      subtotalIdr += lineTotalIdr;

      itemsToInsert.push({
        productId: product.id,
        variantId: item.variantId ?? null,
        productNameSnapshot: product.name,
        variantNameSnapshot: variantName,
        unitPriceIdr,
        quantity: item.quantity,
        lineTotalIdr,
        itemNotes: item.itemNotes ?? null,
      });
    }

    if (unavailableIssues.length > 0) {
      throw new ConflictError(
        "Beberapa item di keranjang sedang habis.",
        ERROR_CODES.ITEM_UNAVAILABLE,
        unavailableIssues,
      );
    }

    const orderCode = generateOrderCode();
    const orderId = await ordersRepository.createOrderWithItems(
      {
        orderCode,
        customerName: input.customerName,
        customerPhone: normalizedPhone,
        pickupTimePreference: input.pickupTimePreference ?? null,
        customerNotes: input.customerNotes ?? null,
        totalItems,
        subtotalIdr,
      },
      itemsToInsert,
    );

    const whatsappUrl = buildWhatsappOrderUrl(
      settings.whatsappNumber,
      orderCode,
      input.customerName,
      subtotalIdr,
      itemsToInsert,
    );

    return {
      id: orderId,
      orderCode,
      status: "pending" as const,
      totalItems,
      subtotalIdr,
      items: itemsToInsert,
      whatsappUrl,
    };
  },

  async listAdminOrders(filters: {
    status?: string;
    fromDate?: string;
    toDate?: string;
    search?: string;
    page: number;
    limit: number;
  }) {
    return ordersRepository.findAdminOrders({
      status: filters.status as Parameters<typeof ordersRepository.findAdminOrders>[0]["status"],
      fromDate: filters.fromDate ? new Date(filters.fromDate) : undefined,
      toDate: filters.toDate ? new Date(filters.toDate) : undefined,
      search: filters.search,
      page: filters.page,
      limit: filters.limit,
    });
  },

  async getAdminOrderById(id: number) {
    const order = await ordersRepository.findAdminOrderById(id);
    if (!order) {
      throw new NotFoundError("Pesanan tidak ditemukan");
    }
    return order;
  },

  async transitionOrderStatus(
    id: number,
    input: OrderStatusUpdateInput,
    actor: AuthenticatedAdmin,
    ip: string,
  ) {
    const current = await ordersRepository.findAdminOrderById(id);
    if (!current) {
      throw new NotFoundError("Pesanan tidak ditemukan");
    }

    if (!isValidOrderTransition(current.status, input.status)) {
      throw new UnprocessableError(
        `Transisi status dari '${current.status}' ke '${input.status}' tidak diizinkan`,
        ERROR_CODES.INVALID_STATUS_TRANSITION,
      );
    }

    const now = new Date();
    const updated = await ordersRepository.updateOrderStatus(id, {
      status: input.status,
      cancelledReason: input.status === "cancelled" ? (input.cancelledReason ?? null) : undefined,
      internalNotes: input.internalNotes,
      ...(input.status === "confirmed" ? { confirmedAt: now } : {}),
      ...(input.status === "ready" ? { readyAt: now } : {}),
      ...(input.status === "completed" ? { completedAt: now } : {}),
      ...(input.status === "cancelled" ? { cancelledAt: now } : {}),
    });

    await authRepository.insertActivityLog({
      actorId: actor.id,
      actorEmailSnapshot: actor.email,
      action: "order.status_change",
      entityType: "order",
      entityId: String(id),
      summary: `Mengubah status pesanan ${current.orderCode} dari ${current.status} ke ${input.status}`,
      ipAddress: ip,
    });

    return updated;
  },

  async updateOrderNotes(
    id: number,
    internalNotes: string | null,
    actor: AuthenticatedAdmin,
    ip: string,
  ) {
    const current = await ordersRepository.findAdminOrderById(id);
    if (!current) {
      throw new NotFoundError("Pesanan tidak ditemukan");
    }
    const updated = await ordersRepository.updateOrderNotes(id, internalNotes);
    await authRepository.insertActivityLog({
      actorId: actor.id,
      actorEmailSnapshot: actor.email,
      action: "order.notes_update",
      entityType: "order",
      entityId: String(id),
      summary: `Memperbarui catatan internal pesanan ${current.orderCode}`,
      ipAddress: ip,
    });
    return updated;
  },
};
