import { z } from "zod";

export const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email("Format email tidak valid"),
  password: z.string().min(1, "Kata sandi wajib diisi").max(128),
});

export type LoginInput = z.infer<typeof loginSchema>;

export const changePasswordSchema = z.object({
  currentPassword: z.string().min(1, "Kata sandi saat ini wajib diisi").max(128),
  newPassword: z
    .string()
    .min(10, "Kata sandi baru minimal 10 karakter")
    .max(128, "Kata sandi baru maksimal 128 karakter"),
});

export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;
