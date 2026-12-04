import { z } from "zod";
import { ADMIN_ROLE } from "../constants.js";

export const adminUserCreateSchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter").max(100),
  email: z.string().trim().toLowerCase().email("Format email tidak valid").max(160),
  password: z
    .string()
    .min(10, "Kata sandi minimal 10 karakter")
    .max(128, "Kata sandi maksimal 128 karakter"),
  role: z.enum(ADMIN_ROLE).default("staff"),
});

export type AdminUserCreateInput = z.infer<typeof adminUserCreateSchema>;

export const adminUserUpdateSchema = z.object({
  name: z.string().trim().min(2, "Nama minimal 2 karakter").max(100).optional(),
  role: z.enum(ADMIN_ROLE).optional(),
  isActive: z.boolean().optional(),
  newPassword: z
    .string()
    .min(10, "Kata sandi minimal 10 karakter")
    .max(128, "Kata sandi maksimal 128 karakter")
    .optional(),
});

export type AdminUserUpdateInput = z.infer<typeof adminUserUpdateSchema>;
