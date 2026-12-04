import type { AdminRole } from "@chikopi/shared";
import { and, count, desc, eq, gte, lte } from "drizzle-orm";
import { db } from "../../config/database.js";
import { activityLogs, adminSessions, adminUsers } from "../../db/schema/index.js";

const safeUserColumns = {
  id: adminUsers.id,
  name: adminUsers.name,
  email: adminUsers.email,
  role: adminUsers.role,
  isActive: adminUsers.isActive,
  lastLoginAt: adminUsers.lastLoginAt,
  createdAt: adminUsers.createdAt,
  updatedAt: adminUsers.updatedAt,
};

export const usersRepository = {
  async findAllUsers() {
    return db.select(safeUserColumns).from(adminUsers).orderBy(adminUsers.id);
  },

  async findUserById(id: number) {
    const rows = await db
      .select(safeUserColumns)
      .from(adminUsers)
      .where(eq(adminUsers.id, id))
      .limit(1);
    return rows[0] ?? null;
  },

  async findUserByEmail(email: string) {
    const rows = await db
      .select(safeUserColumns)
      .from(adminUsers)
      .where(eq(adminUsers.email, email.trim().toLowerCase()))
      .limit(1);
    return rows[0] ?? null;
  },

  async countActiveOwners() {
    const [{ total }] = await db
      .select({ total: count() })
      .from(adminUsers)
      .where(and(eq(adminUsers.role, "owner"), eq(adminUsers.isActive, true)));
    return total;
  },

  async createUser(data: { name: string; email: string; passwordHash: string; role: AdminRole }) {
    const [inserted] = await db.insert(adminUsers).values({
      name: data.name,
      email: data.email.trim().toLowerCase(),
      passwordHash: data.passwordHash,
      role: data.role,
      isActive: true,
    });
    return this.findUserById(inserted.insertId);
  },

  async updateUserAndRevokeSessions(
    id: number,
    data: {
      name?: string;
      role?: AdminRole;
      isActive?: boolean;
      passwordHash?: string;
    },
    revokeSessions: boolean,
  ) {
    await db.transaction(async (tx) => {
      await tx.update(adminUsers).set(data).where(eq(adminUsers.id, id));
      if (revokeSessions) {
        await tx.delete(adminSessions).where(eq(adminSessions.userId, id));
      }
    });
    return this.findUserById(id);
  },

  async findAuditLogs(filters: {
    entityType?: string;
    action?: string;
    actorId?: number;
    fromDate?: Date;
    toDate?: Date;
    page: number;
    limit: number;
  }) {
    const conditions = [];
    if (filters.entityType) conditions.push(eq(activityLogs.entityType, filters.entityType));
    if (filters.action) conditions.push(eq(activityLogs.action, filters.action));
    if (filters.actorId !== undefined) conditions.push(eq(activityLogs.actorId, filters.actorId));
    if (filters.fromDate) conditions.push(gte(activityLogs.createdAt, filters.fromDate));
    if (filters.toDate) conditions.push(lte(activityLogs.createdAt, filters.toDate));

    const whereClause = conditions.length > 0 ? and(...conditions) : undefined;
    const [{ total }] = await db.select({ total: count() }).from(activityLogs).where(whereClause);

    const offset = (filters.page - 1) * filters.limit;
    const items = await db
      .select()
      .from(activityLogs)
      .where(whereClause)
      .orderBy(desc(activityLogs.createdAt))
      .limit(filters.limit)
      .offset(offset);

    return { items, total };
  },
};
