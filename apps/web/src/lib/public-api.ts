import { apiFetch } from "./api-client.js";

export interface OperatingHour {
  day: string;
  isOpen: boolean;
  openTime: string;
  closeTime: string;
}

export interface BusinessSettingsDto {
  cafeName: string;
  tagline: string | null;
  address: string;
  addressNotes: string | null;
  googleMapsUrl: string | null;
  whatsappNumber: string;
  phoneNumber: string | null;
  email: string | null;
  instagramUrl: string | null;
  tiktokUrl: string | null;
  operatingHoursJson: OperatingHour[];
  holidayNotice: string | null;
  preorderEnabled: boolean;
  pickupPolicyText: string | null;
}

export interface SeoEntryDto {
  pageKey: string;
  metaTitle: string;
  metaDescription: string;
  ogImageUrl: string | null;
  canonicalUrl: string | null;
  noIndex: boolean;
}

export interface ContentBlockDto {
  blockKey: string;
  title: string;
  contentJson: Record<string, unknown>;
  isActive: boolean;
}

export interface BootstrapData {
  settings: BusinessSettingsDto | null;
  openStatus: {
    isOpenNow: boolean;
    statusLabel: string;
    todayHours: OperatingHour | null;
  };
  announcementBanner: ContentBlockDto | null;
  seo: Record<string, SeoEntryDto>;
}

export interface PublicProductSummary {
  id: number;
  categoryId: number;
  categoryName: string;
  categorySlug: string;
  name: string;
  slug: string;
  shortDescription: string;
  basePriceIdr: number;
  isAvailable: boolean;
  isFeatured: boolean;
  primaryImage: {
    imageUrl: string;
    altText: string;
    isPrimary: boolean;
  } | null;
}

export interface PublicPromotionDto {
  id: number;
  title: string;
  slug: string;
  summary: string;
  description: string | null;
  promoCode: string | null;
  offerType: string;
  imageUrl: string | null;
  altText: string | null;
  startsAt: string;
  endsAt: string;
}

export interface PublicGalleryItemDto {
  id: number;
  title: string;
  category: string;
  imageUrl: string;
  altText: string;
  caption: string | null;
}

export interface HomeData {
  hero: ContentBlockDto | null;
  about: ContentBlockDto | null;
  featuredProducts: PublicProductSummary[];
  featuredPromotions: PublicPromotionDto[];
  galleryPreview: PublicGalleryItemDto[];
}

export async function fetchBootstrapSafe(): Promise<BootstrapData> {
  try {
    return await apiFetch<BootstrapData>("/api/v1/public/bootstrap");
  } catch {
    return {
      settings: null,
      openStatus: { isOpenNow: false, statusLabel: "Cek Jam Buka", todayHours: null },
      announcementBanner: null,
      seo: {},
    };
  }
}

export async function fetchHomeSafe(): Promise<HomeData> {
  try {
    return await apiFetch<HomeData>("/api/v1/public/home");
  } catch {
    return {
      hero: null,
      about: null,
      featuredProducts: [],
      featuredPromotions: [],
      galleryPreview: [],
    };
  }
}
