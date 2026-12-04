import {
  boolean,
  datetime,
  index,
  int,
  json,
  mysqlEnum,
  mysqlTable,
  text,
  tinyint,
  varchar,
} from "drizzle-orm/mysql-core";
import { adminUsers } from "./auth.js";

export const contentBlocks = mysqlTable("content_blocks", {
  id: int("id", { unsigned: true }).autoincrement().primaryKey(),
  blockKey: varchar("block_key", { length: 64 }).notNull().unique(),
  title: varchar("title", { length: 160 }).notNull(),
  contentJson: json("content_json").notNull(),
  isActive: boolean("is_active").notNull().default(true),
  updatedBy: int("updated_by", { unsigned: true }).references(() => adminUsers.id, {
    onDelete: "set null",
  }),
  createdAt: datetime("created_at", { fsp: 3 })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: datetime("updated_at", { fsp: 3 })
    .notNull()
    .$defaultFn(() => new Date())
    .$onUpdateFn(() => new Date()),
});

export const galleryItems = mysqlTable(
  "gallery_items",
  {
    id: int("id", { unsigned: true }).autoincrement().primaryKey(),
    title: varchar("title", { length: 120 }).notNull(),
    category: mysqlEnum("category", ["ambiance", "drinks", "pastry", "events"])
      .notNull()
      .default("ambiance"),
    imageUrl: varchar("image_url", { length: 255 }).notNull(),
    altText: varchar("alt_text", { length: 200 }).notNull(),
    caption: varchar("caption", { length: 260 }),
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
  (table) => [
    index("idx_gallery_active_cat_sort").on(table.isActive, table.category, table.sortOrder),
  ],
);

export const seoMetadata = mysqlTable("seo_metadata", {
  id: int("id", { unsigned: true }).autoincrement().primaryKey(),
  pageKey: varchar("page_key", { length: 40 }).notNull().unique(),
  metaTitle: varchar("meta_title", { length: 160 }).notNull(),
  metaDescription: varchar("meta_description", { length: 320 }).notNull(),
  ogImageUrl: varchar("og_image_url", { length: 255 }),
  canonicalUrl: varchar("canonical_url", { length: 255 }),
  noIndex: boolean("no_index").notNull().default(false),
  updatedBy: int("updated_by", { unsigned: true }).references(() => adminUsers.id, {
    onDelete: "set null",
  }),
  createdAt: datetime("created_at", { fsp: 3 })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: datetime("updated_at", { fsp: 3 })
    .notNull()
    .$defaultFn(() => new Date())
    .$onUpdateFn(() => new Date()),
});

export const businessSettings = mysqlTable("business_settings", {
  id: tinyint("id", { unsigned: true }).primaryKey().default(1),
  cafeName: varchar("cafe_name", { length: 100 }).notNull(),
  tagline: varchar("tagline", { length: 200 }),
  address: varchar("address", { length: 400 }).notNull(),
  addressNotes: varchar("address_notes", { length: 255 }),
  googleMapsUrl: varchar("google_maps_url", { length: 500 }),
  whatsappNumber: varchar("whatsapp_number", { length: 24 }).notNull(),
  phoneNumber: varchar("phone_number", { length: 24 }),
  email: varchar("email", { length: 120 }),
  instagramUrl: varchar("instagram_url", { length: 255 }),
  tiktokUrl: varchar("tiktok_url", { length: 255 }),
  operatingHoursJson: json("operating_hours_json").notNull(),
  holidayNotice: varchar("holiday_notice", { length: 255 }),
  preorderEnabled: boolean("preorder_enabled").notNull().default(true),
  whatsappOrderTemplate: text("whatsapp_order_template"),
  pickupPolicyText: text("pickup_policy_text"),
  updatedBy: int("updated_by", { unsigned: true }).references(() => adminUsers.id, {
    onDelete: "set null",
  }),
  createdAt: datetime("created_at", { fsp: 3 })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: datetime("updated_at", { fsp: 3 })
    .notNull()
    .$defaultFn(() => new Date())
    .$onUpdateFn(() => new Date()),
});
