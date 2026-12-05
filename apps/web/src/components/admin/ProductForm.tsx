import { useState } from "preact/hooks";
import type { CategoryRow } from "./CategoriesManager.js";

export interface ProductVariantForm {
  name: string;
  priceIdr: number;
  isDefault: boolean;
  isAvailable: boolean;
  sortOrder: number;
}

export interface ProductImageForm {
  imageUrl: string;
  altText: string;
  isPrimary: boolean;
  sortOrder: number;
}

export interface ProductFormInitial {
  id?: number;
  categoryId: number;
  name: string;
  slug: string;
  shortDescription: string;
  description: string | null;
  allergenInfo: string | null;
  basePriceIdr: number;
  isAvailable: boolean;
  isFeatured: boolean;
  isActive: boolean;
  metaTitle: string | null;
  metaDescription: string | null;
  variants: ProductVariantForm[];
  images: ProductImageForm[];
}

export interface ProductFormProps {
  categories: CategoryRow[];
  initial?: ProductFormInitial;
}

export function ProductForm({ categories, initial }: ProductFormProps) {
  const isEdit = Boolean(initial?.id);
  const [categoryId, setCategoryId] = useState(initial?.categoryId ?? categories[0]?.id ?? 0);
  const [name, setName] = useState(initial?.name ?? "");
  const [slug, setSlug] = useState(initial?.slug ?? "");
  const [shortDescription, setShortDescription] = useState(initial?.shortDescription ?? "");
  const [description, setDescription] = useState(initial?.description ?? "");
  const [allergenInfo, setAllergenInfo] = useState(initial?.allergenInfo ?? "");
  const [basePriceIdr, setBasePriceIdr] = useState(initial?.basePriceIdr ?? 25000);
  const [isAvailable, setIsAvailable] = useState(initial?.isAvailable ?? true);
  const [isFeatured, setIsFeatured] = useState(initial?.isFeatured ?? false);
  const [isActive, setIsActive] = useState(initial?.isActive ?? true);
  const [variants, setVariants] = useState<ProductVariantForm[]>(initial?.variants ?? []);
  const [images, setImages] = useState<ProductImageForm[]>(initial?.images ?? []);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  function handleNameInput(val: string) {
    setName(val);
    if (!isEdit) {
      setSlug(
        val
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, ""),
      );
    }
  }

  async function handleFileUpload(e: Event) {
    const input = e.target as HTMLInputElement;
    const file = input.files?.[0];
    if (!file) return;

    setUploading(true);
    setErrorMsg(null);
    try {
      const formData = new FormData();
      formData.append("file", file);
      formData.append("folder", "products");

      const res = await fetch("/api/v1/admin/uploads", {
        method: "POST",
        body: formData,
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setErrorMsg(json?.error?.message ?? "Gagal mengunggah gambar");
        return;
      }

      setImages((prev) => [
        ...prev,
        {
          imageUrl: json.data.url,
          altText: name || "Foto menu ChiKopi",
          isPrimary: prev.length === 0,
          sortOrder: prev.length,
        },
      ]);
    } catch {
      setErrorMsg("Gagal mengunggah gambar.");
    } finally {
      setUploading(false);
      input.value = "";
    }
  }

  async function handleSubmit(e: Event) {
    e.preventDefault();
    setErrorMsg(null);
    setSaving(true);
    try {
      const url = isEdit ? `/api/v1/admin/products/${initial?.id}` : "/api/v1/admin/products";
      const method = isEdit ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          categoryId: Number(categoryId),
          name,
          slug,
          shortDescription,
          description: description || null,
          allergenInfo: allergenInfo || null,
          basePriceIdr: Number(basePriceIdr),
          isAvailable,
          isFeatured,
          isActive,
          variants,
          images,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setErrorMsg(json?.error?.message ?? "Gagal menyimpan produk");
        return;
      }
      window.location.assign("/admin/menu");
    } catch {
      setErrorMsg("Koneksi gagal.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} class="max-w-3xl space-y-6">
      {errorMsg && (
        <div
          role="alert"
          class="rounded-[var(--radius-md)] border border-[var(--color-status-danger)] bg-[var(--color-status-danger-bg)] p-3 text-sm text-[var(--color-status-danger-text)]"
        >
          {errorMsg}
        </div>
      )}

      <div class="grid gap-4 rounded-[var(--radius-md)] border border-hairline bg-surface p-5 md:grid-cols-2">
        <div>
          <label for="prod-name" class="block text-sm font-medium text-ink">
            Nama Menu *
          </label>
          <input
            id="prod-name"
            type="text"
            required
            value={name}
            onInput={(e) => handleNameInput((e.target as HTMLInputElement).value)}
            class="mt-1 min-h-[42px] w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] px-3 text-sm"
          />
        </div>
        <div>
          <label for="prod-slug" class="block text-sm font-medium text-ink">
            Slug *
          </label>
          <input
            id="prod-slug"
            type="text"
            required
            value={slug}
            onInput={(e) => setSlug((e.target as HTMLInputElement).value)}
            class="mt-1 min-h-[42px] w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] px-3 text-sm font-mono"
          />
        </div>
        <div>
          <label for="prod-cat" class="block text-sm font-medium text-ink">
            Kategori *
          </label>
          <select
            id="prod-cat"
            value={categoryId}
            onChange={(e) => setCategoryId(Number((e.target as HTMLSelectElement).value))}
            class="mt-1 min-h-[42px] w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-surface px-3 text-sm"
          >
            {categories.map((c) => (
              <option key={c.id} value={c.id}>
                {c.name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label for="prod-price" class="block text-sm font-medium text-ink">
            Harga Dasar (IDR) *
          </label>
          <input
            id="prod-price"
            type="number"
            min={0}
            required
            value={basePriceIdr}
            onInput={(e) => setBasePriceIdr(Number((e.target as HTMLInputElement).value))}
            class="mt-1 min-h-[42px] w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] px-3 text-sm tabular-nums"
          />
        </div>
        <div class="md:col-span-2">
          <label for="prod-short" class="block text-sm font-medium text-ink">
            Deskripsi Singkat *
          </label>
          <input
            id="prod-short"
            type="text"
            required
            maxlength={240}
            value={shortDescription}
            onInput={(e) => setShortDescription((e.target as HTMLInputElement).value)}
            class="mt-1 min-h-[42px] w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] px-3 text-sm"
          />
        </div>
        <div class="md:col-span-2">
          <label for="prod-desc" class="block text-sm font-medium text-ink">
            Deskripsi Lengkap
          </label>
          <textarea
            id="prod-desc"
            rows={3}
            value={description}
            onInput={(e) => setDescription((e.target as HTMLTextAreaElement).value)}
            class="mt-1 w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] p-3 text-sm"
          />
        </div>
        <div class="md:col-span-2">
          <label for="prod-allergen" class="block text-sm font-medium text-ink">
            Info Alergen
          </label>
          <input
            id="prod-allergen"
            type="text"
            value={allergenInfo}
            onInput={(e) => setAllergenInfo((e.target as HTMLInputElement).value)}
            class="mt-1 min-h-[42px] w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] px-3 text-sm"
          />
        </div>
        <div class="flex flex-wrap gap-6 md:col-span-2">
          <label class="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={isAvailable}
              onChange={(e) => setIsAvailable((e.target as HTMLInputElement).checked)}
            />{" "}
            Tersedia
          </label>
          <label class="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured((e.target as HTMLInputElement).checked)}
            />{" "}
            Signature / Unggulan
          </label>
          <label class="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive((e.target as HTMLInputElement).checked)}
            />{" "}
            Aktif di Publik
          </label>
        </div>
      </div>

      {/* Variants */}
      <div class="space-y-3 rounded-[var(--radius-md)] border border-hairline bg-surface p-5">
        <div class="flex items-center justify-between">
          <h2 class="font-display text-lg font-semibold text-ink">Varian Harga (Opsional)</h2>
          <button
            type="button"
            onClick={() =>
              setVariants((v) => [
                ...v,
                {
                  name: "",
                  priceIdr: basePriceIdr,
                  isDefault: v.length === 0,
                  isAvailable: true,
                  sortOrder: v.length,
                },
              ])
            }
            class="text-xs font-semibold text-accent hover:underline"
          >
            + Tambah Varian
          </button>
        </div>
        {variants.map((v, idx) => (
          <div key={`${v.sortOrder}-${idx}`} class="grid gap-2 sm:grid-cols-4 sm:items-center">
            <input
              type="text"
              placeholder="Nama (mis. Hot / Iced)"
              value={v.name}
              onInput={(e) =>
                setVariants((prev) =>
                  prev.map((item, i) =>
                    i === idx ? { ...item, name: (e.target as HTMLInputElement).value } : item,
                  ),
                )
              }
              class="min-h-[38px] rounded-[var(--radius-md)] border border-[var(--color-border-strong)] px-3 text-sm"
            />
            <input
              type="number"
              min={0}
              placeholder="Harga IDR"
              value={v.priceIdr}
              onInput={(e) =>
                setVariants((prev) =>
                  prev.map((item, i) =>
                    i === idx
                      ? { ...item, priceIdr: Number((e.target as HTMLInputElement).value) }
                      : item,
                  ),
                )
              }
              class="min-h-[38px] rounded-[var(--radius-md)] border border-[var(--color-border-strong)] px-3 text-sm tabular-nums"
            />
            <label class="flex items-center gap-1.5 text-xs">
              <input
                type="checkbox"
                checked={v.isDefault}
                onChange={(e) =>
                  setVariants((prev) =>
                    prev.map((item, i) => ({
                      ...item,
                      isDefault: i === idx ? (e.target as HTMLInputElement).checked : false,
                    })),
                  )
                }
              />{" "}
              Default
            </label>
            <button
              type="button"
              onClick={() => setVariants((prev) => prev.filter((_, i) => i !== idx))}
              class="text-left text-xs font-semibold text-[var(--color-status-danger)] hover:underline"
            >
              Hapus
            </button>
          </div>
        ))}
      </div>

      {/* Images */}
      <div class="space-y-3 rounded-[var(--radius-md)] border border-hairline bg-surface p-5">
        <h2 class="font-display text-lg font-semibold text-ink">Foto Produk</h2>
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          disabled={uploading}
          onChange={handleFileUpload}
          class="text-sm"
        />
        {uploading && <p class="text-xs text-ink-secondary">Mengunggah & mengonversi ke WebP...</p>}
        <div class="grid gap-3 sm:grid-cols-2">
          {images.map((img, idx) => (
            <div
              key={img.imageUrl}
              class="flex items-start gap-3 rounded-[var(--radius-md)] border border-hairline p-2.5"
            >
              <img
                src={img.imageUrl}
                alt={img.altText}
                class="h-16 w-16 rounded object-cover bg-subtle"
              />
              <div class="min-w-0 flex-1 space-y-1.5">
                <input
                  type="text"
                  required
                  placeholder="Alt text wajib"
                  value={img.altText}
                  onInput={(e) =>
                    setImages((prev) =>
                      prev.map((item, i) =>
                        i === idx
                          ? { ...item, altText: (e.target as HTMLInputElement).value }
                          : item,
                      ),
                    )
                  }
                  class="w-full rounded border border-hairline px-2 py-1 text-xs"
                />
                <button
                  type="button"
                  onClick={() => setImages((prev) => prev.filter((_, i) => i !== idx))}
                  class="text-xs text-[var(--color-status-danger)] hover:underline"
                >
                  Hapus
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div class="flex gap-3">
        <button
          type="submit"
          disabled={saving}
          class="min-h-[44px] rounded-[var(--radius-md)] bg-accent px-6 text-sm font-semibold text-ink-inverse hover:bg-accent-hover disabled:opacity-50"
        >
          {saving ? "Menyimpan..." : "Simpan Produk"}
        </button>
        <a
          href="/admin/menu"
          class="inline-flex min-h-[44px] items-center rounded-[var(--radius-md)] border border-hairline px-4 text-sm font-medium text-ink"
        >
          Batal
        </a>
      </div>
    </form>
  );
}
