import { useState } from "preact/hooks";

export function ProfilePanel() {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [msg, setMsg] = useState<{ tone: "success" | "error"; text: string } | null>(null);
  const [loading, setLoading] = useState(false);

  async function handlePasswordSubmit(e: Event) {
    e.preventDefault();
    setMsg(null);
    setLoading(true);
    try {
      const res = await fetch("/api/v1/admin/auth/password", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ currentPassword, newPassword }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setMsg({ tone: "error", text: json?.error?.message ?? "Gagal mengubah kata sandi" });
        return;
      }
      setCurrentPassword("");
      setNewPassword("");
      setMsg({ tone: "success", text: "Kata sandi berhasil diperbarui." });
    } catch {
      setMsg({ tone: "error", text: "Koneksi gagal." });
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/v1/admin/auth/logout", { method: "POST" });
    window.location.assign("/admin/login");
  }

  return (
    <div class="max-w-md space-y-6">
      <form
        onSubmit={handlePasswordSubmit}
        class="space-y-4 rounded-[var(--radius-md)] border border-hairline bg-surface p-5"
      >
        <h2 class="font-display text-lg font-semibold text-ink">Ubah Kata Sandi</h2>
        {msg && (
          <div
            role={msg.tone === "error" ? "alert" : "status"}
            class={`rounded-[var(--radius-md)] p-3 text-sm ${
              msg.tone === "error"
                ? "bg-[var(--color-status-danger-bg)] text-[var(--color-status-danger-text)]"
                : "bg-[var(--color-status-success-bg)] text-[var(--color-status-success-text)]"
            }`}
          >
            {msg.text}
          </div>
        )}
        <div>
          <label for="cur-pw" class="block text-sm font-medium text-ink">
            Kata Sandi Saat Ini
          </label>
          <input
            id="cur-pw"
            type="password"
            required
            value={currentPassword}
            onInput={(e) => setCurrentPassword((e.target as HTMLInputElement).value)}
            class="mt-1 min-h-[44px] w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] px-3 text-base"
          />
        </div>
        <div>
          <label for="new-pw" class="block text-sm font-medium text-ink">
            Kata Sandi Baru (min. 10 karakter)
          </label>
          <input
            id="new-pw"
            type="password"
            required
            minLength={10}
            value={newPassword}
            onInput={(e) => setNewPassword((e.target as HTMLInputElement).value)}
            class="mt-1 min-h-[44px] w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] px-3 text-base"
          />
        </div>
        <button
          type="submit"
          disabled={loading}
          class="min-h-[44px] rounded-[var(--radius-md)] bg-accent px-4 text-sm font-semibold text-ink-inverse hover:bg-accent-hover disabled:opacity-50"
        >
          {loading ? "Menyimpan..." : "Simpan Kata Sandi"}
        </button>
      </form>

      <div class="rounded-[var(--radius-md)] border border-hairline bg-surface p-5">
        <h2 class="font-display text-lg font-semibold text-ink">Sesi</h2>
        <p class="mt-1 text-xs text-ink-secondary">Keluar dari sesi admin pada perangkat ini.</p>
        <button
          type="button"
          onClick={handleLogout}
          class="mt-4 min-h-[44px] rounded-[var(--radius-md)] border border-[var(--color-status-danger)] px-4 text-sm font-semibold text-[var(--color-status-danger)] hover:bg-[var(--color-status-danger-bg)]"
        >
          Keluar (Logout)
        </button>
      </div>
    </div>
  );
}
