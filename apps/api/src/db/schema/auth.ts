import {
  bigint,
  boolean,
  char,
  datetime,
  index,
  int,
  json,
  mysqlEnum,
  mysqlTable,
  varchar,
} from "drizzle-orm/mysql-core";

export const adminUsers = mysqlTable("admin_users", {
  id: int("id", { unsigned: true }).autoincrement().primaryKey(),
  name: varchar("name", { length: 100 }).notNull(),
  email: varchar("email", { length: 160 }).notNull().unique(),
  passwordHash: varchar("password_hash", { length: 255 }).notNull(),
  role: mysqlEnum("role", ["owner", "editor", "staff"]).notNull().default("staff"),
  isActive: boolean("is_active").notNull().default(true),
  lastLoginAt: datetime("last_login_at", { fsp: 3 }),
  createdAt: datetime("created_at", { fsp: 3 })
    .notNull()
    .$defaultFn(() => new Date()),
  updatedAt: datetime("updated_at", { fsp: 3 })
    .notNull()
    .$defaultFn(() => new Date())
    .$onUpdateFn(() => new Date()),
});

export const adminSessions = mysqlTable(
  "admin_sessions",
  {
    id: char("id", { length: 36 }).primaryKey(),
    userId: int("user_id", { unsigned: true })
      .notNull()
      .references(() => adminUsers.id, { onDelete: "cascade" }),
    tokenHash: char("token_hash", { length: 64 }).notNull().unique(),
    ipAddress: varchar("ip_address", { length: 45 }),
    userAgent: varchar("user_agent", { length: 255 }),
    expiresAt: datetime("expires_at", { fsp: 3 }).notNull(),
    lastSeenAt: datetime("last_seen_at", { fsp: 3 })
      .notNull()
      .$defaultFn(() => new Date()),
    createdAt: datetime("created_at", { fsp: 3 })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (table) => [
    index("idx_sessions_user").on(table.userId),
    index("idx_sessions_expires").on(table.expiresAt),
  ],
);

export const activityLogs = mysqlTable(
  "activity_logs",
  {
    id: bigint("id", { mode: "number", unsigned: true }).autoincrement().primaryKey(),
    actorId: int("actor_id", { unsigned: true }).references(() => adminUsers.id, {
      onDelete: "set null",
    }),
    actorEmailSnapshot: varchar("actor_email_snapshot", { length: 160 }),
    action: varchar("action", { length: 64 }).notNull(),
    entityType: varchar("entity_type", { length: 40 }).notNull(),
    entityId: varchar("entity_id", { length: 64 }),
    summary: varchar("summary", { length: 255 }).notNull(),
    metadataJson: json("metadata_json"),
    ipAddress: varchar("ip_address", { length: 45 }),
    createdAt: datetime("created_at", { fsp: 3 })
      .notNull()
      .$defaultFn(() => new Date()),
  },
  (table) => [
    index("idx_activity_created").on(table.createdAt),
    index("idx_activity_entity").on(table.entityType, table.entityId),
    index("idx_activity_actor").on(table.actorId),
  ],
);
