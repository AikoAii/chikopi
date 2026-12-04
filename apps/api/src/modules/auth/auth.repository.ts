import { and, eq, gt, ne } from "drizzle-orm";
import { db } from "../../config/database.js";
import { activityLogs, adminSessions, adminUsers } from "../../db/schema/index.js";

export const authRepository = {
  async findUserByEmail(email: string) {
    const rows = await db
      .select()
      .from(adminUsers)
      .where(eq(adminUsers.email, email.trim().toLowerCase()))
      .limit(1);
    return rows[0] ?? null;
  },

  async findUserById(id: number) {
    const rows = await db.select().from(adminUsers).where(eq(adminUsers.id, id)).limit(1);
    return rows[0] ?? null;
  },

  async findSessionWithUser(tokenHash: string) {
    const now = new Date();
    const rows = await db
      .select({
        sessionId: adminSessions.id,
        expiresAt: adminSessions.expiresAt,
        userId: adminUsers.id,
        name: adminUsers.name,
        email: adminUsers.email,
        role: adminUsers.role,
        isActive: adminUsers.isActive,
        lastLoginAt: adminUsers.lastLoginAt,
      })
      .from(adminSessions)
      .innerJoin(adminUsers, eq(adminSessions.userId, adminUsers.id))
      .where(and(eq(adminSessions.tokenHash, tokenHash), gt(adminSessions.expiresAt, now)))
      .limit(1);
    return rows[0] ?? null;
  },

  async createSession(data: {
    id: string;
    userId: number;
    tokenHash: string;
    ipAddress: string;
    userAgent: string | null;
    expiresAt: Date;
  }) {
    await db.insert(adminSessions).values(data);
  },

  async updateUserLastLogin(userId: number) {
    await db.update(adminUsers).set({ lastLoginAt: new Date() }).where(eq(adminUsers.id, userId));
  },

  async deleteSessionByTokenHash(tokenHash: string) {
    await db.delete(adminSessions).where(eq(adminSessions.tokenHash, tokenHash));
  },

  async deleteOtherUserSessions(userId: number, currentTokenHash: string) {
    await db
      .delete(adminSessions)
      .where(and(eq(adminSessions.userId, userId), ne(adminSessions.tokenHash, currentTokenHash)));
  },

  async updateUserPassword(userId: number, passwordHash: string) {
    await db.update(adminUsers).set({ passwordHash }).where(eq(adminUsers.id, userId));
  },

  async insertActivityLog(data: {
    actorId: number | null;
    actorEmailSnapshot: string | null;
    action: string;
    entityType: string;
    entityId?: string | null;
    summary: string;
    ipAddress?: string | null;
  }) {
    await db.insert(activityLogs).values({
      actorId: data.actorId,
      actorEmailSnapshot: data.actorEmailSnapshot,
      action: data.action,
      entityType: data.entityType,
      entityId: data.entityId ?? null,
      summary: data.summary,
      ipAddress: data.ipAddress ?? null,
    });
  },
};
