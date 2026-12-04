import type { OrderStatus } from "@chikopi/shared";
import { and, count, desc, eq, gte, inArray, isNull, like, lte, or } from "drizzle-orm";
import { db } from "../../config/database.js";
import {
  businessSettings,
  orderItems,
  orders,
  productVariants,
  products,
} from "../../db/schema/index.js";

export const ordersRepository = {
  async getPreorderSettings() {
    const rows = await db
      .select({
        cafeName: businessSettings.cafeName,
        preorderEnabled: businessSettings.preorderEnabled,
        whatsappNumber: businessSettings.whatsappNumber,
      })
      .from(businessSettings)
      .where(eq(businessSettings.id, 1))
      .limit(1);
    return (
      rows[0] ?? {
        cafeName: "ChiKopi",
        preorderEnabled: true,
        whatsappNumber: "628000000000",
      }
    );
  },

  async findProductsAndVariantsByIds(productIds: number[]) {
    if (productIds.length === 0) return { productRows: [], variantRows: [] };

    const [productRows, variantRows] = await Promise.all([
      db
        .select({
          id: products.id,
          name: products.name,
          basePriceIdr: products.basePriceIdr,
          isAvailable: products.isAvailable,
          isActive: products.isActive,
        })
        .from(products)
        .where(and(inArray(products.id, productIds), isNull(products.deletedAt))),
      db
        .select({
          id: productVariants.id,
          productId: productVariants.productId,
          name: productVariants.name,
          priceIdr: productVariants.priceIdr,
          isAvailable: productVariants.isAvailable,
        })
        .from(productVariants)
        .where(inArray(productVariants.productId, productIds)),
    ]);

    return { productRows, variantRows };
  },

  async createOrderWithItems(
    orderData: {
      orderCode: string;
      customerName: string;
      customerPhone: string;
      pickupTimePreference: string | null;
      customerNotes: string | null;
      totalItems: number;
      subtotalIdr: number;
    },
    itemsData: Array<{
      productId: number;
      variantId: number | null;
      productNameSnapshot: string;
      variantNameSnapshot: string | null;
      unitPriceIdr: number;
      quantity: number;
      lineTotalIdr: number;
      itemNotes: string | null;
    }>,
  ) {
    return db.transaction(async (tx) => {
      const [inserted] = await tx.insert(orders).values({
        orderCode: orderData.orderCode,
        customerName: orderData.customerName,
        customerPhone: orderData.customerPhone,
        pickupTimePreference: orderData.pickupTimePreference,
        customerNotes: orderData.customerNotes,
        status: "pending",
        totalItems: orderData.totalItems,
        subtotalIdr: orderData.subtotalIdr,
      });

      const orderId = inserted.insertId;
      await tx.insert(orderItems).values(
        itemsData.map((item) => ({
          orderId,
          ...item,
        })),
      );

      return orderId;
    });
  },

  async findAdminOrders(filters: {
    status?: OrderStatus;
    fromDate?: Date;
    toDate?: Date;
    search?: string;
    page: number;
    limit: number;
  }) {
    const conditions = [];
    if (filters.status) conditions.push(eq(orders.status, filters.status));
    if (filters.fromDate) conditions.push(gte(orders.createdAt, filters.fromDate));
    if (filters.toDate) conditions.push(lte(orders.createdAt, filters.toDate));
    if (filters.search) {
      const pattern = `%${filters.search}%`;
      const cond = or(
        like(orders.orderCode, pattern),
        like(orders.customerName, pattern),
        like(orders.customerPhone, pattern),
      );
      if (cond) conditions.push(cond);
    }

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
    const [{ total }] = await db.select({ total: count() }).from(orders).where(whereClause);

    const offset = (filters.page - 1) * filters.limit;
    const items = await db
      .select()
      .from(orders)
      .where(whereClause)
      .orderBy(desc(orders.createdAt))
      .limit(filters.limit)
      .offset(offset);

    return { items, total };
  },

  async findAdminOrderById(id: number) {
    const rows = await db.select().from(orders).where(eq(orders.id, id)).limit(1);
    const order = rows[0];
    if (!order) return null;

    const items = await db.select().from(orderItems).where(eq(orderItems.orderId, order.id));

    return { ...order, items };
  },

  async updateOrderStatus(
    id: number,
    data: {
      status: OrderStatus;
      cancelledReason?: string | null;
      internalNotes?: string | null;
      confirmedAt?: Date;
      readyAt?: Date;
      completedAt?: Date;
      cancelledAt?: Date;
    },
  ) {
    await db
      .update(orders)
      .set({
        status: data.status,
        ...(data.cancelledReason !== undefined ? { cancelledReason: data.cancelledReason } : {}),
        ...(data.internalNotes !== undefined ? { internalNotes: data.internalNotes } : {}),
        ...(data.confirmedAt ? { confirmedAt: data.confirmedAt } : {}),
        ...(data.readyAt ? { readyAt: data.readyAt } : {}),
        ...(data.completedAt ? { completedAt: data.completedAt } : {}),
        ...(data.cancelledAt ? { cancelledAt: data.cancelledAt } : {}),
      })
      .where(eq(orders.id, id));
    return this.findAdminOrderById(id);
  },

  async updateOrderNotes(id: number, internalNotes: string | null) {
    await db.update(orders).set({ internalNotes }).where(eq(orders.id, id));
    return this.findAdminOrderById(id);
  },
};
