import {
  boolean,
  datetime,
  index,
  int,
  mysqlEnum,
  mysqlTable,
  primaryKey,
  text,
  varchar,
} from "drizzle-orm/mysql-core";
import { products } from "./catalog.js";

export const promotions = mysqlTable(
  "promotions",
  {
    id: int("id", { unsigned: true }).autoincrement().primaryKey(),
    title: varchar("title", { length: 140 }).notNull(),
    slug: varchar("slug", { length: 160 }).notNull().unique(),
    summary: varchar("summary", { length: 260 }).notNull(),
    description: text("description"),
    promoCode: varchar("promo_code", { length: 40 }),
    offerType: mysqlEnum("offer_type", [
      "percentage_info",
      "fixed_info",
      "bundle_info",
      "announcement",
    ])
      .notNull()
      .default("announcement"),
    imageUrl: varchar("image_url", { length: 255 }),
    altText: varchar("alt_text", { length: 200 }),
    startsAt: datetime("starts_at", { fsp: 3 }).notNull(),
    endsAt: datetime("ends_at", { fsp: 3 }).notNull(),
    isFeatured: boolean("is_featured").notNull().default(false),
    isActive: boolean("is_active").notNull().default(true),
    deletedAt: datetime("deleted_at", { fsp: 3 }),
    createdAt: datetime("created_at", { fsp: 3 })
      .notNull()
      .$defaultFn(() => new Date()),
    updatedAt: datetime("updated_at", { fsp: 3 })
      .notNull()
      .$defaultFn(() => new Date())
      .$onUpdateFn(() => new Date()),
  },
  (table) => [
    index("idx_promotions_active_window").on(
      table.deletedAt,
      table.isActive,
      table.startsAt,
      table.endsAt,
    ),
  ],
);

export const promotionProducts = mysqlTable(
  "promotion_products",
  {
    promotionId: int("promotion_id", { unsigned: true })
      .notNull()
      .references(() => promotions.id, { onDelete: "cascade" }),
    productId: int("product_id", { unsigned: true })
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
  },
  (table) => [primaryKey({ columns: [table.promotionId, table.productId] })],
);
