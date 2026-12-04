import { z } from "zod";

const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;

export const categoryInputSchema = z.object({
  name: z.string().trim().min(2, "Nama kategori minimal 2 karakter").max(80),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(slugRegex, "Slug hanya boleh huruf kecil, angka, dan tanda hubung")
    .max(100),
  description: z.string().trim().max(255).optional().nullable(),
  sortOrder: z.coerce.number().int().default(0),
  isActive: z.boolean().default(true),
});

export type CategoryInput = z.infer<typeof categoryInputSchema>;

export const productVariantInputSchema = z.object({
  name: z.string().trim().min(1, "Nama varian wajib diisi").max(60),
  priceIdr: z.coerce.number().int().min(0, "Harga varian tidak boleh negatif"),
  isDefault: z.boolean().default(false),
  isAvailable: z.boolean().default(true),
  sortOrder: z.coerce.number().int().default(0),
});

export const productImageInputSchema = z.object({
  imageUrl: z.string().trim().min(1, "URL gambar wajib diisi").max(255),
  altText: z.string().trim().min(2, "Alt text gambar wajib diisi").max(200),
  isPrimary: z.boolean().default(false),
  sortOrder: z.coerce.number().int().default(0),
});

export const productInputSchema = z.object({
  categoryId: z.coerce.number().int().positive("Kategori wajib dipilih"),
  name: z.string().trim().min(2, "Nama produk minimal 2 karakter").max(120),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(slugRegex, "Slug hanya boleh huruf kecil, angka, dan tanda hubung")
    .max(140),
  shortDescription: z.string().trim().min(2, "Deskripsi singkat wajib diisi").max(240),
  description: z.string().trim().max(5000).optional().nullable(),
  allergenInfo: z.string().trim().max(255).optional().nullable(),
  basePriceIdr: z.coerce.number().int().min(0, "Harga dasar tidak boleh negatif"),
  isAvailable: z.boolean().default(true),
  isFeatured: z.boolean().default(false),
  isActive: z.boolean().default(true),
  sortOrder: z.coerce.number().int().default(0),
  metaTitle: z.string().trim().max(160).optional().nullable(),
  metaDescription: z.string().trim().max(320).optional().nullable(),
  variants: z.array(productVariantInputSchema).max(20).default([]),
  images: z.array(productImageInputSchema).max(10).default([]),
});

export type ProductInput = z.infer<typeof productInputSchema>;

export const toggleAvailabilitySchema = z.object({
  isAvailable: z.boolean(),
});

export const toggleFeaturedSchema = z.object({
  isFeatured: z.boolean(),
});
