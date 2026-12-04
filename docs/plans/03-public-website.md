# 03 — Public Website Planning (Phase 03)

## 1. Sitemap & Struktur Navigasi Mobile-First

### 1.1 Sitemap Lengkap
```text
/                       -> Beranda (Homepage)
/menu                   -> Katalog Menu & Filter Kategori (supports ?kategori=slug&q=...)
/menu/[slug]            -> Detail Produk & Pilihan Varian
/promo                  -> Daftar Promo & Menu Unggulan
/tentang                -> Cerita Brand, Filosofi Seduh, & Nilai ChiKopi
/galeri                 -> Galeri Foto Suasana & Produk
/kontak                 -> Kontak, Lokasi, Jam Operasional, & Informasi Pemesanan
/pesan                  -> Ringkasan Keranjang & Form Pre-Order / Pickup Inquiry
/kebijakan-privasi      -> Kebijakan Privasi & Retensi Data (sesuai UU PDP)
/404                    -> Halaman Tidak Ditemukan (Editorial + pintasan ke /menu & /)
```

### 1.2 Arsitektur Navigasi (One-Handed Mobile Priority)
- **Top Header (Ringkas, tinggi `56px`):**
  - Kiri: Logo wordmark **ChiKopi** (tautan ke `/`).
  - Tengah/Kanan: Indikator status operasional singkat (*"Buka • s.d. 22:00"* atau *"Tutup"*), tombol pemicu drawer navigasi (pada mobile `< 768px`), atau tautan teks horizontal bersih (pada desktop `≥ 768px`: *Menu*, *Promo*, *Tentang*, *Galeri*, *Kontak*).
- **Mobile Bottom Bar / Thumb-Zone Action (`< 768px`, Opsional Kontekstual):**
  - Navigasi utama bawah ringkas (maksimal 4 item agar tidak sesak: **Beranda**, **Menu**, **Promo**, **Lokasi**) dengan target sentuh ≥ `48px` tinggi dan jarak aman `env(safe-area-inset-bottom)`.
  - Ketika keranjang pre-order (`[ASSUMPTION-02]`) memiliki ≥ 1 item, muncul **Floating Pre-Order Summary Bar** tepat di atas bottom bar (*"2 item • Rp 56.000 — Lihat Pesanan →"*) yang dapat dicapai ibu jari dengan satu tangan.
- **Navigation Drawer / Sheet (untuk item sekunder):** Berisi tautan ke *Tentang Kami*, *Galeri*, *Kontak & Jam Buka*, tombol *Buka di Google Maps*, dan *Chat WhatsApp*.

---

## 2. Spesifikasi Halaman Publik

### 2.1 Beranda (`/`)
- **Tujuan & Audiens:** Memberi kesan pertama karakter ChiKopi dan mengarahkan pengunjung mobile dalam ≤ 3 detik ke aksi utama: melihat menu, mengecek jam buka/lokasi, atau memesan untuk diambil.
- **Struktur Seksi (Berurutan):**
  1. **Announcement Strip (Opsional, bila aktif di Admin):** 1 baris teks pengumuman penting (mis. jam buka khusus hari libur atau promo musiman), dapat ditutup secara lokal.
  2. **Editorial Hero:** Badge status hari ini (*"Buka hari ini 08:00–22:00 WIB"*), Headline `Fraunces` (1 kalimat bernilai), Subheadline ringkas, 1 CTA primer (**"Jelajahi Menu"** → `/menu`), 1 CTA teks sekunder (**"Lokasi & Jam Buka"** → `/kontak`), serta 1 foto suasana/seduhan autentik rasio `4:5` (mobile) / `3:2` (desktop).
  3. **Menu Unggulan (*Signature Picks*):** 4–6 item pilihan barista (`is_featured = true`) dalam tata letak editorial asimetris/list dengan harga `tabular-nums`, tag varian, dan tautan ke `/menu/[slug]`.
  4. **Highlight Promo Aktif (bila ada ≥ 1 promo aktif):** Maksimal 2 promo unggulan dengan masa berlaku jelas dan tautan ke `/promo`.
  5. **Cuplikan Cerita ChiKopi:** Layout 2 kolom (narasi singkat filosofi bahan & proses seduh + foto ruang café) dengan tautan **"Baca Cerita Kami"** → `/tentang`.
  6. **Cuplikan Galeri (4 foto terpilih)** + tautan ke `/galeri`.
  7. **Kartu Lokasi & Jam Operasional Ringkas + Footer:** Alamat, jam buka hari ini, tombol **"Buka di Maps"** & **"Hubungi via WhatsApp"**, serta tautan ke kebijakan privasi.
- **Mobile Behavior:** Hero tidak memaksa tinggi `100vh` sehingga awal seksi Menu Unggulan ikut mengintip (*above-the-fold peek*) untuk mengundang scroll.
- **States:** Loading (SSR penuh, tanpa skeleton berkedip); Empty (jika belum ada menu unggulan, seksi disembunyikan anggun agar tidak tampil kotak kosong); Error (fallback ramah ke halaman `/kontak` jika API gagal merespons).
- **On-Page SEO:** `<h1>` tunggal pada hero, JSON-LD `CafeOrCoffeeShop`, `meta_title` & `meta_description` dari modul SEO Admin.

### 2.2 Katalog Menu & Kategori (`/menu`)
- **Tujuan & Audiens:** Memungkinkan pelanggan P1/P2/P3 memindai seluruh daftar kopi, minuman non-kopi, dan pastry/snack dengan cepat di ponsel.
- **Struktur Seksi:**
  1. **Page Header Ringkas + Search Bar:** Input pencarian real-time/submit ringan (`?q=`) dengan tombol clear yang mudah ditekan ibu jari.
  2. **Sticky Category Tabs:** Chip kategori horizontal (*Semua*, *Kopi*, *Non-Kopi*, *Pastry & Snack*, dll. sesuai `categories` aktif di DB) menempel di bawah top header saat scroll, *horizontal scroll* dengan indikator tepi halus.
  3. **Daftar Menu Terkelompok per Kategori:**
     - Menggunakan pola **Editorial Menu List** di mobile (thumbnail `80×80px` atau `96×96px` rasio `1:1` di kiri/kanan, nama produk, badge *Signature* / *Habis*, deskripsi maksimal 2 baris, harga mulai dari `Rp ...`, dan tombol `+` ukuran `44×44px` jika `preorder_enabled` dan `is_available`).
     - Di desktop (`≥ 1024px`), 2 kolom menu list yang nyaman dipindai.
     - Item dengan `is_available = false` tetap tampil dengan opacity tereduksi, badge **"Habis Hari Ini"**, dan tombol tambah dinonaktifkan (tidak membuang item agar pelanggan tahu menu tersebut ada).
- **Mobile Behavior:** Filter kategori menempel di atas; mengetuk kategori melakukan smooth-scroll atau filtering server/client tanpa reload menyentak.
- **States:**
  - *Empty Search / Filter:* Ilustrasi minimal + pesan *"Menu '[query]' tidak ditemukan. Coba kata kunci lain atau lihat semua menu."* + tombol reset filter.
  - *Empty Category:* Kategori tanpa produk aktif tidak ditampilkan di halaman publik.
- **On-Page SEO:** URL kanonikal `/menu` (parameter pencarian `?q=` diberi `noindex` agar tidak menimbulkan duplikasi indeks; `?kategori=` bisa memakai canonical ke `/menu` atau halaman terindeks terstruktur).

### 2.3 Detail Produk (`/menu/[slug]`)
- **Tujuan & Audiens:** Memberikan informasi lengkap sebelum pelanggan berkunjung atau menambahkan item ke pre-order.
- **Struktur Seksi:**
  1. **Breadcrumb Ringkas:** `Menu / [Kategori] / [Nama Produk]` (dengan tombol kembali cepat di mobile).
  2. **Media Produk:** Foto utama tajam (rasio `4:3` atau `1:1`), plus thumbnail galeri produk jika > 1 gambar.
  3. **Informasi Utama:** Nama produk (`<h1>`), badge (*Signature*, *Musiman*, *Habis*), harga dinamis sesuai varian terpilih, deskripsi lengkap, catatan rasa/komposisi, serta catatan alergen (mis. mengandung susu/kacang/gluten) bila terisi.
  4. **Pemilih Varian (`[ASSUMPTION-03]`):** Segmented pill / radio cards (mis. *Hot* `Rp 25.000`, *Iced* `Rp 28.000`) dengan target sentuh tinggi `≥ 44px`.
  5. **Catatan Tambahan & Kontrol Kuantitas:** Input singkat opsional (*"Less sugar, es sedikit"*, maks 120 karakter) + stepper `− / +` + tombol penuh **"Tambah ke Pre-Order — Rp XX.XXX"**.
  6. **Produk Terkait:** 2–3 rekomendasi item dari kategori yang sama atau pasangan pastry.
- **Mobile Behavior:** Tombol **"Tambah ke Pre-Order"** menempel rapi di bawah viewport (*sticky bottom CTA bar*) pada mobile agar selalu terjangkau ibu jari saat membaca deskripsi.
- **States:** Produk tidak ditemukan / `is_active = false` → HTTP `404` dengan halaman `/404` dan pintasan kembali ke `/menu`.
- **On-Page SEO:** `<h1>` nama produk, JSON-LD `MenuItem` / `Product` (dengan `Offer` harga IDR dan `availability`), Open Graph image mengarah ke foto utama produk.

### 2.4 Promo & Unggulan (`/promo`)
- **Tujuan & Audiens:** Menampilkan penawaran aktif yang mendorong kunjungan atau pembelian bundling kopi + pastry.
- **Struktur Seksi:**
  1. **Header Halaman:** Judul dan subjudul singkat.
  2. **Promo Berjalan (*Active Promotions*):** Kartu editorial horizontal/vertikal (tidak seragam kaku) berisi foto promo (opsional), judul, deskripsi penawaran, badge kode/label promo, periode berlaku (*"Berlaku hingga 31 Des 2026"* dalam format WIB), dan syarat ringkas.
  3. **Menu Pilihan / Unggulan:** Daftar produk `is_featured = true` bila pelanggan ingin melihat item rekomendasi utama.
- **States:** Jika tidak ada promo aktif pada tanggal hari ini, tampilkan pesan jujur *"Belum ada promo aktif saat ini. Cek menu signature kami atau ikuti Instagram ChiKopi untuk kabar terbaru."* + tautan ke `/menu`.
- **On-Page SEO:** `meta_title`, `meta_description`, dan `og_image` terkelola di Admin SEO.

### 2.5 Tentang ChiKopi (`/tentang`)
- **Tujuan & Audiens:** Membangun kepercayaan dan kedekatan emosional dengan pelanggan baru (Persona P2).
- **Struktur Seksi:** Narasi pembuka cerita berdirinya ChiKopi, pendekatan penyeduhan & sumber bahan (dikelola melalui modul Content Management tanpa hardcoded teks permanen), foto suasana/barista, dan ajakan mengunjungi lokasi (`/kontak`) atau melihat menu (`/menu`).
- **On-Page SEO:** `<h1>`, markup artikel semantik (`<article>`), alt text deskriptif pada foto.

### 2.6 Galeri (`/galeri`)
- **Tujuan & Audiens:** Memperlihatkan suasana tempat duduk, pencahayaan, dan penyajian nyata sebelum pengunjung datang.
- **Struktur Seksi:** Filter opsional (*Semua*, *Suasana*, *Kopi & Minuman*, *Pastry*), grid foto editorial dengan rasio bervariasi terukur (tidak merusak layout/CLS), *caption* opsional, dan *lightbox* ringan yang aksesibel via keyboard (`Esc`, panah kiri/kanan) dan swipe di mobile.
- **States:** Jika galeri belum terisi, tampilkan state kosong rapi dengan tautan ke `/menu`.

### 2.7 Kontak, Lokasi, Jam Operasional & Info Pemesanan (`/kontak`)
- **Tujuan & Audiens:** Menjawab cepat pertanyaan praktis: *"Di mana lokasinya, buka jam berapa, bagaimana cara parkir/pesan?"*
- **Struktur Seksi:**
  1. **Status Buka/Tutup Real-Time (WIB):** Dihitung konsisten dari `business_settings.operating_hours` (`[ASSUMPTION-01]`).
  2. **Jadwal Jam Operasional 7 Hari:** Tabel bersih dengan baris hari ini disorot (*highlight*).
  3. **Alamat & Peta:** Alamat lengkap, catatan patokan/akses, tombol besar **"Buka di Google Maps"**, dan opsi klik-untuk-muat peta (*facade embed* atau tautan langsung agar tidak membebani performa halaman dengan iframe berat).
  4. **Kontak Langsung:** Tombol **"Chat WhatsApp"**, nomor telepon, email, dan tautan media sosial.
  5. **Informasi Pemesanan:** Penjelasan alur *Pre-Order / Pickup* (`[ASSUMPTION-02]`) dan kebijakan pengambilan.
- **On-Page SEO:** JSON-LD `CafeOrCoffeeShop` dengan `openingHoursSpecification`, `telephone`, dan `address`.

### 2.8 Keranjang & Form Pre-Order (`/pesan`)
- **Tujuan & Audiens:** Menyelesaikan pemesanan *pickup inquiry* dalam < 1 menit di mobile (`[ASSUMPTION-02]`, `[ASSUMPTION-06]`).
- **Struktur Seksi:**
  1. **Daftar Item Keranjang:** Nama produk, varian, catatan item, stepper kuantitas, tombol hapus, serta validasi ulang harga & ketersediaan terbaru terhadap API saat halaman dibuka (`price_idr` selalu dihitung ulang di server saat submit).
  2. **Form Informasi Pemesan:** Nama lengkap, Nomor WhatsApp aktif (validasi format Indonesia), Perkiraan jam pengambilan (opsi *Secepatnya / 15 menit lagi* atau pilih slot jam dalam jam buka hari ini), Catatan umum pesanan, dan checkbox persetujuan kebijakan privasi (`[OPEN QUESTION-07]`).
  3. **Ringkasan & Submit:** Total item, estimasi total harga IDR, informasi pembayaran (*"Pembayaran dilakukan di kasir saat pengambilan atau sesuai konfirmasi WhatsApp"* — `[ASSUMPTION-02]`), tombol submit **"Kirim Pre-Order"**.
  4. **State Sukses (Order Confirmation View):** Menampilkan **Kode Pesanan** (mis. `CHK-20261204-007`), ringkasan item, status awal `Menunggu Konfirmasi`, dan tombol CTA **"Konfirmasi via WhatsApp"** yang membuka `wa.me/...` berisi template pesan terstruktur dengan kode pesanan tersebut.
- **States:**
  - *Empty Cart:* Pesan ramah *"Keranjang pre-order masih kosong"* + CTA **"Pilih Menu Dulu"** → `/menu`.
  - *Validation / Stock Conflict Error:* Jika item tiba-tiba ditandai habis oleh barista saat pelanggan sedang mengisi form, tampilkan pesan spesifik item mana yang habis agar pelanggan dapat menghapus/menggantinya tanpa kehilangan isian form.
  - *Pre-Order Disabled (`preorder_enabled = false`):* Tampilkan pemberitahuan resmi dan arahkan ke tombol WhatsApp langsung atau kunjungi café.
- **On-Page SEO:** Diset `noindex, nofollow`.

### 2.9 Halaman Pendukung (`/kebijakan-privasi` & `/404`)
- `/kebijakan-privasi`: Menjelaskan data apa yang dikumpulkan saat pre-order (nama, nomor WhatsApp, rincian pesanan) serta hak penghapusan data.
- `/404`: Pesan jelas tanpa kode teknis membingungkan, disertai tautan kembali ke `/` dan `/menu`.

---

## 3. Ringkasan Strategi SEO On-Page per Halaman Publik

| Rute | Indexing | Canonical | Schema JSON-LD Utama |
|---|---|---|---|
| `/` | `index, follow` | `/` | `CafeOrCoffeeShop`, `WebSite` |
| `/menu` | `index, follow` (`noindex` jika `?q=`) | `/menu` | `ItemList` / `Menu` |
| `/menu/[slug]` | `index, follow` | `/menu/[slug]` | `MenuItem` + `BreadcrumbList` |
| `/promo` | `index, follow` | `/promo` | `OfferCatalog` (bila ada promo aktif) |
| `/tentang` | `index, follow` | `/tentang` | `AboutPage` |
| `/galeri` | `index, follow` | `/galeri` | `ImageGallery` |
| `/kontak` | `index, follow` | `/kontak` | `CafeOrCoffeeShop` (`LocalBusiness`) |
| `/pesan` | `noindex, nofollow` | — | — |
| `/kebijakan-privasi` | `index, follow` | `/kebijakan-privasi` | — |
