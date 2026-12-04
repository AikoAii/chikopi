import { z } from "zod";
import { GALLERY_CATEGORY, PROMO_OFFER_TYPE } from "../constants.js";

const slugRegex = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const httpUrlSchema = (maxLen = 255) =>
  z
    .string()
    .trim()
    .max(maxLen)
    .url("URL tidak valid")
    .refine((u) => u.startsWith("https://") || u.startsWith("http://"), {
      message: "URL harus menggunakan http:// atau https://",
    });

export const promotionInputSchema = z
  .object({
    title: z.string().trim().min(2, "Judul promo minimal 2 karakter").max(140),
    slug: z
      .string()
      .trim()
      .toLowerCase()
      .regex(slugRegex, "Slug hanya boleh huruf kecil, angka, dan tanda hubung")
      .max(160),
    summary: z.string().trim().min(2, "Ringkasan wajib diisi").max(260),
    description: z.string().trim().max(5000).optional().nullable(),
    promoCode: z.string().trim().max(40).optional().nullable(),
    offerType: z.enum(PROMO_OFFER_TYPE).default("announcement"),
    imageUrl: z.string().trim().max(255).optional().nullable(),
    altText: z.string().trim().max(200).optional().nullable(),
    startsAt: z.string().datetime({ message: "Format tanggal mulai tidak valid (ISO-8601)" }),
    endsAt: z.string().datetime({ message: "Format tanggal berakhir tidak valid (ISO-8601)" }),
    isFeatured: z.boolean().default(false),
    isActive: z.boolean().default(true),
    productIds: z.array(z.coerce.number().int().positive()).max(50).default([]),
  })
  .refine((d) => new Date(d.endsAt).getTime() > new Date(d.startsAt).getTime(), {
    message: "Tanggal berakhir harus setelah tanggal mulai",
    path: ["endsAt"],
  });

export type PromotionInput = z.infer<typeof promotionInputSchema>;

export const galleryItemInputSchema = z.object({
  title: z.string().trim().min(2, "Judul foto minimal 2 karakter").max(120),
  category: z.enum(GALLERY_CATEGORY).default("ambiance"),
  imageUrl: z.string().trim().min(1, "URL gambar wajib diisi").max(255),
  altText: z.string().trim().min(2, "Alt text wajib diisi").max(200),
  caption: z.string().trim().max(260).optional().nullable(),
  sortOrder: z.coerce.number().int().default(0),
  isActive: z.boolean().default(true),
});

export type GalleryItemInput = z.infer<typeof galleryItemInputSchema>;

export const contentBlockUpdateSchema = z.object({
  title: z.string().trim().min(1, "Judul blok wajib diisi").max(160),
  contentJson: z.record(z.unknown()),
  isActive: z.boolean().default(true),
});

export type ContentBlockUpdateInput = z.infer<typeof contentBlockUpdateSchema>;

export const operatingHourSchema = z.object({
  day: z.string().trim().min(2).max(20),
  isOpen: z.boolean(),
  openTime: z.string().regex(/^\d{2}:\d{2}$/, "Format jam HH:mm"),
  closeTime: z.string().regex(/^\d{2}:\d{2}$/, "Format jam HH:mm"),
});

export type OperatingHour = z.infer<typeof operatingHourSchema>;

export const businessSettingsUpdateSchema = z.object({
  cafeName: z.string().trim().min(2, "Nama café wajib diisi").max(100),
  tagline: z.string().trim().max(200).optional().nullable(),
  address: z.string().trim().min(5, "Alamat wajib diisi").max(400),
  addressNotes: z.string().trim().max(255).optional().nullable(),
  googleMapsUrl: httpUrlSchema(500).optional().nullable(),
  whatsappNumber: z.string().trim().min(9, "Nomor WhatsApp wajib diisi").max(24),
  phoneNumber: z.string().trim().max(24).optional().nullable(),
  email: z.string().trim().email("Format email tidak valid").max(120).optional().nullable(),
  instagramUrl: httpUrlSchema(255).optional().nullable(),
  tiktokUrl: httpUrlSchema(255).optional().nullable(),
  operatingHoursJson: z.array(operatingHourSchema).length(7, "Harus mencakup 7 hari"),
  holidayNotice: z.string().trim().max(255).optional().nullable(),
  preorderEnabled: z.boolean(),
  whatsappOrderTemplate: z.string().trim().max(1000).optional().nullable(),
  pickupPolicyText: z.string().trim().max(1000).optional().nullable(),
});

export type BusinessSettingsUpdateInput = z.infer<typeof businessSettingsUpdateSchema>;

export const seoMetadataUpdateSchema = z.object({
  metaTitle: z.string().trim().min(2, "Meta title wajib diisi").max(160),
  metaDescription: z.string().trim().min(2, "Meta description wajib diisi").max(320),
  ogImageUrl: z.string().trim().max(255).optional().nullable(),
  canonicalUrl: httpUrlSchema(255).optional().nullable(),
  noIndex: z.boolean().default(false),
});

export type SeoMetadataUpdateInput = z.infer<typeof seoMetadataUpdateSchema>;
