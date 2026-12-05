import type { AdminRole } from "@chikopi/shared";
import { useState } from "preact/hooks";
import { ConfirmModal } from "../ui/ConfirmModal.js";
import { DataTable } from "../ui/DataTable.js";

export interface CategoryRow {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  sortOrder: number;
  isActive: boolean;
}

export interface CategoriesManagerProps {
  initialCategories: CategoryRow[];
  userRole: AdminRole;
}

export function CategoriesManager({ initialCategories, userRole }: CategoriesManagerProps) {
  const [items, setItems] = useState<CategoryRow[]>(initialCategories);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [sortOrder, setSortOrder] = useState(0);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<CategoryRow | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const canEdit = userRole === "owner" || userRole === "editor";
  const canDelete = userRole === "owner";

  function handleNameInput(val: string) {
    setName(val);
    if (!editingId) {
      setSlug(
        val
          .toLowerCase()
          .trim()
          .replace(/[^a-z0-9]+/g, "-")
          .replace(/^-|-$/g, ""),
      );
    }
  }

  async function refresh() {
    const res = await fetch("/api/v1/admin/categories");
    const json = await res.json();
    if (res.ok && json.success) setItems(json.data);
  }

  async function handleSubmit(e: Event) {
    e.preventDefault();
    setErrorMsg(null);
    setSaving(true);
    try {
      const url = editingId ? `/api/v1/admin/categories/${editingId}` : "/api/v1/admin/categories";
      const method = editingId ? "PATCH" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, slug, sortOrder: Number(sortOrder), isActive: true }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setErrorMsg(json?.error?.message ?? "Gagal menyimpan kategori");
        return;
      }
      setName("");
      setSlug("");
      setSortOrder(0);
      setEditingId(null);
      await refresh();
    } catch {
      setErrorMsg("Koneksi gagal.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setErrorMsg(null);
    setSaving(true);
    try {
      const res = await fetch(`/api/v1/admin/categories/${deleteTarget.id}`, { method: "DELETE" });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setErrorMsg(json?.error?.message ?? "Gagal menghapus kategori");
        setDeleteTarget(null);
        return;
      }
      setDeleteTarget(null);
      await refresh();
    } catch {
      setErrorMsg("Koneksi gagal.");
    } finally {
      setSaving(false);
    }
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

      {canEdit && (
        <form
          onSubmit={handleSubmit}
          class="grid gap-3 rounded-[var(--radius-md)] border border-hairline bg-surface p-4 md:grid-cols-4 md:items-end"
        >
          <div>
            <label for="cat-name" class="block text-xs font-medium text-ink">
              Nama Kategori
            </label>
            <input
              id="cat-name"
              type="text"
              required
              value={name}
              onInput={(e) => handleNameInput((e.target as HTMLInputElement).value)}
              class="mt-1 min-h-[40px] w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] px-3 text-sm"
            />
          </div>
          <div>
            <label for="cat-slug" class="block text-xs font-medium text-ink">
              Slug
            </label>
            <input
              id="cat-slug"
              type="text"
              required
              value={slug}
              onInput={(e) => setSlug((e.target as HTMLInputElement).value)}
              class="mt-1 min-h-[40px] w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] px-3 text-sm"
            />
          </div>
          <div>
            <label for="cat-order" class="block text-xs font-medium text-ink">
              Urutan
            </label>
            <input
              id="cat-order"
              type="number"
              value={sortOrder}
              onInput={(e) => setSortOrder(Number((e.target as HTMLInputElement).value))}
              class="mt-1 min-h-[40px] w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] px-3 text-sm"
            />
          </div>
          <div class="flex gap-2">
            <button
              type="submit"
              disabled={saving}
              class="min-h-[40px] flex-1 rounded-[var(--radius-md)] bg-accent px-4 text-sm font-semibold text-ink-inverse hover:bg-accent-hover disabled:opacity-50"
            >
              {editingId ? "Simpan" : "+ Tambah"}
            </button>
            {editingId && (
              <button
                type="button"
                onClick={() => {
                  setEditingId(null);
                  setName("");
                  setSlug("");
                  setSortOrder(0);
                }}
                class="min-h-[40px] rounded-[var(--radius-md)] border border-hairline px-3 text-sm"
              >
                Batal
              </button>
            )}
          </div>
        </form>
      )}

      <DataTable
        rows={items}
        keyExtractor={(r) => r.id}
        emptyMessage="Belum ada kategori."
        columns={[
          { key: "name", header: "Nama", render: (r) => <span class="font-medium">{r.name}</span> },
          {
            key: "slug",
            header: "Slug",
            render: (r) => <span class="font-mono text-xs">{r.slug}</span>,
          },
          { key: "sortOrder", header: "Urutan", align: "right", render: (r) => r.sortOrder },
          {
            key: "actions",
            header: "Aksi",
            align: "right",
            render: (r) => (
              <div class="flex justify-end gap-2">
                {canEdit && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(r.id);
                      setName(r.name);
                      setSlug(r.slug);
                      setSortOrder(r.sortOrder);
                    }}
                    class="text-xs font-semibold text-accent hover:underline"
                  >
                    Edit
                  </button>
                )}
                {canDelete && (
                  <button
                    type="button"
                    onClick={() => setDeleteTarget(r)}
                    class="text-xs font-semibold text-[var(--color-status-danger)] hover:underline"
                  >
                    Hapus
                  </button>
                )}
              </div>
            ),
          },
        ]}
      />

      <ConfirmModal
        open={deleteTarget !== null}
        title="Hapus Kategori"
        description={`Yakin ingin menghapus kategori "${deleteTarget?.name}"?`}
        confirmLabel="Ya, Hapus"
        danger
        loading={saving}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
