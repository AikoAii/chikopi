import { datetime, index, int, mysqlEnum, mysqlTable, varchar } from "drizzle-orm/mysql-core";
import { productVariants, products } from "./catalog.js";

export const orders = mysqlTable(
  "orders",
  {
    id: int("id", { unsigned: true }).autoincrement().primaryKey(),
    orderCode: varchar("order_code", { length: 32 }).notNull().unique(),
    customerName: varchar("customer_name", { length: 100 }).notNull(),
    customerPhone: varchar("customer_phone", { length: 24 }).notNull(),
    pickupTimePreference: varchar("pickup_time_preference", { length: 60 }),
    customerNotes: varchar("customer_notes", { length: 500 }),
    status: mysqlEnum("status", [
      "pending",
      "confirmed",
      "preparing",
      "ready",
      "completed",
      "cancelled",
    ])
      .notNull()
      .default("pending"),
    totalItems: int("total_items", { unsigned: true }).notNull(),
    subtotalIdr: int("subtotal_idr", { unsigned: true }).notNull(),
    internalNotes: varchar("internal_notes", { length: 500 }),
    cancelledReason: varchar("cancelled_reason", { length: 255 }),
    confirmedAt: datetime("confirmed_at", { fsp: 3 }),
    readyAt: datetime("ready_at", { fsp: 3 }),
    completedAt: datetime("completed_at", { fsp: 3 }),
    cancelledAt: datetime("cancelled_at", { fsp: 3 }),
    createdAt: datetime("created_at", { fsp: 3 })
      .notNull()
      .$defaultFn(() => new Date()),
    updatedAt: datetime("updated_at", { fsp: 3 })
      .notNull()
      .$defaultFn(() => new Date())
      .$onUpdateFn(() => new Date()),
  },
  (table) => [
    index("idx_orders_status_created").on(table.status, table.createdAt),
    index("idx_orders_phone").on(table.customerPhone),
    index("idx_orders_created").on(table.createdAt),
  ],
);

export const orderItems = mysqlTable(
  "order_items",
  {
    id: int("id", { unsigned: true }).autoincrement().primaryKey(),
    orderId: int("order_id", { unsigned: true })
      .notNull()
      .references(() => orders.id, { onDelete: "cascade" }),
    productId: int("product_id", { unsigned: true }).references(() => products.id, {
      onDelete: "set null",
    }),
    variantId: int("variant_id", { unsigned: true }).references(() => productVariants.id, {
      onDelete: "set null",
    }),
    productNameSnapshot: varchar("product_name_snapshot", { length: 120 }).notNull(),
    variantNameSnapshot: varchar("variant_name_snapshot", { length: 60 }),
    unitPriceIdr: int("unit_price_idr", { unsigned: true }).notNull(),
    quantity: int("quantity", { unsigned: true }).notNull(),
    lineTotalIdr: int("line_total_idr", { unsigned: true }).notNull(),
    itemNotes: varchar("item_notes", { length: 200 }),
    createdAt: datetime("created_at", { fsp: 3 })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (table) => [index("idx_order_items_order").on(table.orderId)],
);
