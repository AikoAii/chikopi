import { type AdminRole, PROMO_OFFER_TYPE, formatWibDateTime } from "@chikopi/shared";
import { useState } from "preact/hooks";
import { DataTable } from "../ui/DataTable.js";

export interface AdminPromoRow {
  id: number;
  title: string;
  slug: string;
  summary: string;
  promoCode: string | null;
  offerType: string;
  startsAt: string;
  endsAt: string;
  isFeatured: boolean;
  isActive: boolean;
  computedStatus: string;
}

export interface PromotionsManagerProps {
  initialPromos: AdminPromoRow[];
  userRole: AdminRole;
}

export function PromotionsManager({ initialPromos, userRole }: PromotionsManagerProps) {
  const [items, setItems] = useState<AdminPromoRow[]>(initialPromos);
  const [title, setTitle] = useState("");
  const [slug, setSlug] = useState("");
  const [summary, setSummary] = useState("");
  const [promoCode, setPromoCode] = useState("");
  const [offerType, setOfferType] = useState<string>("announcement");
  const [startsAt, setStartsAt] = useState(new Date().toISOString().slice(0, 16));
  const [endsAt, setEndsAt] = useState(
    new Date(Date.now() + 7 * 86400_000).toISOString().slice(0, 16),
  );
  const [isFeatured, setIsFeatured] = useState(true);
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const canDelete = userRole === "owner";

  async function refresh() {
    const res = await fetch("/api/v1/admin/promotions");
    const json = await res.json();
    if (res.ok && json.success) setItems(json.data);
  }

  async function handleSubmit(e: Event) {
    e.preventDefault();
    setErrorMsg(null);
    setSaving(true);
    try {
      const res = await fetch("/api/v1/admin/promotions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title,
          slug,
          summary,
          promoCode: promoCode || null,
          offerType,
          startsAt: new Date(startsAt).toISOString(),
          endsAt: new Date(endsAt).toISOString(),
          isFeatured,
          isActive: true,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setErrorMsg(json?.error?.message ?? "Gagal menyimpan promo");
        return;
      }
      setTitle("");
      setSlug("");
      setSummary("");
      setPromoCode("");
      await refresh();
    } catch {
      setErrorMsg("Koneksi gagal.");
    } finally {
      setSaving(false);
    }
  }

  async function handleDelete(id: number) {
    const res = await fetch(`/api/v1/admin/promotions/${id}`, { method: "DELETE" });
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
          <label for="promo-title" class="block text-xs font-medium text-ink">
            Judul Promo *
          </label>
          <input
            id="promo-title"
            type="text"
            required
            value={title}
            onInput={(e) => {
              const v = (e.target as HTMLInputElement).value;
              setTitle(v);
              setSlug(
                v
                  .toLowerCase()
                  .trim()
                  .replace(/[^a-z0-9]+/g, "-")
                  .replace(/^-|-$/g, ""),
              );
            }}
            class="mt-1 min-h-[40px] w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] px-3 text-sm"
          />
        </div>
        <div>
          <label for="promo-slug" class="block text-xs font-medium text-ink">
            Slug *
          </label>
          <input
            id="promo-slug"
            type="text"
            required
            value={slug}
            onInput={(e) => setSlug((e.target as HTMLInputElement).value)}
            class="mt-1 min-h-[40px] w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] px-3 font-mono text-sm"
          />
        </div>
        <div class="md:col-span-2">
          <label for="promo-summary" class="block text-xs font-medium text-ink">
            Ringkasan *
          </label>
          <input
            id="promo-summary"
            type="text"
            required
            value={summary}
            onInput={(e) => setSummary((e.target as HTMLInputElement).value)}
            class="mt-1 min-h-[40px] w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] px-3 text-sm"
          />
        </div>
        <div>
          <label for="promo-code" class="block text-xs font-medium text-ink">
            Kode Promo (opsional)
          </label>
          <input
            id="promo-code"
            type="text"
            value={promoCode}
            onInput={(e) => setPromoCode((e.target as HTMLInputElement).value)}
            class="mt-1 min-h-[40px] w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] px-3 text-sm"
          />
        </div>
        <div>
          <label for="promo-type" class="block text-xs font-medium text-ink">
            Tipe Penawaran
          </label>
          <select
            id="promo-type"
            value={offerType}
            onChange={(e) => setOfferType((e.target as HTMLSelectElement).value)}
            class="mt-1 min-h-[40px] w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-surface px-3 text-sm"
          >
            {PROMO_OFFER_TYPE.map((t) => (
              <option key={t} value={t}>
                {t}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label for="promo-start" class="block text-xs font-medium text-ink">
            Mulai
          </label>
          <input
            id="promo-start"
            type="datetime-local"
            required
            value={startsAt}
            onInput={(e) => setStartsAt((e.target as HTMLInputElement).value)}
            class="mt-1 min-h-[40px] w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] px-3 text-sm"
          />
        </div>
        <div>
          <label for="promo-end" class="block text-xs font-medium text-ink">
            Berakhir
          </label>
          <input
            id="promo-end"
            type="datetime-local"
            required
            value={endsAt}
            onInput={(e) => setEndsAt((e.target as HTMLInputElement).value)}
            class="mt-1 min-h-[40px] w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] px-3 text-sm"
          />
        </div>
        <div class="flex items-center justify-between md:col-span-2">
          <label class="flex items-center gap-2 text-sm">
            <input
              type="checkbox"
              checked={isFeatured}
              onChange={(e) => setIsFeatured((e.target as HTMLInputElement).checked)}
            />
            Tampilkan di Beranda
          </label>
          <button
            type="submit"
            disabled={saving}
            class="min-h-[40px] rounded-[var(--radius-md)] bg-accent px-5 text-sm font-semibold text-ink-inverse hover:bg-accent-hover disabled:opacity-50"
          >
            {saving ? "Menyimpan..." : "+ Buat Promo"}
          </button>
        </div>
      </form>

      <DataTable
        rows={items}
        keyExtractor={(r) => r.id}
        emptyMessage="Belum ada promo."
        columns={[
          {
            key: "title",
            header: "Judul",
            render: (r) => <span class="font-medium">{r.title}</span>,
          },
          {
            key: "status",
            header: "Status",
            render: (r) => <span class="text-xs font-semibold uppercase">{r.computedStatus}</span>,
          },
          {
            key: "window",
            header: "Berlaku s.d.",
            render: (r) => (
              <span class="text-xs text-ink-muted">{formatWibDateTime(r.endsAt)}</span>
            ),
          },
          {
            key: "actions",
            header: "Aksi",
            align: "right",
            render: (r) =>
              canDelete ? (
                <button
                  type="button"
                  onClick={() => handleDelete(r.id)}
                  class="text-xs font-semibold text-[var(--color-status-danger)] hover:underline"
                >
                  Hapus
                </button>
              ) : (
                "—"
              ),
          },
        ]}
      />
    </div>
  );
}
