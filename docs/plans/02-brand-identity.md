# 02 — Brand Identity & Anti-AI-Slop Design Direction (Phase 02)

> `[FACT]` Setelah pemeriksaan workspace awal, belum ditemukan `SKILL.md` desain khusus, logo, maupun panduan warna eksisting di repository. Oleh karena itu, arah visual di bawah ini ditetapkan sebagai `[DECISION-06]` berbasis karakter coffee café yang hangat dan editorial, sambil menunggu konfirmasi aset resmi pemilik (`[OPEN QUESTION-05]`).

---

## 1. Brand Positioning & Personality

- **Brand Positioning:** Coffee café lokal modern yang menghargai kualitas seduhan, bahan pastry/snack yang jujur, dan kenyamanan ruang singgah—ramah bagi pekerja harian maupun penikmat kopi santai.
- **Brand Personality (4 Pilar):**
  1. **Warm & Approachable** — Hangat seperti sapaan barista yang mengenal pelanggan tetap; tidak kaku atau mengintimidasi penikmat kopi kasual.
  2. **Craft-Conscious** — Menghargai proses seduh, profil rasa, dan tekstur bahan tanpa jargon berlebihan.
  3. **Grounded & Tactile** — Terasa membumi layaknya kertas menu cetak berkualitas, keramik matte, dan kayu hangat—bukan tampilan startup teknologi yang dingin.
  4. **Crisp & Effortless** — Cepat dipindai di ponsel saat berjalan atau mengantre.

---

## 2. Brand Voice & Copywriting Direction

- **Bahasa Utama:** Bahasa Indonesia kasual-rapi (`[ASSUMPTION-01]`), jelas, aktif, tanpa gaya bahasa korporat kaku maupun *slang* berlebihan.
- **Aturan Penulisan Mikro-Copy:**
  - Gunakan kata kerja langsung dan jelas: *"Pesan untuk Diambil"*, *"Lihat Menu"*, *"Buka di Maps"*, bukan *"Eksplorasi Pengalaman Kopi Anda"*.
  - Deskripsi menu singkat (1–2 kalimat): sebutkan karakter rasa/tekstur utama dan cara penyajian (*"Espresso ganda dengan susu segar dan gula aren lokal—creamy, tidak terlalu manis."*).
  - Status & pesan error harus jujur dan membantu: *"Maaf, varian Oat Milk sedang kosong hari ini. Kamu tetap bisa memilih susu reguler."*
  - Hindari hiperbola pemasaran kosong (*"Terbaik di Dunia"*, *"Revolusioner"*).

---

## 3. Target Audience & UI Personality

- **Public UI Personality (*Warm Roasted Editorial*):**
  - Terinspirasi oleh majalah kuliner independen dan kartu menu artisan modern: tipografi berkarakter untuk judul, garis pemisah tipis yang rapi, latar kertas gading hangat (*warm cream/linen*), teks cokelat-espresso pekat untuk kenyamanan baca, dan aksen terakota/karamel bakar secukupnya untuk CTA utama.
- **Admin UI Personality (*Calm Operational Utility*):**
  - Memakai fondasi warna netral hangat yang sama agar masih terasa satu keluarga, namun dengan kepadatan informasi lebih tinggi, hierarki tabel/status jelas, latar putih bersih untuk area kerja data, dan zero dekorasi yang mengganggu fokus kerja staf.

---

## 4. Arah Visual: Warna, Tipografi, Fotografi, & Layout

### 4.1 Color Direction (Terverifikasi Kontras WCAG AA)

Palet ini menghindari tema "AI dark purple/neon gradient" maupun hitam pekat `#000000` di atas putih steril `#FFFFFF`. Detail token CSS lengkap berada di [06-design-system.md](file:///home/chikochi/Projects/chikopi/docs/plans/06-design-system.md).

| Peran Warna | Nama & Hex | Penggunaan | Rasio Kontras terhadap Latar |
|---|---|---|---|
| **Surface Primary** | Warm Linen `#FAF6F0` | Latar utama Public Website (terasa hangat seperti kertas menu) | — |
| **Surface Elevated** | Soft Oat `#F2EAE0` | Latar section selang-seling, kartu fitur sekunder, input fill | — |
| **Surface Pure** | Crisp Milk `#FFFFFF` | Panel admin, drawer pre-order, modal, kartu dengan border | — |
| **Text Primary** | Deep Espresso `#1E1612` | Seluruh body text & judul utama di atas `#FAF6F0` / `#FFFFFF` | **~15.5 : 1** di atas `#FAF6F0` (Lolos AAA) |
| **Text Muted** | Roasted Walnut `#5C4D44` | Deskripsi sekunder, metadata harga/jam, label kategori | **~7.4 : 1** di atas `#FAF6F0` (Lolos AAA) |
| **Brand Accent / CTA** | Burnt Terracotta `#9A3B1E` | Tombol CTA utama, tautan aktif, indikator tab aktif | **~6.6 : 1** dengan teks `#FAF6F0` (Lolos AA+) |
| **Brand Accent Hover** | Deep Roast Rust `#7D2D15` | Hover/pressed state CTA utama | **~8.7 : 1** dengan teks `#FAF6F0` |
| **Secondary Botanical** | Sage Leaf `#3E5C45` | Badge status "Buka Sekarang" / "Tersedia" / label *Plant-Based* | **~7.0 : 1** dengan teks `#FAF6F0` |
| **Border / Hairline** | Warm Sand `#E2D6C8` | Garis pemisah editorial (`1px solid`), border kartu & input | Halus, non-intrusif |

### 4.2 Typography Direction
- **Display / Headings:** **Fraunces** (atau *Newsreader* sebagai alternatif serif editorial) — *variable optical-size serif* yang memberi kehangatan artisan pada nama brand, judul section, dan nama produk unggulan tanpa mengorbankan keterbacaan di mobile.
- **Body / UI / Price / Admin:** **Plus Jakarta Sans** — sans-serif geometris-humanis yang sangat bersih di ukuran kecil (`14px`–`16px`), mendukung angka tabular (`font-variant-numeric: tabular-nums`) agar kolom harga `Rp 28.000` dan tabel admin sejajar rapi.
- **Monospace (Kode Pesanan / Log Admin):** **JetBrains Mono** atau system monospace (`ui-monospace`) untuk kode referensi pesanan (`CHK-20261204-042`).
- **Strategi Loading Font:** Self-hosted WOFF2 subset Latin di `apps/web/public/fonts/` (atau via `@fontsource` lokal) dengan `font-display: swap` agar nol ketergantungan request eksternal saat runtime dan bebas *FOIT*.

### 4.3 Photography & Art Direction
- **Gaya Fotografi:** Cahaya alami hangat (*natural morning/afternoon window light*), sudut 45° atau *overhead* rapi di atas meja kayu/keramik matte, fokus nyata pada crema espresso, embun gelas es, dan tekstur remah pastry.
- **Larangan Visual:** Hindari foto stok kantor generik, pencahayaan studio biru dingin, warna oversaturated buatan, atau render AI dengan cangkir kopi yang tampak plastik/tidak proporsional.
- **Rasio & Konsistensi:**
  - Foto produk menu: rasio `4:3` atau `1:1` konsisten dengan sudut lembut (`8px`–`12px`), tidak memakai `rounded-full` untuk foto makanan/minuman kotak.
  - Foto hero/suasana: `4:5` di mobile (tidak memakan seluruh layar hingga tombol menghilang) dan `16:10` / `3:2` di desktop.
  - Seluruh gambar wajib memiliki `aspect-ratio` eksplisit untuk mencegah *Cumulative Layout Shift (CLS)*.

### 4.4 Editorial Layout Principles
- **Ritme Asimetris yang Tenang:** Beranda memadukan blok teks editorial (lebar maksimal `65ch`), foto sorotan utama, dan daftar menu gaya editorial (*list-with-thumbnail* di mobile, bukan 4 kolom kartu identik yang penuh sesak).
- **Intentional Whitespace:** Beri ruang napas vertikal (`48px`–`80px` antar section) daripada membungkus setiap paragraf di dalam kotak berbayang (*card-in-a-card*).
- **One-Handed Mobile Ergonomics:** Navigasi utama & kontrol filter penting ditempatkan di area yang mudah dijangkau ibu jari; daftar menu mengutamakan pemindaian vertikal cepat (foto kecil di kiri/kanan + judul + deskripsi 2 baris + harga kanan + tombol `+` ukuran sentuh `44×44px`).

---

## 5. Anti-AI-Slop Guardrails (Aturan Wajib Implementasi)

Setiap PR UI di M2, M3, dan M5 wajib lolos pemeriksaan anti-slop berikut:

| Pola Klise yang DILARANG | Pengganti Spesifik untuk ChiKopi |
|---|---|
| Hero penuh gradasi neon/ungu/biru dengan 3 badge mengambang dan 2 tombol *glowing*. | Hero editorial tenang di atas `#FAF6F0`: 1 judul kuat, 1 subjudul ringkas, 1 CTA utama solid `#9A3B1E`, status buka hari ini yang jujur, dan 1 foto autentik. |
| *Glassmorphism* (`backdrop-blur` + border transparan) pada semua kartu tanpa alasan fungsional. | Permukaan solid kontras tinggi dengan hairline border `1px solid #E2D6C8`; *backdrop-blur* hanya boleh dipakai secara halus pada sticky mobile bar jika ada teks di belakangnya. |
| Semua konten (menu, promo, nilai brand, kontak, FAQ) dibungkus dalam grid 3-kolom kartu identik dengan ikon lingkaran di atasnya. | Variasikan struktur: daftar menu bergaya *editorial index* dengan garis pemisah tipis, galeri dengan rasio campuran terukur, cerita brand dalam tata letak 2-kolom teks + foto tanpa kotak kartu. |
| `border-radius` berlebihan (`24px`–`32px`) dan `box-shadow` tebal di setiap elemen. | Radius terukur (`4px`–`12px`, kecuali pill badge/chip kategori), elevasi mengandalkan perbedaan tonal (`#FAF6F0` vs `#F2EAE0` vs `#FFFFFF`) dan border halus. |
| Animasi dekoratif terus-menerus (*floating icons*, *bounce*, *parallax* berat, *shimmer* berlebihan). | Transisi mikro cepat (`150ms–200ms ease-out`) hanya sebagai umpan balik interaksi (hover, buka drawer, tambah item), menghormati `prefers-reduced-motion`. |
| Ikon dekoratif berlebih di sebelah setiap heading atau bullet point. | Ikon hanya dipakai jika memperjelas aksi/informasi cepat (ikon keranjang, jam buka, pin peta, pencarian, status). |
| Typography datar dengan ukuran & ketebalan seragam. | Kontras skala tegas antara `Fraunces` display untuk heading/nama signature dan `Plus Jakarta Sans` tabular untuk detail harga & kontrol UI. |
