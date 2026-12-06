import { type AdminRole, formatIdr } from "@chikopi/shared";
import { useState } from "preact/hooks";
import { DataTable } from "../ui/DataTable.js";

export interface AdminProductRow {
  id: number;
  categoryId: number;
  categoryName: string;
  name: string;
  slug: string;
  basePriceIdr: number;
  isAvailable: boolean;
  isFeatured: boolean;
  isActive: boolean;
}

export interface MenuManagerProps {
  initialProducts: AdminProductRow[];
  userRole: AdminRole;
}

export function MenuManager({ initialProducts, userRole }: MenuManagerProps) {
  const [items, setItems] = useState<AdminProductRow[]>(initialProducts);
  const [search, setSearch] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  const canEdit = userRole === "owner" || userRole === "editor";

  const filtered = items.filter((item) =>
    search ? item.name.toLowerCase().includes(search.toLowerCase()) : true,
  );

  async function toggleAvailability(row: AdminProductRow) {
    const nextVal = !row.isAvailable;
    setItems((prev) => prev.map((p) => (p.id === row.id ? { ...p, isAvailable: nextVal } : p)));
    const res = await fetch(`/api/v1/admin/products/${row.id}/availability`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isAvailable: nextVal }),
    });
    if (res.ok) {
      setToast(`${row.name} ditandai ${nextVal ? "Tersedia" : "Habis"}`);
      setTimeout(() => setToast(null), 3000);
    } else {
      setItems((prev) =>
        prev.map((p) => (p.id === row.id ? { ...p, isAvailable: row.isAvailable } : p)),
      );
    }
  }

  return (
    <div class="space-y-4">
      {toast && (
        <output class="block rounded-[var(--radius-md)] bg-inverse px-4 py-2.5 text-sm text-ink-inverse">
          {toast}
        </output>
      )}

      <div class="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <input
          type="search"
          placeholder="Cari menu..."
          value={search}
          onInput={(e) => setSearch((e.target as HTMLInputElement).value)}
          class="min-h-[44px] w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-surface px-3.5 text-base sm:max-w-xs sm:text-sm"
        />
        {canEdit && (
          <a
            href="/admin/menu/new"
            class="inline-flex min-h-[44px] items-center justify-center rounded-[var(--radius-md)] bg-accent px-4 text-sm font-semibold text-ink-inverse hover:bg-accent-hover"
          >
            + Tambah Menu
          </a>
        )}
      </div>

      <DataTable
        rows={filtered}
        keyExtractor={(r) => r.id}
        emptyMessage="Belum ada menu."
        columns={[
          {
            key: "name",
            header: "Menu",
            render: (r) => (
              <div>
                <p class="font-semibold text-ink">{r.name}</p>
                <p class="text-xs text-ink-secondary">{r.categoryName}</p>
              </div>
            ),
          },
          {
            key: "price",
            header: "Harga",
            align: "right",
            render: (r) => formatIdr(r.basePriceIdr),
          },
          {
            key: "availability",
            header: "Ketersediaan",
            render: (r) => (
              <button
                type="button"
                onClick={() => toggleAvailability(r)}
                class={`min-h-[36px] rounded-[var(--radius-pill)] px-3 text-xs font-semibold ${
                  r.isAvailable
                    ? "bg-[var(--color-status-success-bg)] text-[var(--color-status-success-text)]"
                    : "bg-[var(--color-status-danger-bg)] text-[var(--color-status-danger-text)]"
                }`}
              >
                {r.isAvailable ? "Tersedia" : "Habis"}
              </button>
            ),
          },
          {
            key: "actions",
            header: "Aksi",
            align: "right",
            render: (r) =>
              canEdit ? (
                <a
                  href={`/admin/menu/${r.id}`}
                  class="text-xs font-semibold text-accent hover:underline"
                >
                  Edit
                </a>
              ) : (
                <span class="text-xs text-ink-muted">View only</span>
              ),
          },
        ]}
      />
    </div>
  );
}
