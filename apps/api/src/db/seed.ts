import { count, eq } from "drizzle-orm";
import { closeDatabasePool, db } from "../config/database.js";
import { logger } from "../middleware/request-id.js";
import {
  adminUsers,
  businessSettings,
  categories,
  contentBlocks,
  productVariants,
  products,
  promotions,
  seoMetadata,
} from "./schema/index.js";

export interface SeedOptions {
  ownerName?: string;
  ownerEmail?: string;
  ownerPassword?: string;
  seedDemoData?: boolean;
}

const DEFAULT_OPERATING_HOURS = [
  { day: "Senin", isOpen: true, openTime: "08:00", closeTime: "22:00" },
  { day: "Selasa", isOpen: true, openTime: "08:00", closeTime: "22:00" },
  { day: "Rabu", isOpen: true, openTime: "08:00", closeTime: "22:00" },
  { day: "Kamis", isOpen: true, openTime: "08:00", closeTime: "22:00" },
  { day: "Jumat", isOpen: true, openTime: "08:00", closeTime: "22:00" },
  { day: "Sabtu", isOpen: true, openTime: "08:00", closeTime: "23:00" },
  { day: "Minggu", isOpen: true, openTime: "08:00", closeTime: "23:00" },
];

const ESSENTIAL_SEO_PAGES = [
  {
    pageKey: "home",
    metaTitle: "ChiKopi — Coffee Café & Pastry Hangat Setiap Hari",
    metaDescription:
      "Jelajahi menu kopi pilihan, minuman segar, dan pastry hangat di ChiKopi. Cek jam buka, lokasi, promo aktif, dan pre-order untuk diambil.",
    noIndex: false,
  },
  {
    pageKey: "menu",
    metaTitle: "Daftar Menu & Harga — ChiKopi",
    metaDescription:
      "Lihat daftar lengkap kopi, non-kopi, dan pastry ChiKopi beserta varian dan ketersediaan hari ini.",
    noIndex: false,
  },
  {
    pageKey: "promo",
    metaTitle: "Promo & Menu Unggulan — ChiKopi",
    metaDescription: "Temukan penawaran spesial dan menu signature pilihan barista di ChiKopi.",
    noIndex: false,
  },
  {
    pageKey: "about",
    metaTitle: "Tentang Kami — ChiKopi",
    metaDescription: "Kenali cerita brand, filosofi seduh, dan nilai ChiKopi.",
    noIndex: false,
  },
  {
    pageKey: "gallery",
    metaTitle: "Galeri Suasana & Produk — ChiKopi",
    metaDescription: "Lihat suasana ruang singgah dan sajian kopi serta pastry di ChiKopi.",
    noIndex: false,
  },
  {
    pageKey: "contact",
    metaTitle: "Lokasi, Jam Buka & Kontak — ChiKopi",
    metaDescription:
      "Alamat lengkap, jam operasional, rute Google Maps, dan kontak WhatsApp resmi ChiKopi.",
    noIndex: false,
  },
  {
    pageKey: "privacy",
    metaTitle: "Kebijakan Privasi — ChiKopi",
    metaDescription: "Informasi pengelolaan dan retensi data pre-order pelanggan di ChiKopi.",
    noIndex: false,
  },
] as const;

const ESSENTIAL_CONTENT_BLOCKS = [
  {
    blockKey: "homepage_hero",
    title: "Seduhan Hangat untuk Setiap Jeda Harimu",
    contentJson: {
      headline: "Seduhan Hangat untuk Setiap Jeda Harimu",
      subheadline:
        "Kopi pilihan, minuman segar, dan pastry yang dipanggang setiap pagi—siap dinikmati di tempat atau diambil tanpa antre.",
      ctaText: "Jelajahi Menu",
      heroImageUrl: null,
      heroImageAlt: "Secangkir kopi hangat di meja kayu ChiKopi",
    },
    isActive: true,
  },
  {
    blockKey: "announcement_banner",
    title: "Pengumuman Operasional",
    contentJson: {
      text: "",
      linkUrl: null,
    },
    isActive: false,
  },
  {
    blockKey: "about_story",
    title: "Tentang ChiKopi",
    contentJson: {
      headline: "Berawal dari Secangkir Kopi yang Jujur",
      body: "ChiKopi hadir sebagai ruang singgah yang hangat bagi penikmat kopi harian maupun pekerja kreatif. Kami memilih biji kopi berkualitas dan bahan pastry segar tanpa kompromi.",
      imageUrl: null,
      imageAlt: "Suasana bar seduh ChiKopi",
    },
    isActive: true,
  },
  {
    blockKey: "ordering_info",
    title: "Informasi Pre-Order & Pengambilan",
    contentJson: {
      body: "Pilih menu favoritmu melalui halaman Menu, kirim pre-order tanpa perlu login, lalu konfirmasi dan bayar di kasir saat pengambilan.",
    },
    isActive: true,
  },
] as const;

export async function runSeed(dbInstance = db, options: SeedOptions = {}) {
  const ownerName = options.ownerName ?? process.env.SEED_OWNER_NAME ?? "Owner ChiKopi";
  const ownerEmail = (options.ownerEmail ?? process.env.SEED_OWNER_EMAIL ?? "")
    .trim()
    .toLowerCase();
  const ownerPassword = options.ownerPassword ?? process.env.SEED_OWNER_PASSWORD ?? "";
  const seedDemoData = options.seedDemoData ?? process.env.SEED_DEMO_DATA?.toLowerCase() === "true";

  // 1. Essential: business_settings singleton (id=1)
  const existingSettings = await dbInstance
    .select({ id: businessSettings.id })
    .from(businessSettings)
    .where(eq(businessSettings.id, 1))
    .limit(1);

  if (existingSettings.length === 0) {
    await dbInstance.insert(businessSettings).values({
      id: 1,
      cafeName: "ChiKopi",
      tagline: "Warm Roasted Coffee & Daily Pastry",
      address: "Alamat belum dikonfigurasi (perbarui di Admin Settings)",
      whatsappNumber: "628000000000",
      operatingHoursJson: DEFAULT_OPERATING_HOURS,
      preorderEnabled: true,
    });
  }

  // 2. Essential: seo_metadata
  for (const page of ESSENTIAL_SEO_PAGES) {
    const existing = await dbInstance
      .select({ id: seoMetadata.id })
      .from(seoMetadata)
      .where(eq(seoMetadata.pageKey, page.pageKey))
      .limit(1);
    if (existing.length === 0) {
      await dbInstance.insert(seoMetadata).values(page);
    }
  }

  // 3. Essential: content_blocks
  for (const block of ESSENTIAL_CONTENT_BLOCKS) {
    const existing = await dbInstance
      .select({ id: contentBlocks.id })
      .from(contentBlocks)
      .where(eq(contentBlocks.blockKey, block.blockKey))
      .limit(1);
    if (existing.length === 0) {
      await dbInstance.insert(contentBlocks).values(block);
    }
  }

  // 4. Essential: initial owner account only when admin_users is empty
  const [{ totalUsers }] = await dbInstance.select({ totalUsers: count() }).from(adminUsers);
  if (totalUsers === 0) {
    if (!ownerEmail || !ownerPassword || ownerPassword.length < 10) {
      logger.warn(
        "Skipping initial owner seed: SEED_OWNER_EMAIL and SEED_OWNER_PASSWORD (>= 10 chars) must be set",
      );
    } else {
      const passwordHash = await Bun.password.hash(ownerPassword, { algorithm: "argon2id" });
      await dbInstance.insert(adminUsers).values({
        name: ownerName,
        email: ownerEmail,
        passwordHash,
        role: "owner",
        isActive: true,
      });
      logger.info({ email: ownerEmail }, "Initial owner account seeded");
    }
  }

  // 5. Optional Demo Data (explicitly separated from production bootstrap)
  if (!seedDemoData) {
    return;
  }

  const demoCategories = [
    {
      name: "Kopi Susu",
      slug: "kopi-susu",
      description: "Racikan espresso & susu segar",
      sortOrder: 1,
    },
    {
      name: "Manual Brew",
      slug: "manual-brew",
      description: "Seduhan filter single origin",
      sortOrder: 2,
    },
    {
      name: "Non-Kopi",
      slug: "non-kopi",
      description: "Teh, cokelat, dan minuman segar",
      sortOrder: 3,
    },
    {
      name: "Pastry & Snack",
      slug: "pastry-snack",
      description: "Teman minum kopi harian",
      sortOrder: 4,
    },
  ];

  const categoryIdBySlug = new Map<string, number>();
  for (const cat of demoCategories) {
    const existing = await dbInstance
      .select({ id: categories.id })
      .from(categories)
      .where(eq(categories.slug, cat.slug))
      .limit(1);
    if (existing.length > 0) {
      categoryIdBySlug.set(cat.slug, existing[0].id);
    } else {
      const [inserted] = await dbInstance.insert(categories).values({ ...cat, isActive: true });
      categoryIdBySlug.set(cat.slug, inserted.insertId);
    }
  }

  const demoProducts = [
    {
      categorySlug: "kopi-susu",
      name: "[Sample] Es Kopi Susu Gula Aren",
      slug: "sample-es-kopi-susu-gula-aren",
      shortDescription: "Espresso ganda dengan susu segar dan gula aren lokal—creamy, seimbang.",
      basePriceIdr: 25000,
      isFeatured: true,
      variants: [
        { name: "Regular", priceIdr: 25000, isDefault: true },
        { name: "Large", priceIdr: 30000, isDefault: false },
      ],
    },
    {
      categorySlug: "manual-brew",
      name: "[Sample] V60 Single Origin",
      slug: "sample-v60-single-origin",
      shortDescription: "Seduhan filter bersih dengan karakter buah dan floral ringan.",
      basePriceIdr: 28000,
      isFeatured: true,
      variants: [
        { name: "Hot", priceIdr: 28000, isDefault: true },
        { name: "Iced", priceIdr: 30000, isDefault: false },
      ],
    },
    {
      categorySlug: "non-kopi",
      name: "[Sample] Uji Matcha Latte",
      slug: "sample-uji-matcha-latte",
      shortDescription: "Matcha Jepang dengan susu segar tanpa pemanis berlebih.",
      basePriceIdr: 29000,
      isFeatured: false,
      variants: [
        { name: "Hot", priceIdr: 29000, isDefault: false },
        { name: "Iced", priceIdr: 31000, isDefault: true },
      ],
    },
    {
      categorySlug: "pastry-snack",
      name: "[Sample] Butter Croissant",
      slug: "sample-butter-croissant",
      shortDescription: "Pastry renyah berlapis mentega, dipanggang hangat setiap pagi.",
      basePriceIdr: 24000,
      isFeatured: true,
      variants: [],
    },
  ];

  for (const prod of demoProducts) {
    const existing = await dbInstance
      .select({ id: products.id })
      .from(products)
      .where(eq(products.slug, prod.slug))
      .limit(1);
    if (existing.length > 0) continue;

    const categoryId = categoryIdBySlug.get(prod.categorySlug);
    if (!categoryId) continue;

    const [inserted] = await dbInstance.insert(products).values({
      categoryId,
      name: prod.name,
      slug: prod.slug,
      shortDescription: prod.shortDescription,
      basePriceIdr: prod.basePriceIdr,
      isFeatured: prod.isFeatured,
      isAvailable: true,
      isActive: true,
    });

    for (const [idx, variant] of prod.variants.entries()) {
      await dbInstance.insert(productVariants).values({
        productId: inserted.insertId,
        name: variant.name,
        priceIdr: variant.priceIdr,
        isDefault: variant.isDefault,
        isAvailable: true,
        sortOrder: idx,
      });
    }
  }

  const existingPromo = await dbInstance
    .select({ id: promotions.id })
    .from(promotions)
    .where(eq(promotions.slug, "sample-bundling-pagi"))
    .limit(1);

  if (existingPromo.length === 0) {
    const now = new Date();
    const nextMonth = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    await dbInstance.insert(promotions).values({
      title: "[Sample] Bundling Kopi & Croissant Pagi",
      slug: "sample-bundling-pagi",
      summary: "Hemat untuk pembelian kopi susu & butter croissant pukul 08:00–11:00 WIB.",
      promoCode: "SAMPLEPAGI",
      offerType: "bundle_info",
      startsAt: now,
      endsAt: nextMonth,
      isFeatured: true,
      isActive: true,
    });
  }
}

if (import.meta.main) {
  runSeed()
    .then(async () => {
      logger.info("Database seeding completed");
      await closeDatabasePool();
      process.exit(0);
    })
    .catch(async (err) => {
      logger.error({ err }, "Database seeding failed");
      await closeDatabasePool();
      process.exit(1);
    });
}
