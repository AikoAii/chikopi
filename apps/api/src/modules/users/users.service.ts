import type { AdminUserCreateInput, AdminUserUpdateInput } from "@chikopi/shared";
import { ConflictError, NotFoundError } from "../../shared/errors.js";
import { authRepository } from "../auth/auth.repository.js";
import type { AuthenticatedAdmin } from "../auth/auth.service.js";
import { usersRepository } from "./users.repository.js";

export const usersService = {
  async listUsers() {
    return usersRepository.findAllUsers();
  },

  async createUser(input: AdminUserCreateInput, actor: AuthenticatedAdmin, ip: string) {
    const existing = await usersRepository.findUserByEmail(input.email);
    if (existing) {
      throw new ConflictError("Email sudah terdaftar");
    }

    const passwordHash = await Bun.password.hash(input.password, { algorithm: "argon2id" });
    const created = await usersRepository.createUser({
      name: input.name,
      email: input.email,
      passwordHash,
      role: input.role,
    });

    await authRepository.insertActivityLog({
      actorId: actor.id,
      actorEmailSnapshot: actor.email,
      action: "user.create",
      entityType: "user",
      entityId: String(created?.id ?? ""),
      summary: `Membuat akun admin ${input.email} (${input.role})`,
      ipAddress: ip,
    });

    return created;
  },

  async updateUser(id: number, input: AdminUserUpdateInput, actor: AuthenticatedAdmin, ip: string) {
    const target = await usersRepository.findUserById(id);
    if (!target) {
      throw new NotFoundError("Pengguna tidak ditemukan");
    }

    const isDemotingOwner =
      target.role === "owner" && input.role !== undefined && input.role !== "owner";
    const isDisablingOwner = target.role === "owner" && input.isActive === false;

    if ((isDemotingOwner || isDisablingOwner) && target.isActive) {
      const activeOwners = await usersRepository.countActiveOwners();
      if (activeOwners <= 1) {
        throw new ConflictError(
          "Tidak dapat menonaktifkan atau menurunkan satu-satunya owner aktif",
        );
      }
    }

    const passwordHash = input.newPassword
      ? await Bun.password.hash(input.newPassword, { algorithm: "argon2id" })
      : undefined;

    const revokeSessions =
      input.isActive === false ||
      (input.role !== undefined && input.role !== target.role) ||
      passwordHash !== undefined;

    const updated = await usersRepository.updateUserAndRevokeSessions(
      id,
      {
        ...(input.name !== undefined ? { name: input.name } : {}),
        ...(input.role !== undefined ? { role: input.role } : {}),
        ...(input.isActive !== undefined ? { isActive: input.isActive } : {}),
        ...(passwordHash !== undefined ? { passwordHash } : {}),
      },
      revokeSessions,
    );

    await authRepository.insertActivityLog({
      actorId: actor.id,
      actorEmailSnapshot: actor.email,
      action: "user.update",
      entityType: "user",
      entityId: String(id),
      summary: `Memperbarui akun admin ${target.email}`,
      ipAddress: ip,
    });

    return updated;
  },

  async listAuditLogs(filters: {
    entityType?: string;
    action?: string;
    actorId?: number;
    fromDate?: string;
    toDate?: string;
    page: number;
    limit: number;
  }) {
    return usersRepository.findAuditLogs({
      entityType: filters.entityType,
      action: filters.action,
      actorId: filters.actorId,
      fromDate: filters.fromDate ? new Date(filters.fromDate) : undefined,
      toDate: filters.toDate ? new Date(filters.toDate) : undefined,
      page: filters.page,
      limit: filters.limit,
    });
  },
};
