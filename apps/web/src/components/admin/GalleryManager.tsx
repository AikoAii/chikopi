import { GALLERY_CATEGORY } from "@chikopi/shared";
import { useState } from "preact/hooks";

export interface AdminGalleryRow {
  id: number;
  title: string;
  category: string;
  imageUrl: string;
  altText: string;
  caption: string | null;
  sortOrder: number;
  isActive: boolean;
}

export interface GalleryManagerProps {
  initialItems: AdminGalleryRow[];
}

export function GalleryManager({ initialItems }: GalleryManagerProps) {
  const [items, setItems] = useState<AdminGalleryRow[]>(initialItems);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState<string>("ambiance");
  const [altText, setAltText] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  async function refresh() {
    const res = await fetch("/api/v1/admin/gallery");
    const json = await res.json();
    if (res.ok && json.success) setItems(json.data);
  }

  async function handleUpload(e: Event) {
    const file = (e.target as HTMLInputElement).files?.[0];
    if (!file) return;
    setUploading(true);
    setErrorMsg(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("folder", "gallery");
      const res = await fetch("/api/v1/admin/uploads", { method: "POST", body: fd });
      const json = await res.json();
      if (res.ok && json.success) {
        setImageUrl(json.data.url);
      } else {
        setErrorMsg(json?.error?.message ?? "Gagal mengunggah foto");
      }
    } finally {
      setUploading(false);
    }
  }

  async function handleSubmit(e: Event) {
    e.preventDefault();
    if (!imageUrl) {
      setErrorMsg("Unggah foto terlebih dahulu.");
      return;
    }
    setSaving(true);
    setErrorMsg(null);
    try {
      const res = await fetch("/api/v1/admin/gallery", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title, category, imageUrl, altText, isActive: true }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setErrorMsg(json?.error?.message ?? "Gagal menyimpan foto galeri");
        return;
      }
      setTitle("");
      setAltText("");
      setImageUrl("");
      await refresh();
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number) {
    const res = await fetch(`/api/v1/admin/gallery/${id}`, { method: "DELETE" });
    if (res.ok) await refresh();
  }

  return (
    <div class="space-y-6">
      {errorMsg && (
        <div
          role="alert"
          class="rounded-[var(--radius-md)] border border-[var(--color-status-danger)] bg-[var(--color-status-danger-bg)] p-3 text-sm text-[var(--color-status-danger-text)]"
        >
          {errorMsg}
        </div>
      )}

      <form
        onSubmit={handleSubmit}
        class="grid gap-3 rounded-[var(--radius-md)] border border-hairline bg-surface p-4 md:grid-cols-2"
      >
        <div>
          <label for="gal-title" class="block text-xs font-medium text-ink">
            Judul Foto *
          </label>
          <input
            id="gal-title"
            type="text"
            required
            value={title}
            onInput={(e) => setTitle((e.target as HTMLInputElement).value)}
            class="mt-1 min-h-[40px] w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] px-3 text-sm"
          />
        </div>
        <div>
          <label for="gal-cat" class="block text-xs font-medium text-ink">
            Kategori
          </label>
          <select
            id="gal-cat"
            value={category}
            onChange={(e) => setCategory((e.target as HTMLSelectElement).value)}
            class="mt-1 min-h-[40px] w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-surface px-3 text-sm"
          >
            {GALLERY_CATEGORY.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label for="gal-alt" class="block text-xs font-medium text-ink">
            Alt Text *
          </label>
          <input
            id="gal-alt"
            type="text"
            required
            value={altText}
            onInput={(e) => setAltText((e.target as HTMLInputElement).value)}
            class="mt-1 min-h-[40px] w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] px-3 text-sm"
          />
        </div>
        <div>
          <label for="gal-file" class="block text-xs font-medium text-ink">
            Upload Foto (WebP) *
          </label>
          <input
            id="gal-file"
            type="file"
            accept="image/jpeg,image/png,image/webp"
            disabled={uploading}
            onChange={handleUpload}
            class="mt-1 text-sm"
          />
          {imageUrl && (
            <p class="mt-1 text-xs text-[var(--color-status-success)]">Terunggah: {imageUrl}</p>
          )}
        </div>
        <div class="md:col-span-2">
          <button
            type="submit"
            disabled={saving || uploading}
            class="min-h-[40px] rounded-[var(--radius-md)] bg-accent px-5 text-sm font-semibold text-ink-inverse hover:bg-accent-hover disabled:opacity-50"
          >
            {saving ? "Menyimpan..." : "+ Tambah ke Galeri"}
          </button>
        </div>
      </form>

      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <div
            key={item.id}
            class="overflow-hidden rounded-[var(--radius-md)] border border-hairline bg-surface"
          >
            <img
              src={item.imageUrl}
              alt={item.altText}
              class="aspect-[4/3] w-full object-cover bg-subtle"
            />
            <div class="flex items-center justify-between p-3">
              <div>
                <p class="text-sm font-semibold text-ink">{item.title}</p>
                <p class="text-xs text-ink-muted">{item.category}</p>
              </div>
              <button
                type="button"
                onClick={() => handleDelete(item.id)}
                class="text-xs font-semibold text-[var(--color-status-danger)] hover:underline"
              >
                Hapus
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
