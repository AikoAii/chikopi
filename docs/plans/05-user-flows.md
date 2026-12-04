# 05 — UX & User Flows (Phase 05)

Dokumen ini merinci alur pengguna end-to-end untuk **Pelanggan (Public Website)** dan **Staf/Pemilik (Admin Dashboard)** termasuk *happy path*, *empty/no-result path*, *validation/auth error*, dan *edge cases*.

---

## 1. Alur Pelanggan 1: Eksplorasi Menu & Penentuan Varian (Mobile-First)

### Skenario & Edge Cases
- **Happy Path:** Pelanggan membuka `/` atau `/menu` → melihat jam buka hari ini → filter kategori atau ketik pencarian → buka `/menu/[slug]` → pilih varian (*Hot/Iced*) → tambah ke keranjang pre-order (`localStorage`).
- **Empty / No-Result Path:** Pencarian `?q=matcha` tidak cocok dengan produk aktif → tampil pesan *"Menu 'matcha' tidak ditemukan"* + tombol *"Tampilkan Semua Menu"*.
- **Edge Case 1 — Produk Habis (`is_available = false`):** Produk tetap terlihat di `/menu` dan `/menu/[slug]` dengan badge *"Habis Hari Ini"*; tombol tambah dinonaktifkan agar pelanggan tidak salah memesan, namun tetap tahu menu tersebut biasanya tersedia.
- **Edge Case 2 — Produk Diarsipkan (`is_active = false`):** URL `/menu/[slug]` mengembalikan HTTP `404` ramah dengan tautan kembali ke `/menu`.
- **Edge Case 3 — Pre-Order Dimatikan (`preorder_enabled = false`):** Tombol tambah ke keranjang disembunyikan dan diganti tombol *"Pesan via WhatsApp"* / *"Kunjungi Café"*.

```mermaid
flowchart TD
    A["Buka / atau /menu"] --> B{"Pre-order aktif?"}
    B -- "Ya" --> C["Tampil katalog + tombol + cepat"]
    B -- "Tidak" --> D["Tampil katalog showcase + info WhatsApp"]
    C --> E["Filter kategori atau ketik pencarian"]
    E --> F{"Ada hasil cocok?"}
    F -- "Tidak" --> G["Empty state + tombol Reset Filter"]
    G --> E
    F -- "Ya" --> H["Ketuk item menu ke /menu/slug"]
    H --> I{"Produk aktif di DB?"}
    I -- "Tidak" --> J["Halaman 404 + link ke /menu"]
    I -- "Ya" --> K{"is_available = true?"}
    K -- "Tidak" --> L["Tampil detail + badge Habis, CTA nonaktif"]
    K -- "Ya" --> M["Pilih varian & catatan -> Tambah ke Keranjang"]
    M --> N["Floating Pre-Order Bar muncul di thumb-zone"]
```

---

## 2. Alur Pelanggan 2: Pre-Order / Pickup Inquiry (`[ASSUMPTION-02]`)

### Skenario & Edge Cases
- **Happy Path:** Pelanggan membuka `/pesan` → sistem menyinkronkan harga & stok terbaru item keranjang dari API → pelanggan isi nama, nomor WhatsApp (`08...`/`+628...`), waktu ambil, centang persetujuan privasi → submit → API membuat record `orders` & `order_items` dengan kode unik `CHK-YYYYMMDD-XXX` → keranjang lokal dikosongkan → tampil layar sukses dengan kode pesanan & tombol *"Konfirmasi via WhatsApp"*.
- **Validation Error:** Nomor WhatsApp tidak valid atau nama kosong → inline error di bawah field terkait tanpa mereset input lain, fokus otomatis diarahkan ke field error pertama.
- **Edge Case — Race Condition Stok Habis saat Checkout:** Antara waktu pelanggan menambah item ke keranjang dan menekan *Kirim Pre-Order*, barista menandai item tersebut *Habis* di Admin → API mengembalikan `409 Conflict` (`ITEM_UNAVAILABLE`) beserta daftar `productId`/`variantId` yang berubah → UI menandai item bermasalah di keranjang dan meminta pelanggan menghapus/menggantinya.
- **Edge Case — Perubahan Harga saat di Keranjang:** API selalu menghitung `subtotal_idr` menggunakan harga DB terkini (`server-authoritative pricing`), tidak pernah mempercayai harga yang dikirim client. Jika ada selisih harga sebelum submit, UI memberitahu pelanggan sebelum mengirim.
- **Edge Case — Rate Limit Terlampaui:** Pelanggan/bot mengirim submit berulang sangat cepat → API mengembalikan `429 Too Many Requests` → UI menampilkan pesan jeda sopan (*"Terlalu banyak percobaan dalam waktu singkat. Tunggu sebentar lalu coba lagi."*).

```mermaid
sequenceDiagram
    actor C as Pelanggan
    participant W as Astro Web (/pesan)
    participant A as Elysia API (/api/v1)
    participant DB as MySQL

    C->>W: Buka /pesan (isi keranjang dari localStorage)
    W->>A: POST /public/orders/preview (itemIds, variantIds)
    A->>DB: Cek status aktif, stok, & harga terkini
    DB-->>A: Data menu valid
    A-->>W: Ringkasan harga & ketersediaan terbaru
    C->>W: Isi form & klik "Kirim Pre-Order"
    W->>A: POST /public/orders (customer + items)
    A->>A: Validasi Zod & cek rate limit
    alt Produk/Varian baru saja habis atau nonaktif
        A-->>W: 409 Conflict (ITEM_UNAVAILABLE)
        W-->>C: Tandai item habis di keranjang
    else Valid & tersedia
        A->>DB: Transaction: INSERT orders + order_items
        DB-->>A: order_code (CHK-...)
        A-->>W: 201 Created + ringkasan pesanan + link WA
        W->>W: Kosongkan localStorage cart
        W-->>C: Tampil Konfirmasi Kode Pesanan & tombol WA
    end
```

---

## 3. Alur Admin 1: Autentikasi & Proteksi Sesi

### Skenario & Edge Cases
- **Happy Path:** Staf membuka `/admin` → Astro middleware tidak menemukan cookie sesi valid → redirect ke `/admin/login?next=/admin` → staf isi email & password → API verifikasi Argon2id (`Bun.password.verify`), buat session di `admin_sessions`, set cookie `chikopi_session` (`HttpOnly; SameSite=Lax; Secure`) → redirect ke `/admin`.
- **Auth Error:** Password salah atau email tidak ditemukan → pesan error generik *"Email atau kata sandi salah"* (mencegah *user enumeration*). Setelah N kali gagal berturut-turut, rate limiter memblokir sementara (`429`).
- **Edge Case — Akun Dinonaktifkan Saat Masih Login:** `owner` menonaktifkan akun staf → API & service menghapus seluruh sesi staf tersebut di `admin_sessions` → pada request berikutnya staf otomatis diarahkan ke `/admin/login`.
- **Edge Case — Unauthorized Role:** Staf dengan role `staff` mencoba mengakses `/admin/settings` atau `DELETE /api/v1/admin/users/:id` → halaman/API mengembalikan `403 Forbidden` yang jelas tanpa membocorkan data.

```mermaid
flowchart TD
    A["Akses /admin/*"] --> B{"Cookie sesi ada?"}
    B -- "Tidak" --> C["Redirect ke /admin/login"]
    B -- "Ya" --> D["Astro SSR panggil GET /admin/auth/me"]
    D --> E{"Sesi valid & user aktif?"}
    E -- "Tidak (401)" --> F["Hapus cookie + Redirect ke /admin/login"]
    E -- "Ya (200)" --> G{"Role punya izin halaman?"}
    G -- "Tidak" --> H["Tampil 403 Akses Ditolak"]
    G -- "Ya" --> I["Render halaman Admin (Cache-Control: no-store)"]
```

---

## 4. Alur Admin 2: Pengelolaan Menu & Toggle Stok Cepat

### Skenario & Edge Cases
- **Happy Path (Tambah Menu + Foto):** `owner`/`editor` buka `/admin/menu/new` → isi nama, pilih kategori, tambah varian (`Hot` Rp 25.000, `Iced` Rp 28.000), pilih file JPG/PNG (≤ 5 MB) → upload ke `POST /admin/uploads` (sanitasi magic bytes + konversi WebP oleh `sharp`) → submit form ke `POST /admin/products` → tercatat di `activity_logs` → langsung muncul di `/menu` publik.
- **Quick Action (`staff` di mobile/tablet):** Buka `/admin/menu` → klik toggle `is_available` → `PATCH /admin/products/:id/availability` → optimistic/konfirmasi toast *"Es Kopi Susu ditandai Habis"*.
- **Validation Error:** Slug duplikat atau file upload bukan gambar valid → `409 Conflict` / `400 Bad Request` dengan pesan field spesifik.

---

## 5. Alur Admin 3: Memproses Pre-Order Masuk

### Skenario & Edge Cases
- **Happy Path:** Barista membuka `/admin/orders` → melihat badge jumlah `pending` → buka detail pesanan `CHK-...` → cek item & catatan (*less sugar*) → klik **"Konfirmasi Pesanan"** (`pending` → `confirmed`) → saat mulai diracik ubah ke `preparing` → saat selesai ubah ke `ready` → pelanggan mengambil & membayar di kasir → klik **"Selesai Diambil"** (`completed`).
- **Invalid State Transition:** Mencoba mengubah pesanan `completed` kembali ke `pending` → API menolak dengan `422 Unprocessable Entity` (`INVALID_STATUS_TRANSITION`).
- **Cancellation Edge Case:** Pesanan dibatalkan (`cancelled`) karena pelanggan tidak datang atau stok mendadak kosong → UI mewajibkan mengisi `cancelled_reason` minimal 5 karakter sebelum mengirim `PATCH /admin/orders/:id/status`.

```mermaid
stateDiagram-v2
    [*] --> pending: Pelanggan kirim pre-order
    pending --> confirmed: Staf konfirmasi
    pending --> cancelled: Dibatalkan (+ alasan)
    confirmed --> preparing: Barista mulai buat
    confirmed --> cancelled: Dibatalkan (+ alasan)
    preparing --> ready: Siap diambil di kasir
    preparing --> cancelled: Dibatalkan (+ alasan)
    ready --> completed: Pelanggan ambil & bayar
    ready --> cancelled: Tidak diambil / batal (+ alasan)
    completed --> [*]
    cancelled --> [*]
```
