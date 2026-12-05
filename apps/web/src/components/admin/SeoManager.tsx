import { useState } from "preact/hooks";
import type { SeoEntryDto } from "../../lib/public-api.js";

export interface SeoManagerProps {
  initialEntries: SeoEntryDto[];
}

export function SeoManager({ initialEntries }: SeoManagerProps) {
  const [entries, setEntries] = useState<SeoEntryDto[]>(initialEntries);
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  async function saveEntry(entry: SeoEntryDto) {
    setSavingKey(entry.pageKey);
    setMsg(null);
    try {
      const res = await fetch(`/api/v1/admin/seo/${entry.pageKey}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          metaTitle: entry.metaTitle,
          metaDescription: entry.metaDescription,
          ogImageUrl: entry.ogImageUrl || null,
          canonicalUrl: entry.canonicalUrl || null,
          noIndex: entry.noIndex,
        }),
      });
      if (res.ok) {
        setMsg(`SEO halaman "${entry.pageKey}" berhasil diperbarui.`);
      } else {
        setMsg(`Gagal menyimpan SEO "${entry.pageKey}".`);
      }
    } finally {
      setSavingKey(null);
    }
  }

  return (
    <div class="max-w-3xl space-y-6">
      {msg && (
        <output class="block rounded-[var(--radius-md)] bg-inverse px-4 py-2.5 text-sm text-ink-inverse">
          {msg}
        </output>
      )}

      {entries.map((entry) => (
        <div
          key={entry.pageKey}
          class="space-y-3 rounded-[var(--radius-md)] border border-hairline bg-surface p-5"
        >
          <div class="flex items-center justify-between">
            <h2 class="font-mono text-sm font-semibold text-accent">/{entry.pageKey}</h2>
            <label class="flex items-center gap-2 text-xs">
              <input
                type="checkbox"
                checked={entry.noIndex}
                onChange={(e) => {
                  const checked = (e.target as HTMLInputElement).checked;
                  setEntries((prev) =>
                    prev.map((p) => (p.pageKey === entry.pageKey ? { ...p, noIndex: checked } : p)),
                  );
                }}
              />
              noindex
            </label>
          </div>

          <div>
            <div class="flex justify-between text-xs">
              <span class="font-medium text-ink">Meta Title (ideal 50–60 karakter)</span>
              <span class="tabular-nums text-ink-muted">{entry.metaTitle.length}/160</span>
            </div>
            <input
              type="text"
              value={entry.metaTitle}
              onInput={(e) => {
                const val = (e.target as HTMLInputElement).value;
                setEntries((prev) =>
                  prev.map((p) => (p.pageKey === entry.pageKey ? { ...p, metaTitle: val } : p)),
                );
              }}
              class="mt-1 min-h-[38px] w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] px-3 text-sm"
            />
          </div>

          <div>
            <div class="flex justify-between text-xs">
              <span class="font-medium text-ink">Meta Description (ideal 120–160 karakter)</span>
              <span class="tabular-nums text-ink-muted">{entry.metaDescription.length}/320</span>
            </div>
            <textarea
              rows={2}
              value={entry.metaDescription}
              onInput={(e) => {
                const val = (e.target as HTMLTextAreaElement).value;
                setEntries((prev) =>
                  prev.map((p) =>
                    p.pageKey === entry.pageKey ? { ...p, metaDescription: val } : p,
                  ),
                );
              }}
              class="mt-1 w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] p-3 text-sm"
            />
          </div>

          <button
            type="button"
            disabled={savingKey === entry.pageKey}
            onClick={() => saveEntry(entry)}
            class="min-h-[38px] rounded-[var(--radius-md)] bg-accent px-4 text-xs font-semibold text-ink-inverse hover:bg-accent-hover disabled:opacity-50"
          >
            {savingKey === entry.pageKey ? "Menyimpan..." : "Simpan SEO"}
          </button>
        </div>
      ))}
    </div>
  );
}
