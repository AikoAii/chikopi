import type { AdminRole } from "@chikopi/shared";
import { UnauthorizedError } from "../../shared/errors.js";
import { authRepository } from "./auth.repository.js";

export const SESSION_TTL_MS = 24 * 60 * 60 * 1000;

export function hashSessionToken(rawToken: string): string {
  return new Bun.CryptoHasher("sha256").update(rawToken).digest("hex");
}

export function generateOpaqueToken(): string {
  const bytes = new Uint8Array(32);
  crypto.getRandomValues(bytes);
  return Buffer.from(bytes).toString("hex");
}

export interface AuthenticatedAdmin {
  id: number;
  name: string;
  email: string;
  role: AdminRole;
  lastLoginAt: Date | null;
  tokenHash: string;
}

export const authService = {
  async login(email: string, password: string, ipAddress: string, userAgent: string | null) {
    const user = await authRepository.findUserByEmail(email);
    if (!user || !user.isActive) {
      await authRepository.insertActivityLog({
        actorId: user?.id ?? null,
        actorEmailSnapshot: email,
        action: "auth.login_failed",
        entityType: "auth",
        summary: `Login gagal untuk ${email}`,
        ipAddress,
      });
      throw new UnauthorizedError("Email atau kata sandi salah");
    }

    const valid = await Bun.password.verify(password, user.passwordHash);
    if (!valid) {
      await authRepository.insertActivityLog({
        actorId: user.id,
        actorEmailSnapshot: user.email,
        action: "auth.login_failed",
        entityType: "auth",
        summary: `Login gagal (kata sandi salah) untuk ${user.email}`,
        ipAddress,
      });
      throw new UnauthorizedError("Email atau kata sandi salah");
    }

    const rawToken = generateOpaqueToken();
    const tokenHash = hashSessionToken(rawToken);
    const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

    await authRepository.createSession({
      id: crypto.randomUUID(),
      userId: user.id,
      tokenHash,
      ipAddress,
      userAgent: userAgent ? userAgent.slice(0, 255) : null,
      expiresAt,
    });
    await authRepository.updateUserLastLogin(user.id);
    await authRepository.insertActivityLog({
      actorId: user.id,
      actorEmailSnapshot: user.email,
      action: "auth.login",
      entityType: "auth",
      entityId: String(user.id),
      summary: `${user.email} berhasil login`,
      ipAddress,
    });

    return {
      rawToken,
      expiresAt,
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        role: user.role as AdminRole,
      },
    };
  },

  async resolveSession(rawToken: string): Promise<AuthenticatedAdmin | null> {
    if (!rawToken) return null;
    const tokenHash = hashSessionToken(rawToken);
    const session = await authRepository.findSessionWithUser(tokenHash);
    if (!session || !session.isActive) {
      return null;
    }
    return {
      id: session.userId,
      name: session.name,
      email: session.email,
      role: session.role as AdminRole,
      lastLoginAt: session.lastLoginAt,
      tokenHash,
    };
  },

  async logout(admin: AuthenticatedAdmin, ipAddress: string) {
    await authRepository.deleteSessionByTokenHash(admin.tokenHash);
    await authRepository.insertActivityLog({
      actorId: admin.id,
      actorEmailSnapshot: admin.email,
      action: "auth.logout",
      entityType: "auth",
      entityId: String(admin.id),
      summary: `${admin.email} logout`,
      ipAddress,
    });
  },

  async changePassword(
    admin: AuthenticatedAdmin,
    currentPassword: string,
    newPassword: string,
    ipAddress: string,
  ) {
    const user = await authRepository.findUserById(admin.id);
    if (!user) {
      throw new UnauthorizedError("Sesi tidak valid");
    }

    const valid = await Bun.password.verify(currentPassword, user.passwordHash);
    if (!valid) {
      throw new UnauthorizedError("Kata sandi saat ini salah");
    }

    const newHash = await Bun.password.hash(newPassword, { algorithm: "argon2id" });
    await authRepository.updateUserPassword(admin.id, newHash);
    await authRepository.deleteOtherUserSessions(admin.id, admin.tokenHash);
    await authRepository.insertActivityLog({
      actorId: admin.id,
      actorEmailSnapshot: admin.email,
      action: "auth.password_change",
      entityType: "auth",
      entityId: String(admin.id),
      summary: `${admin.email} mengubah kata sandi`,
      ipAddress,
    });
  },
};
