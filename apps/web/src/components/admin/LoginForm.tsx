import { useState } from "preact/hooks";
import { sanitizeAdminNextPath } from "../../lib/admin-auth.js";

export interface LoginFormProps {
  nextPath: string;
}

export function LoginForm({ nextPath }: LoginFormProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e: Event) {
    e.preventDefault();
    setErrorMsg(null);
    setLoading(true);

    try {
      const res = await fetch("/api/v1/admin/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setErrorMsg(json?.error?.message ?? "Email atau kata sandi salah");
        return;
      }

      window.location.assign(sanitizeAdminNextPath(nextPath));
    } catch {
      setErrorMsg("Gagal terhubung ke server. Coba lagi.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} class="space-y-4">
      {errorMsg && (
        <div
          role="alert"
          class="rounded-[var(--radius-md)] border border-[var(--color-status-danger)] bg-[var(--color-status-danger-bg)] p-3 text-sm text-[var(--color-status-danger-text)]"
        >
          {errorMsg}
        </div>
      )}

      <div>
        <label for="login-email" class="block text-sm font-medium text-ink">
          Email
        </label>
        <input
          id="login-email"
          type="email"
          required
          autocomplete="email"
          value={email}
          onInput={(e) => setEmail((e.target as HTMLInputElement).value)}
          class="mt-1 min-h-[44px] w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-surface px-3 text-base"
        />
      </div>

      <div>
        <label for="login-password" class="block text-sm font-medium text-ink">
          Kata Sandi
        </label>
        <input
          id="login-password"
          type="password"
          required
          autocomplete="current-password"
          value={password}
          onInput={(e) => setPassword((e.target as HTMLInputElement).value)}
          class="mt-1 min-h-[44px] w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-surface px-3 text-base"
        />
      </div>

      <button
        type="submit"
        disabled={loading}
        class="min-h-[44px] w-full rounded-[var(--radius-md)] bg-accent px-4 text-sm font-semibold text-ink-inverse hover:bg-accent-hover disabled:opacity-50"
      >
        {loading ? "Memproses..." : "Masuk ke Dashboard"}
      </button>
    </form>
  );
}
