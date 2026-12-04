# 06 — Design System Foundation (Phase 03)

> `[DECISION-06]` Dokumen ini mendefinisikan fondasi visual dan komponen bersama untuk `apps/web` (Public Website & Admin Dashboard), dibangun di atas prinsip *Warm Roasted Editorial* dan *Anti-AI-Slop Guardrails* pada [02-brand-identity.md](file:///home/chikochi/Projects/chikopi/docs/plans/02-brand-identity.md).

---

## 1. Design Tokens (CSS Custom Properties)

Seluruh token didefinisikan di `apps/web/src/styles/tokens.css` dan dipetakan ke konfigurasi `@theme` Tailwind CSS v4.

### 1.1 Color Tokens

| Token CSS | Hex | Peran | Aturan Penggunaan |
|---|---|---|---|
| `--color-bg-canvas` | `#FAF6F0` | Latar utama Public Website | Hangat, tidak menyilaukan mata di mobile |
| `--color-bg-subtle` | `#F2EAE0` | Latar section selang-seling, input publik, pill netral | Membedakan blok tanpa perlu border tebal |
| `--color-bg-surface` | `#FFFFFF` | Panel Admin, drawer, modal, kartu dengan border | Area data tinggi keterbacaan |
| `--color-bg-inverse` | `#1E1612` | Footer gelap opsional atau toast notifikasi | Teks di atasnya wajib `--color-text-inverse` |
| `--color-text-primary` | `#1E1612` | Teks utama, heading, harga | Kontras ~15.5:1 di `#FAF6F0` |
| `--color-text-secondary` | `#5C4D44` | Deskripsi produk, metadata, label sekunder | Kontras ~7.4:1 di `#FAF6F0` |
| `--color-text-muted` | `#7A6A60` | Placeholder, caption tidak kritikal | Hanya untuk teks besar/helper non-kritikal (kontras ~4.8:1 di `#FFFFFF`, ~4.5:1 di `#FAF6F0`) |
| `--color-text-inverse` | `#FAF6F0` | Teks di atas aksen/latar gelap | — |
| `--color-accent-primary` | `#9A3B1E` | CTA primer, tab aktif, fokus utama | Kontras ~6.6:1 dengan `#FAF6F0` |
| `--color-accent-hover` | `#7D2D15` | Hover/Active state tombol primer | Kontras ~8.7:1 dengan `#FAF6F0` |
| `--color-accent-soft` | `#F6E4DC` | Latar badge promo lembut / highlight baris | Dipasangkan dengan teks `#7D2D15` |
| `--color-border-hairline` | `#E2D6C8` | Garis pemisah editorial, border kartu & tabel | `1px solid` |
| `--color-border-strong` | `#C7B6A4` | Border input saat aktif/hover | Memperjelas affordance form |
| `--color-status-success` | `#2F5E3B` | Status "Buka", "Tersedia", "Selesai" | Latar soft `#E6F0E8`, teks `#23472C` |
| `--color-status-warning` | `#8F4F0E` | Status "Pending", "Segera Tutup", "Terjadwal" | Latar soft `#FBF0E2`, teks `#703C08` |
| `--color-status-danger` | `#9E2A2B` | Error validasi, "Habis", "Dibatalkan", aksi hapus | Latar soft `#FAE8E8`, teks `#7C1D1E` |
| `--color-status-info` | `#2B506E` | Status "Confirmed" / "Preparing" | Latar soft `#E7EFF5`, teks `#1E3B52` |

### 1.2 Typography Scale

- **Font Families:**
  - `--font-display`: `'Fraunces', Georgia, serif`
  - `--font-sans`: `'Plus Jakarta Sans', system-ui, -apple-system, sans-serif`
  - `--font-mono`: `'JetBrains Mono', ui-monospace, SFMono-Regular, monospace`
- **Skala Tipografi (Fluid Mobile → Desktop):**

| Token | Ukuran (Mobile / Desktop) | Line-Height | Weight | Pemakaian |
|---|---|---|---|---|
| `--text-hero` | `2rem (32px)` / `3.25rem (52px)` | `1.12` | `600` (`--font-display`) | Hero `<h1>` Beranda |
| `--text-h1` | `1.75rem (28px)` / `2.5rem (40px)` | `1.18` | `600` (`--font-display`) | Judul halaman (`Menu`, `Detail`, `Tentang`) |
| `--text-h2` | `1.375rem (22px)` / `1.875rem (30px)` | `1.25` | `600` (`--font-display`) | Judul seksi editorial |
| `--text-h3` | `1.125rem (18px)` / `1.25rem (20px)` | `1.35` | `600` (`--font-sans`) | Nama produk, judul blok admin |
| `--text-body-lg` | `1.0625rem (17px)` | `1.6` | `400` (`--font-sans`) | Paragraf pembuka cerita brand |
| `--text-body` | `0.9375rem (15px)` / `1rem (16px)` | `1.55` | `400` (`--font-sans`) | Body text default (nyaman dibaca di mobile) |
| `--text-sm` | `0.875rem (14px)` | `1.45` | `400/500` (`--font-sans`) | Deskripsi item menu, label form, tabel admin |
| `--text-xs` | `0.75rem (12px)` | `1.35` | `500/600` (`--font-sans`) | Badge status, metadata, caption |

- **Aturan Harga & Angka:** Elemen harga, kuantitas, dan kolom angka tabel wajib memakai `font-variant-numeric: tabular-nums`.

### 1.3 Spacing, Layout, Radius, Elevation, & Motion

- **Spacing Scale (Basis 4px):**
  - `--space-1`: `4px` | `--space-2`: `8px` | `--space-3`: `12px` | `--space-4`: `16px`
  - `--space-6`: `24px` | `--space-8`: `32px` | `--space-12`: `48px` | `--space-16`: `64px` | `--space-20`: `80px`
- **Container & Breakpoints:**
  - Breakpoints: `sm: 640px`, `md: 768px`, `lg: 1024px`, `xl: 1280px`.
  - Public max-width: `1160px` (`padding-inline: 16px` di mobile, `24px` di tablet, `32px` di desktop).
  - Admin max-width: `1360px` dengan sidebar tetap `240px` pada `≥ 1024px`.
  - Panjang baris teks editorial: maksimal `65ch`.
- **Border Radius (Terukur, Anti-Over-Rounded):**
  - `--radius-sm`: `4px` (checkbox, kode badge kecil)
  - `--radius-md`: `8px` (input, tombol standar, thumbnail menu, kartu tabel admin)
  - `--radius-lg`: `12px` (foto produk detail, kartu promo, modal/drawer)
  - `--radius-pill`: `9999px` (chip filter kategori, status badge kecil)
- **Elevation & Shadow (Minimalis):**
  - Sebagian besar elemen **tanpa shadow** (pakai perbedaan latar + `1px solid var(--color-border-hairline)`).
  - `--shadow-sticky`: `0 -4px 16px rgba(30, 22, 18, 0.08)` (khusus Mobile Bottom Bar / Floating Cart Bar).
  - `--shadow-overlay`: `0 12px 32px rgba(30, 22, 18, 0.14)` (khusus Modal, Drawer, Dropdown, Toast).
- **Motion:**
  - `--duration-fast`: `150ms` (hover, focus, toggle)
  - `--duration-base`: `220ms` (drawer slide, modal fade)
  - `--ease-standard`: `cubic-bezier(0.2, 0.8, 0.2, 1)`
  - Wajib membungkus transisi/animasi dengan aturan `@media (prefers-reduced-motion: reduce)` yang menonaktifkan pergerakan posisi/durasi panjang.

---

## 2. Spesifikasi Komponen Inti

| Komponen | Varian & Ukuran | Spesifikasi Perilaku & Aksesibilitas |
|---|---|---|
| **Button** | `primary` (`#9A3B1E`), `secondary` (outline `#C7B6A4`), `ghost`, `danger` (`#9E2A2B`); Ukuran: `sm` (`36px` admin), `md` (`44px` default), `lg` (`48px` CTA mobile) | Target sentuh publik minimum `44×44px`. State `loading` menampilkan spinner inline tanpa mengubah lebar tombol, `disabled` menjaga kontras label tetap terbaca. |
| **Input / Textarea / Select** | Tinggi minimum `44px` (`16px` font-size di mobile untuk mencegah auto-zoom iOS Safari) | Wajib terhubung dengan `<label for>` eksplisit, pesan error `aria-describedby` berwarna `--color-status-danger`, dan focus ring `2px solid var(--color-accent-primary)` dengan `outline-offset: 2px`. |
| **Badge / Status Pill** | `neutral`, `success`, `warning`, `danger`, `info` | Kombinasi latar soft + teks pekat + ikon/titik opsional (tidak hanya mengandalkan warna untuk menyampaikan arti). |
| **Menu Item Row (Public)** | Thumbnail `88×88px` (`1:1`, `object-cover`, `radius-md`), nama, badge max 2, deskripsi clamp 2 baris, harga + tombol `+` `44×44px` | Seluruh area judul/foto dapat diklik menuju `/menu/[slug]`; tombol `+` berdiri sendiri sebagai `<button>` terpisah (bukan nested interactive element!). |
| **Category Chip Bar** | Horizontal scroll container dengan `scroll-snap-type: x proximity` | Menggunakan `<a href>` atau `<button aria-pressed>` yang dapat diakses dengan `Tab` & `Enter`. |
| **Drawer / Bottom Sheet** | Pada mobile muncul dari bawah (`max-height: 85dvh`), pada desktop muncul sebagai side-drawer `420px` | Focus trap aktif saat terbuka, tombol tutup `44×44px` jelas, tutup dengan `Esc` atau klik backdrop, kembalikan fokus ke tombol pemicu saat ditutup. |
| **Admin Data Table** | Header sticky ringan, baris `48px–56px`, kolom numerik rata kanan `tabular-nums` | Pada viewport `< 768px`, tabel otomatis beralih menjadi daftar kartu operasional ringkas (*stacked mobile cards*) agar tidak terjadi horizontal scroll yang menyulitkan. |
| **Toast Notification** | Pojok kanan bawah (desktop) / atas-tengah (mobile), auto-dismiss `4000ms` (kecuali error kritikal) | Menggunakan `role="status"` (`aria-live="polite"`) untuk sukses dan `role="alert"` untuk error. |

---

## 3. Aturan Aksesibilitas Inti Design System

1. **Skip Link:** Tautan tersembunyi *"Langsung ke konten utama"* muncul saat difokuskan dengan `Tab` pada bagian paling atas setiap halaman publik dan admin.
2. **Focus Indicator:** Jangan pernah memakai `outline: none` tanpa pengganti. Seluruh elemen interaktif memakai `:focus-visible` dengan ring kontras `2px solid #9A3B1E` (atau `#FAF6F0` di atas permukaan gelap).
3. **No Nested Interactive Elements:** Dilarang menempatkan `<button>` di dalam `<a>`. Untuk kartu/baris menu, tautkan judul & gambar ke halaman detail, dan pisahkan tombol `+ Tambah` di luar tag `<a>` dalam wrapper flex/grid.
4. **Form Labeling & Error Clarity:** Placeholder tidak pernah menggantikan `<label>`. Pesan error wajib menjelaskan cara memperbaiki masalah.
5. **Motion Safety:** Animasi/transisi menghormati preferensi sistem `prefers-reduced-motion: reduce`.
