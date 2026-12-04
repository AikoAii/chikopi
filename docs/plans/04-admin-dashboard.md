# 04 — Admin Dashboard Planning (Phase 04)

## 1. Filosofi & Pengalaman Operasional

- **Desktop-First, Mobile-Capable:** Staf pengelola dan pemilik paling nyaman mengedit katalog, promo, dan konten pada layar desktop/tablet (`≥ 1024px`) dengan sidebar kiri persisten, tabel data rapi, dan form terstruktur. Namun aksi operasional cepat (seperti menandai produk *Habis* atau memproses pesanan masuk `pending` → `ready`) dirancang tetap fungsional pada layar ponsel (`360px+`) melalui kartu ringkas dan tombol besar.
- **Isolasi Total dari Sisi Publik (`[DECISION-02]`):** Seluruh rute `/admin/*` melewati server-side auth guard, tidak memakai font/layout dekoratif publik yang berat, dan selalu mengembalikan header `X-Robots-Tag: noindex, nofollow` serta `Cache-Control: no-store`.
- **Anti-Mistake Guardrails:** Aksi destruktif (arsip/hapus menu, batalkan pesanan, nonaktifkan user) selalu meminta konfirmasi eksplisit; pengubahan status krusial dicatat otomatis ke `activity_logs`.

---

## 2. Role-Based Access Control (RBAC)

MVP menetapkan **3 peran (roles)** yang cukup sederhana untuk operasional coffee café tanpa matriks izin yang rumit:

| Role | Deskripsi | Hak Akses Utama |
|---|---|---|
| `owner` | Pemilik / Manajer Café | Akses penuh ke seluruh 8 modul termasuk Pengaturan Bisnis, Manajemen User/Role, penghapusan permanen, dan Audit Log. |
| `editor` | Admin Konten / Marketing | Mengelola Menu & Kategori, Promo, Konten Website, Galeri, dan SEO. Read-only pada Overview & Order. Tidak bisa ubah Business Settings atau User. |
| `staff` | Kasir / Barista Senior | Mengelola Order (ubah status & catatan internal) dan aksi cepat ketersediaan stok menu (`is_available`). Read-only pada Promo & Business Settings. |

---

## 3. Spesifikasi 8 Modul Operasional Admin

### Modul 1 — Dashboard Overview (`/admin`)
- **Fase:** **MVP** (KPI ringkas) | **Phase 2** (grafik tren mingguan/bulanan & ekspor CSV).
- **Fitur Utama:**
  - **Summary Cards (4 metrik utama):**
    1. Pre-Order Menunggu Konfirmasi (`pending`) — klik langsung ke filter pesanan `pending`.
    2. Total Pre-Order Hari Ini (WIB).
    3. Menu Aktif vs Sedang Habis (`is_available = false`).
    4. Promo Aktif Saat Ini.
  - **Daftar Pesanan Terbaru (5 terbaru)** dengan badge status dan aksi cepat buka detail.
  - **Quick Actions:** *"Tambah Menu Baru"*, *"Kelola Stok Habis"*, *"Buat Promo"*, *"Lihat Website Publik"*.
  - **Aktivitas Terbaru:** Ringkasan 5–10 entri `activity_logs` terakhir (khusus `owner`).

### Modul 2 — Menu Management (`/admin/menu` & `/admin/categories`)
- **Fase:** **MVP** | **Phase 2** (duplikasi produk 1-klik, bulk toggle ketersediaan, export/import menu).
- **Fitur Kategori:**
  - CRUD kategori (`name`, `slug`, `description`, `sort_order`, `is_active`).
  - Pengaturan urutan tampil kategori di `/menu` publik.
- **Fitur Produk:**
  - Daftar menu dengan filter kategori, filter status (*Tersedia*, *Habis*, *Diarsipkan*), filter *Featured*, dan pencarian nama.
  - **Quick Toggle di tabel/list:** Toggle `is_available` (Tersedia / Habis Hari Ini) dan `is_featured` (Unggulan) langsung tanpa masuk ke halaman edit penuh.
  - **Form Tambah/Edit Produk:**
    - Informasi dasar: Nama produk, slug (auto-generate, bisa diedit), kategori, deskripsi singkat & lengkap, catatan alergen/tag opsional.
    - Harga & Varian (`[ASSUMPTION-03]`): Harga dasar IDR + daftar varian dinamis (mis. `Hot` Rp 25.000, `Iced` Rp 28.000; minimal 1 harga aktif; penanda varian default).
    - Media: Unggah 1 atau beberapa gambar produk (preview instan, pilih gambar utama, isi `alt_text` wajib untuk aksesibilitas/SEO, atur urutan).
    - Status: `is_active` (tampil/arsip), `is_available` (tersedia/habis), `is_featured`, `sort_order`.
    - SEO per produk (opsional collapsible): `meta_title`, `meta_description`.

### Modul 3 — Order Management (`/admin/orders` & `/admin/orders/[id]`)
- **Fase:** **MVP** (Pre-Order / Pickup Inquiry `[ASSUMPTION-02]`) | **Phase 2** (ekspor CSV, notifikasi push/webhook).
- **Model Status Pesanan (State Machine Terbatas):**
  - `pending` (Baru masuk dari pelanggan) → dapat menjadi `confirmed` atau `cancelled`
  - `confirmed` (Diterima/disetujui barista) → dapat menjadi `preparing` atau `cancelled`
  - `preparing` (Sedang dibuat) → dapat menjadi `ready` atau `cancelled`
  - `ready` (Siap diambil di kasir) → dapat menjadi `completed` atau `cancelled`
  - `completed` (Sudah diambil) — status terminal
  - `cancelled` (Dibatalkan, wajib mengisi alasan singkat) — status terminal
- **Fitur Utama:**
  - Tabel/daftar pesanan dengan tab cepat per status (`Semua`, `Pending`, `Diproses`, `Siap Diambil`, `Selesai`, `Dibatalkan`), filter rentang tanggal, pencarian berdasarkan kode pesanan (`CHK-...`), nama pelanggan, atau nomor WhatsApp.
  - Halaman Detail Pesanan: Data pemesan, perkiraan jam pengambilan, catatan pelanggan, tabel rincian item (`order_items`: snapshot nama produk, nama varian, qty, harga satuan saat dipesan, subtotal, catatan item), catatan internal admin, tombol perubahan status berikutnya yang valid, tautan langsung **Chat WhatsApp Pelanggan** untuk konfirmasi, serta riwayat perubahan status.

### Modul 4 — Promotion Management (`/admin/promotions`)
- **Fase:** **MVP** | **Phase 2** (kode promo otomatis terhitung di keranjang pre-order).
- **Fitur Utama:**
  - CRUD promosi: judul, slug, ringkasan, deskripsi/syarat ketentuan, label/kode tampilan (mis. `PAGI20` atau `Bundling Sarapan`), tipe penawaran informasi (`percentage_info`, `fixed_info`, `bundle_info`, `announcement`), gambar promo opsional + `alt_text`, periode `starts_at` & `ends_at` (WIB), `is_featured`, `is_active`, dan opsional relasi ke produk terkait.
  - Indikator status otomatis di tabel: *Terjadwal*, *Aktif*, *Kedaluwarsa*, atau *Nonaktif*.

### Modul 5 — Content Management (`/admin/content` & `/admin/gallery`)
- **Fase:** **MVP** | **Phase 2** (riwayat versi konten / scheduled publish).
- **Content Blocks Terstruktur (`/admin/content`):**
  - Mengedit blok konten tanpa risiko merusak layout HTML (berbasis skema field terstruktur, bukan *raw HTML editor* bebas yang rawan XSS):
    - `homepage_hero`: headline, subheadline, teks CTA, gambar hero + alt text.
    - `announcement_banner`: teks pengumuman, tautan opsional, saklar tampil/sembunyi.
    - `about_story`: judul, subjudul, paragraf cerita brand (plain text / markdown terbatas ter-sanitasi), nilai/pilar café, foto utama.
    - `ordering_info`: judul & panduan cara pre-order/pengambilan untuk halaman `/kontak` dan `/pesan`.
- **Gallery Management (`/admin/gallery`):**
  - Unggah foto galeri, kategori galeri (`ambiance`, `drinks`, `pastry`, `events`), caption, `alt_text` wajib, urutan tampil, dan status aktif/sembunyi.

### Modul 6 — Business Settings (`/admin/settings`)
- **Fase:** **MVP** (single-outlet `[ASSUMPTION-04]`) | **Future** (multi-outlet).
- **Fitur Utama:**
  - **Identitas & Kontak:** Nama café, tagline, alamat lengkap, patokan lokasi, tautan Google Maps, nomor WhatsApp resmi (format `628...`), nomor telepon, email bisnis, tautan Instagram/TikTok.
  - **Jam Operasional (Senin–Minggu):** Saklar *Buka/Tutup* per hari + jam buka & tutup (`HH:mm` WIB) + catatan khusus libur (*holiday notice*).
  - **Kontrol Operasional Website:** Saklar `preorder_enabled` (`true/false`, untuk mengakomodasi `[OPEN QUESTION-03]`), default template pesan WhatsApp, dan teks ringkas kebijakan pickup.

### Modul 7 — SEO Management (`/admin/seo`)
- **Fase:** **MVP** | **Phase 2** (audit skor metadata otomatis & preview SERP lanjutan).
- **Fitur Utama:**
  - Daftar halaman statis utama (`/`, `/menu`, `/promo`, `/tentang`, `/galeri`, `/kontak`) dengan kelengkapan status SEO.
  - Form per halaman: `meta_title` (dengan penghitung karakter 50–60), `meta_description` (penghitung 120–160 karakter), unggah/pilih `og_image` (`1200×630px` direkomendasikan), `canonical_url` opsional, dan toggle `no_index`.
  - Preview tampilan cuplikan Google Search sederhana langsung di form.

### Modul 8 — User, Access & Audit Log (`/admin/users` & `/admin/audit-logs`)
- **Fase:** **MVP** | **Phase 2** (reset password via email SMTP jika server email tersedia; pada MVP, `owner` dapat mereset password sementara akun staf secara aman).
- **Fitur Utama:**
  - Daftar akun admin: nama, email, role (`owner`, `editor`, `staff`), status aktif/nonaktif, waktu login terakhir.
  - Tambah akun admin baru, ubah role, nonaktifkan akun (otomatis mencabut seluruh sesi aktif akun tersebut), dan ubah password sendiri (`/admin/profile`).
  - **Proteksi Khusus:** `owner` tidak dapat menonaktifkan atau menurunkan role dirinya sendiri jika merupakan satu-satunya `owner` aktif.
  - **Audit Log Viewer (`/admin/audit-logs`):** Filter berdasarkan aktor, tipe entitas (`product`, `order`, `promotion`, `settings`, `user`, `auth`), aksi, dan tanggal.

---

## 4. Ringkasan Klasifikasi Fitur Admin (MVP vs Phase 2 vs Future)

| Kategori | MVP | Phase 2 | Future |
|---|---|---|---|
| **Operasional Menu** | CRUD Kategori & Produk, Varian harga, Foto, Toggle Habis/Featured | Bulk update, Duplikasi produk, Import/Export | Sinkronisasi stok bahan baku (BOM) |
| **Order** | List, Filter, Detail, State machine status, Catatan internal, Link WA | Export CSV, Notifikasi Web Push / Email / WA Bot | Payment Gateway webhook, POS / Struk termal |
| **Promo & Konten** | Promo berperiode, Content blocks terstruktur, Galeri | Scheduled publishing, Kode diskon otomatis | CMS page builder dinamis, Loyalty campaign |
| **Settings & SEO** | Identitas single-outlet, Jam buka, Toggle pre-order, Meta/OG/Noindex | Redirect manager, Analytics dashboard | Multi-outlet settings |
| **Akses & Keamanan** | 3 Role RBAC, Session management, Audit log | Reset password via email, 2FA/TOTP untuk Owner | SSO / OAuth internal |
