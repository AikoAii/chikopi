import { useState } from "preact/hooks";
import type { BusinessSettingsDto, OperatingHour } from "../../lib/public-api.js";

export interface SettingsManagerProps {
  initialSettings: BusinessSettingsDto;
}

export function SettingsManager({ initialSettings }: SettingsManagerProps) {
  const [form, setForm] = useState<BusinessSettingsDto>(initialSettings);
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState<{ tone: "success" | "error"; text: string } | null>(null);

  function updateHour(idx: number, patch: Partial<OperatingHour>) {
    setForm((prev) => ({
      ...prev,
      operatingHoursJson: prev.operatingHoursJson.map((h, i) =>
        i === idx ? { ...h, ...patch } : h,
      ),
    }));
  }

  async function handleSubmit(e: Event) {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      const res = await fetch("/api/v1/admin/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setMsg({ tone: "error", text: json?.error?.message ?? "Gagal menyimpan pengaturan" });
        return;
      }
      setForm(json.data);
      setMsg({ tone: "success", text: "Pengaturan bisnis berhasil disimpan." });
    } catch {
      setMsg({ tone: "error", text: "Koneksi gagal." });
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} class="max-w-3xl space-y-6">
      {msg && (
        <output
          class={`block rounded-[var(--radius-md)] p-3 text-sm ${
            msg.tone === "error"
              ? "bg-[var(--color-status-danger-bg)] text-[var(--color-status-danger-text)]"
              : "bg-[var(--color-status-success-bg)] text-[var(--color-status-success-text)]"
          }`}
        >
          {msg.text}
        </output>
      )}

      <div class="grid gap-4 rounded-[var(--radius-md)] border border-hairline bg-surface p-5 md:grid-cols-2">
        <div>
          <label for="set-name" class="block text-xs font-medium text-ink">
            Nama Café *
          </label>
          <input
            id="set-name"
            type="text"
            required
            value={form.cafeName}
            onInput={(e) => setForm({ ...form, cafeName: (e.target as HTMLInputElement).value })}
            class="mt-1 min-h-[40px] w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] px-3 text-sm"
          />
        </div>
        <div>
          <label for="set-wa" class="block text-xs font-medium text-ink">
            WhatsApp (628...) *
          </label>
          <input
            id="set-wa"
            type="text"
            required
            value={form.whatsappNumber}
            onInput={(e) =>
              setForm({ ...form, whatsappNumber: (e.target as HTMLInputElement).value })
            }
            class="mt-1 min-h-[40px] w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] px-3 text-sm"
          />
        </div>
        <div class="md:col-span-2">
          <label for="set-addr" class="block text-xs font-medium text-ink">
            Alamat Lengkap *
          </label>
          <input
            id="set-addr"
            type="text"
            required
            value={form.address}
            onInput={(e) => setForm({ ...form, address: (e.target as HTMLInputElement).value })}
            class="mt-1 min-h-[40px] w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] px-3 text-sm"
          />
        </div>
        <div class="md:col-span-2">
          <label for="set-maps" class="block text-xs font-medium text-ink">
            URL Google Maps
          </label>
          <input
            id="set-maps"
            type="url"
            value={form.googleMapsUrl ?? ""}
            onInput={(e) =>
              setForm({ ...form, googleMapsUrl: (e.target as HTMLInputElement).value || null })
            }
            class="mt-1 min-h-[40px] w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] px-3 text-sm"
          />
        </div>
        <div class="md:col-span-2">
          <label for="set-holiday" class="block text-xs font-medium text-ink">
            Pengumuman Libur / Jam Khusus
          </label>
          <input
            id="set-holiday"
            type="text"
            value={form.holidayNotice ?? ""}
            onInput={(e) =>
              setForm({ ...form, holidayNotice: (e.target as HTMLInputElement).value || null })
            }
            class="mt-1 min-h-[40px] w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] px-3 text-sm"
          />
        </div>
        <div class="md:col-span-2">
          <label class="flex items-center gap-2 text-sm font-medium text-ink">
            <input
              type="checkbox"
              checked={form.preorderEnabled}
              onChange={(e) =>
                setForm({ ...form, preorderEnabled: (e.target as HTMLInputElement).checked })
              }
            />
            Aktifkan Fitur Pre-Order Online di Website Publik
          </label>
        </div>
      </div>

      <div class="space-y-3 rounded-[var(--radius-md)] border border-hairline bg-surface p-5">
        <h2 class="font-display text-lg font-semibold text-ink">Jam Operasional (WIB)</h2>
        <div class="divide-y divide-hairline">
          {form.operatingHoursJson.map((h, idx) => (
            <div key={h.day} class="grid items-center gap-3 py-2.5 sm:grid-cols-4">
              <span class="text-sm font-medium text-ink">{h.day}</span>
              <label class="flex items-center gap-2 text-xs">
                <input
                  type="checkbox"
                  checked={h.isOpen}
                  onChange={(e) =>
                    updateHour(idx, { isOpen: (e.target as HTMLInputElement).checked })
                  }
                />
                Buka
              </label>
              <input
                type="time"
                value={h.openTime}
                disabled={!h.isOpen}
                onInput={(e) => updateHour(idx, { openTime: (e.target as HTMLInputElement).value })}
                class="min-h-[36px] rounded border border-hairline px-2 text-sm disabled:opacity-40"
              />
              <input
                type="time"
                value={h.closeTime}
                disabled={!h.isOpen}
                onInput={(e) =>
                  updateHour(idx, { closeTime: (e.target as HTMLInputElement).value })
                }
                class="min-h-[36px] rounded border border-hairline px-2 text-sm disabled:opacity-40"
              />
            </div>
          ))}
        </div>
      </div>

      <button
        type="submit"
        disabled={saving}
        class="min-h-[44px] rounded-[var(--radius-md)] bg-accent px-6 text-sm font-semibold text-ink-inverse hover:bg-accent-hover disabled:opacity-50"
      >
        {saving ? "Menyimpan..." : "Simpan Pengaturan"}
      </button>
    </form>
  );
}
