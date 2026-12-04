# 01 — Product Discovery & Requirements (Phase 01)

## 1. Problem Statement & Value Proposition

### 1.1 Masalah yang Diselesaikan
1. **Fragmentasi Informasi Pelanggan:** `[ASSUMPTION-01]` Pelanggan café lokal sering mengandalkan tautan media sosial yang tidak terstruktur (highlight Instagram atau PDF statis) sehingga sulit mencari harga terbaru, ketersediaan menu saat itu, varian minuman, promo aktif, dan jam buka secara cepat di ponsel.
2. **Pengalaman Mobile yang Berat:** Banyak website UMKM lambat dimuat di jaringan seluler, tidak ramah operasi satu tangan, dan kurang terindeks oleh mesin pencari lokal (Google Search / Maps).
3. **Ketergantungan Developer untuk Update Konten:** Tanpa panel admin sederhana, perubahan harga, menandai menu habis (*sold out*), mengganti banner promo, atau memperbarui jam buka saat hari libur membutuhkan pengubahan kode.
4. **Pesanan Awal Tidak Tercatat Rapi:** Pesan masuk lewat chat acak sering terlewat atau tidak memiliki rincian item/varian yang terstruktur.

### 1.2 Value Proposition ChiKopi
- **Untuk Pelanggan:** Menemukan menu, promo, jam buka, dan lokasi ChiKopi dalam hitungan detik dengan tampilan editorial yang hangat, cepat, ringan, dan nyaman dioperasikan satu tangan, serta opsi mengirim *pre-order / pickup inquiry* terstruktur tanpa wajib registrasi akun.
- **Untuk Pengelola Café:** Mengelola menu, ketersediaan stok harian, promo, konten brand, galeri, pengaturan bisnis, SEO, dan pesanan masuk dari satu Admin Dashboard yang ringkas tanpa menyentuh kode maupun mempelajari sistem ERP/POS yang rumit.

### 1.3 Batasan Scope (In-Scope vs Out-of-Scope MVP)
- **In-Scope MVP:**
  - Public Website responsif mobile-first (Beranda, Menu & Kategori, Detail Produk, Promo/Unggulan, Tentang Kami, Galeri, Kontak/Lokasi/Jam Buka, Info & Form Pre-Order/Inquiry).
  - Admin Dashboard internal (Overview, Manajemen Menu & Kategori, Manajemen Pre-Order/Inquiry, Manajemen Promo, Manajemen Konten & Galeri, Pengaturan Bisnis, Manajemen SEO, Manajemen User/Role & Audit Log).
  - Backend API terpusat dengan MySQL & Drizzle ORM, autentikasi aman, unggah gambar tervalidasi, dan containerisasi Docker.
- **Explicit Out-of-Scope MVP (Anti-Over-Engineering):**
  - `[FACT]` Payroll karyawan, akuntansi/pembukuan, manajemen stok bahan baku/resep (BOM), integrasi mesin kasir (full POS) / cetak struk termal, integrasi payment gateway otomatis, aplikasi mobile native (iOS/Android), pelacakan kurir (*live delivery tracking*), dan program poin/loyalitas multi-tier.

---

## 2. Target Pengguna & Persona

### 2.1 Persona Pelanggan (Public Website)

| Persona | Profil & Konteks | Tujuan Utama | Kebutuhan Desain |
|---|---|---|---|
| **P1 — Raka, Pekerja Hybrid / Komuter** | 24–35 tahun, mengakses via ponsel saat perjalanan pagi/istirahat siang dengan satu tangan. | Cek apakah café sedang buka, cari kopi favorit & harganya, pesan cepat untuk diambil (*pickup*). | Navigasi thumb-zone, indikator status "Buka/Tutup", filter kategori cepat, checkout pre-order < 1 menit tanpa login. |
| **P2 — Nadia, Penjelajah Café & Mahasiswa** | 19–27 tahun, mencari tempat kerja/nongkrong baru dari Google Search atau Instagram. | Lihat suasana café (galeri), kisaran harga, menu *signature* & *pastry*, serta alamat/rute Google Maps. | Foto autentik tajam, halaman Tentang & Galeri informatif, tombol "Buka di Maps" jelas, loading cepat. |
| **P3 — Dimas, Pemesan Rombongan Kantor** | 28–40 tahun, memesan beberapa minuman & snack sekaligus untuk rapat tim. | Melihat deskripsi produk lengkap, catatan alergen/varian, lalu mengirim daftar pesanan terstruktur atau menghubungi staf. | Keranjang pre-order dengan catatan per item, ringkasan subtotal transparan, opsi konfirmasi WhatsApp. |

### 2.2 Persona Internal (Admin Dashboard)

| Persona | Peran Sistem | Tugas Harian / Berkala | Kebutuhan Desain |
|---|---|---|---|
| **A1 — Pemilik / Manajer Café** | `owner` | Mengatur info bisnis, jam buka, promo kampanye, konten halaman, SEO, memantau ringkasan pesanan, dan mengelola akun staf. | Ringkasan metrik jelas, kontrol penuh, log aktivitas transparan, antarmuka bebas istilah teknis rumit. |
| **A2 — Staf Kasir / Barista Senior** | `staff` | Menandai produk habis/tersedia saat shift berjalan, memproses status pesanan pre-order masuk (`confirmed` → `ready` → `completed`). | Aksi cepat (toggle stok 1 klik, filter pesanan `pending`) yang tetap nyaman diakses dari tablet/ponsel kasir. |
| **A3 — Admin Konten / Sosmed** *(opsional di tim kecil)* | `editor` | Memperbarui foto galeri, deskripsi menu, banner promo, dan metadata SEO. | Form unggah gambar dengan preview langsung, batas akses aman (tidak bisa menghapus akun/ubah setting kritikal). |

---

## 3. Core User Journeys

1. **Journey Pelanggan 1 — Eksplorasi Menu & Pengambilan Keputusan:**
   Masuk dari Google/IG ke Beranda atau `/menu` → lihat status buka/tutup → filter kategori (*Kopi*, *Non-Kopi*, *Pastry & Snack*) atau cari nama menu → buka detail produk → cek varian & harga → putuskan berkunjung atau pre-order.
2. **Journey Pelanggan 2 — Pre-Order / Pickup Inquiry (`[ASSUMPTION-02]`):**
   Tambah 1+ item & pilih varian/catatan ke keranjang pre-order → buka drawer/halaman `/pesan` → isi nama, nomor WhatsApp, perkiraan waktu ambil, catatan → kirim → sistem simpan & tampilkan kode pesanan unik + tombol opsional "Konfirmasi via WhatsApp" dengan pesan terformat otomatis.
3. **Journey Admin 1 — Pembaruan Ketersediaan Menu Kilat:**
   Login ke `/admin` → buka Daftar Menu → matikan toggle "Tersedia" pada item yang habis → perubahan langsung tercermin di Public Website pada request berikutnya.
4. **Journey Admin 2 — Memproses Pre-Order Masuk:**
   Buka `/admin/orders` → lihat pesanan `pending` baru → verifikasi rincian item → ubah status ke `confirmed` / `preparing` / `ready` / `completed` (atau `cancelled` dengan alasan) → perubahan tercatat di `activity_logs`.

---

## 4. Functional Requirements & Prioritas (MVP vs Phase 2 vs Future)

Skema prioritas mengikuti MoSCoW dan pembagian rilis: **MVP** (*Must Have* & *Should Have* inti), **Phase 2** (*Should/Could* bernilai tambah setelah operasional stabil), **Future** (ekspansi jangka panjang).

### 4.1 Public Website Requirements

| ID | Kebutuhan Fungsional | Prioritas | Fase |
|---|---|---|---|
| `FR-PUB-01` | Halaman Beranda editorial: hero ringkas dengan CTA utama ke Menu, highlight produk unggulan, promo aktif, cuplikan cerita brand, status jam buka hari ini, & akses cepat lokasi. | Must | **MVP** |
| `FR-PUB-02` | Halaman Katalog Menu: daftar kategori, filter kategori (*sticky* di mobile), pencarian kata kunci, penanda status habis (*Sold Out*), dan indikator *Signature/Best Seller*. | Must | **MVP** |
| `FR-PUB-03` | Halaman Detail Produk: foto berkualitas, deskripsi rasa/komposisi, daftar varian & harga IDR (`[ASSUMPTION-03]`), status ketersediaan, catatan alergen/info tambahan, dan aksi tambah ke pre-order. | Must | **MVP** |
| `FR-PUB-04` | Halaman Promo & Unggulan: daftar promo aktif beserta syarat/masa berlaku dan produk terkait. | Must | **MVP** |
| `FR-PUB-05` | Halaman Tentang ChiKopi: cerita brand, filosofi kopi/bahan baku, dan nilai café. | Must | **MVP** |
| `FR-PUB-06` | Halaman Galeri: kurasi foto suasana café, penyajian, dan produk dengan *caption* & *alt text*. | Should | **MVP** |
| `FR-PUB-07` | Halaman Kontak, Lokasi & Info Pemesanan: alamat, tautan Google Maps/embed ringan, jam operasional 7 hari, kontak WhatsApp/telepon, tautan media sosial, dan cara pemesanan. | Must | **MVP** |
| `FR-PUB-08` | Alur Pre-Order / Pickup Inquiry tanpa login: keranjang lokal (persisten di `localStorage`), form kontak minimal, pembuatan nomor referensi pesanan di backend, & tautan lanjut ke WhatsApp. | Should | **MVP** |
| `FR-PUB-09` | Halaman Status Pesanan Pelanggan (`/pesan/[orderCode]`): melihat ringkasan & status pesanan terakhir berdasarkan kode pesanan + 4 digit terakhir nomor HP. | Could | **Phase 2** |
| `FR-PUB-10` | Akun Pelanggan, Riwayat Pesanan, & Poin Loyalitas (`[ASSUMPTION-06]`). | Won't (MVP) | **Future** |
| `FR-PUB-11` | Dukungan Multi-Bahasa (`id-ID` / `en-US`) (`[OPEN QUESTION-06]`). | Could | **Phase 2** |

### 4.2 Admin Dashboard Requirements

| ID | Kebutuhan Fungsional | Prioritas | Fase |
|---|---|---|---|
| `FR-ADM-01` | Autentikasi Admin aman: login email/password, logout, proteksi route server-side, dan manajemen sesi aktif. | Must | **MVP** |
| `FR-ADM-02` | Dashboard Overview: ringkasan jumlah menu aktif/habis, jumlah pre-order hari ini/pending, promo aktif, aktivitas terbaru, dan pintasan aksi cepat. | Must | **MVP** |
| `FR-ADM-03` | Manajemen Kategori & Menu (CRUD): tambah/ubah/arsip kategori & produk, atur urutan tampil, unggah foto produk, kelola varian harga, toggle `is_available` & `is_featured`. | Must | **MVP** |
| `FR-ADM-04` | Manajemen Order (Pre-Order / Inquiry): daftar pesanan dengan filter status/tanggal/pencarian, halaman detail item & catatan pelanggan, transisi status beraturan, catatan internal staf. | Must | **MVP** |
| `FR-ADM-05` | Manajemen Promo: CRUD promo (judul, ringkasan, kode/label penawaran, periode mulai–berakhir, status aktif, penempatan unggulan, gambar opsional). | Must | **MVP** |
| `FR-ADM-06` | Manajemen Konten Website: pengelolaan blok konten terstruktur (*Homepage Hero*, *About Story*, *Announcement Banner*, *Ordering Info*) dan manajemen foto Galeri. | Must | **MVP** |
| `FR-ADM-07` | Pengaturan Bisnis (*Business Settings*): nama brand, tagline, alamat, link Google Maps, WhatsApp, email, akun sosmed, jam operasional per hari, dan saklar fitur pre-order. | Must | **MVP** |
| `FR-ADM-08` | Manajemen SEO: edit `meta_title`, `meta_description`, `og_image`, `canonical_url`, dan status `noindex` per halaman statis utama serta per produk. | Should | **MVP** |
| `FR-ADM-09` | Manajemen User, RBAC & Audit Log: kelola akun admin (`owner`, `editor`, `staff`), nonaktifkan akun, lihat log audit perubahan penting. | Must | **MVP** |
| `FR-ADM-10` | Ekspor laporan pesanan CSV & analitik tren produk populer mingguan/bulanan. | Could | **Phase 2** |
| `FR-ADM-11` | Notifikasi real-time pesanan masuk ke admin (Web Push / Webhook WhatsApp Bot / Email). | Could | **Phase 2** |
| `FR-ADM-12` | Integrasi Payment Gateway (QRIS Dinamis/VA) & Multi-Outlet Management (`[ASSUMPTION-04]`). | Won't (MVP) | **Future** |

---

## 5. Non-Functional Requirements (NFR)

| Kategori | Target Terukur | Strategi Pencapaian |
|---|---|---|
| **Performa (Public)** | LCP ≤ 2.5s, INP ≤ 200ms, CLS ≤ 0.1 pada koneksi 4G mobile simulasi; TTFB SSR ≤ 300ms (cache hit) / ≤ 600ms (cache miss). | Astro SSR minim client JS, gambar WebP responsif dengan dimensi eksplisit, HTTP caching, indeks DB tepat. |
| **Ketersediaan** | Target uptime ≥ 99.5% untuk VPS single-node (`[ASSUMPTION-05]`); recovery dari restart container < 30 detik. | Docker restart policy `unless-stopped`, healthcheck API & DB, graceful shutdown pada Elysia & Astro. |
| **Keamanan** | Nol kebocoran kredensial/secret di repo; Argon2id hashing; sesi `HttpOnly`; validasi input ketat di semua endpoint; proteksi rate-limit & CSRF; sanitasi upload gambar. | Detail penuh pada [10-security-and-auth.md](file:///home/chikochi/Projects/chikopi/docs/plans/10-security-and-auth.md). |
| **Aksesibilitas** | Kepatuhan minimum **WCAG 2.1 Level AA** untuk seluruh halaman publik & komponen inti admin; kontras teks ≥ 4.5:1 (normal) / ≥ 3:1 (teks besar/UI). | Semantic HTML, focus-visible ring jelas, target sentuh mobile ≥ 44×44px, `prefers-reduced-motion`. |
| **Maintainability** | Pemisahan layer API ketat, type-checking 0 error (`tsc` + `astro check`), linting bersih (Biome), cakupan test unit/integrasi pada logic kritikal & API contract. | Monorepo dengan `@chikopi/shared`, konvensi PR & code review independen. |
| **SEO & Indexability** | 100% halaman publik memiliki HTML server-rendered utuh, `<title>` & `<meta description>` unik, `sitemap.xml` dinamis, `robots.txt`, dan JSON-LD valid. | Detail penuh pada [11-seo-performance-accessibility.md](file:///home/chikochi/Projects/chikopi/docs/plans/11-seo-performance-accessibility.md). |

---

## 6. Ketergantungan terhadap Asumsi & Pertanyaan Terbuka

- Seluruh kebutuhan pre-order (`FR-PUB-08`, `FR-ADM-04`) dibangun di atas `[ASSUMPTION-02]`. Jika pemilik bisnis menjawab `[OPEN QUESTION-03]` bahwa MVP hanya ingin *menu showcase + direct WhatsApp*, tombol "Tambah ke Pre-Order" dapat dimatikan secara terpusat melalui flag `preorder_enabled` di `business_settings` tanpa membongkar arsitektur.
- Jika `[OPEN QUESTION-06]` mengonfirmasi kebutuhan bilingual sejak hari pertama, isu khusus perlu ditambahkan sebelum implementasi skema database di `M4`.
- Daftar lengkap asumsi dan pertanyaan terbuka terpusat di [00-project-overview.md](file:///home/chikochi/Projects/chikopi/docs/plans/00-project-overview.md).
