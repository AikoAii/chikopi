import { boolean, datetime, index, int, mysqlTable, text, varchar } from "drizzle-orm/mysql-core";

export const categories = mysqlTable(
  "categories",
  {
    id: int("id", { unsigned: true }).autoincrement().primaryKey(),
    name: varchar("name", { length: 80 }).notNull(),
    slug: varchar("slug", { length: 100 }).notNull().unique(),
    description: varchar("description", { length: 255 }),
    sortOrder: int("sort_order").notNull().default(0),
    isActive: boolean("is_active").notNull().default(true),
    createdAt: datetime("created_at", { fsp: 3 })
      .notNull()
      .$defaultFn(() => new Date()),
    updatedAt: datetime("updated_at", { fsp: 3 })
      .notNull()
      .$defaultFn(() => new Date())
      .$onUpdateFn(() => new Date()),
  },
  (table) => [index("idx_categories_active_sort").on(table.isActive, table.sortOrder)],
);

export const products = mysqlTable(
  "products",
  {
    id: int("id", { unsigned: true }).autoincrement().primaryKey(),
    categoryId: int("category_id", { unsigned: true })
      .notNull()
      .references(() => categories.id, { onDelete: "restrict" }),
    name: varchar("name", { length: 120 }).notNull(),
    slug: varchar("slug", { length: 140 }).notNull().unique(),
    shortDescription: varchar("short_description", { length: 240 }).notNull(),
    description: text("description"),
    allergenInfo: varchar("allergen_info", { length: 255 }),
    basePriceIdr: int("base_price_idr", { unsigned: true }).notNull(),
    isAvailable: boolean("is_available").notNull().default(true),
    isFeatured: boolean("is_featured").notNull().default(false),
    isActive: boolean("is_active").notNull().default(true),
    sortOrder: int("sort_order").notNull().default(0),
    metaTitle: varchar("meta_title", { length: 160 }),
    metaDescription: varchar("meta_description", { length: 320 }),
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
    index("idx_products_public_list").on(
      table.deletedAt,
      table.isActive,
      table.categoryId,
      table.sortOrder,
    ),
    index("idx_products_featured").on(table.deletedAt, table.isActive, table.isFeatured),
    index("idx_products_name").on(table.name),
  ],
);

export const productVariants = mysqlTable(
  "product_variants",
  {
    id: int("id", { unsigned: true }).autoincrement().primaryKey(),
    productId: int("product_id", { unsigned: true })
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    name: varchar("name", { length: 60 }).notNull(),
    priceIdr: int("price_idr", { unsigned: true }).notNull(),
    isDefault: boolean("is_default").notNull().default(false),
    isAvailable: boolean("is_available").notNull().default(true),
    sortOrder: int("sort_order").notNull().default(0),
    createdAt: datetime("created_at", { fsp: 3 })
      .notNull()
      .$defaultFn(() => new Date()),
    updatedAt: datetime("updated_at", { fsp: 3 })
      .notNull()
      .$defaultFn(() => new Date())
      .$onUpdateFn(() => new Date()),
  },
  (table) => [index("idx_variants_product").on(table.productId, table.sortOrder)],
);

export const productImages = mysqlTable(
  "product_images",
  {
    id: int("id", { unsigned: true }).autoincrement().primaryKey(),
    productId: int("product_id", { unsigned: true })
      .notNull()
      .references(() => products.id, { onDelete: "cascade" }),
    imageUrl: varchar("image_url", { length: 255 }).notNull(),
    altText: varchar("alt_text", { length: 200 }).notNull(),
    isPrimary: boolean("is_primary").notNull().default(false),
    sortOrder: int("sort_order").notNull().default(0),
    createdAt: datetime("created_at", { fsp: 3 })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (table) => [
    index("idx_product_images_product").on(table.productId, table.isPrimary, table.sortOrder),
  ],
);
