import { ADMIN_ROLE, type AdminRole } from "@chikopi/shared";
import { useState } from "preact/hooks";
import { DataTable } from "../ui/DataTable.js";

export interface AdminUserRow {
  id: number;
  name: string;
  email: string;
  role: AdminRole;
  isActive: boolean;
}

export interface UsersManagerProps {
  initialUsers: AdminUserRow[];
}

export function UsersManager({ initialUsers }: UsersManagerProps) {
  const [users, setUsers] = useState<AdminUserRow[]>(initialUsers);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [role, setRole] = useState<AdminRole>("staff");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  async function refresh() {
    const res = await fetch("/api/v1/admin/users");
    const json = await res.json();
    if (res.ok && json.success) setUsers(json.data);
  }

  async function handleCreate(e: Event) {
    e.preventDefault();
    setErrorMsg(null);
    setSaving(true);
    try {
      const res = await fetch("/api/v1/admin/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, email, password, role }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setErrorMsg(json?.error?.message ?? "Gagal membuat akun");
        return;
      }
      setName("");
      setEmail("");
      setPassword("");
      await refresh();
    } finally {
      setSaving(false);
    }
  }

  async function toggleActive(user: AdminUserRow) {
    setErrorMsg(null);
    const res = await fetch(`/api/v1/admin/users/${user.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ isActive: !user.isActive }),
    });
    const json = await res.json();
    if (!res.ok || !json.success) {
      setErrorMsg(json?.error?.message ?? "Gagal memperbarui akun");
      return;
    }
    await refresh();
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
        onSubmit={handleCreate}
        class="grid gap-3 rounded-[var(--radius-md)] border border-hairline bg-surface p-4 md:grid-cols-5 md:items-end"
      >
        <div>
          <label for="u-name" class="block text-xs font-medium text-ink">
            Nama *
          </label>
          <input
            id="u-name"
            type="text"
            required
            value={name}
            onInput={(e) => setName((e.target as HTMLInputElement).value)}
            class="mt-1 min-h-[40px] w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] px-3 text-sm"
          />
        </div>
        <div>
          <label for="u-email" class="block text-xs font-medium text-ink">
            Email *
          </label>
          <input
            id="u-email"
            type="email"
            required
            value={email}
            onInput={(e) => setEmail((e.target as HTMLInputElement).value)}
            class="mt-1 min-h-[40px] w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] px-3 text-sm"
          />
        </div>
        <div>
          <label for="u-pw" class="block text-xs font-medium text-ink">
            Kata Sandi (min. 10) *
          </label>
          <input
            id="u-pw"
            type="password"
            required
            minLength={10}
            value={password}
            onInput={(e) => setPassword((e.target as HTMLInputElement).value)}
            class="mt-1 min-h-[40px] w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] px-3 text-sm"
          />
        </div>
        <div>
          <label for="u-role" class="block text-xs font-medium text-ink">
            Role
          </label>
          <select
            id="u-role"
            value={role}
            onChange={(e) => setRole((e.target as HTMLSelectElement).value as AdminRole)}
            class="mt-1 min-h-[40px] w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-surface px-3 text-sm"
          >
            {ADMIN_ROLE.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>
        <button
          type="submit"
          disabled={saving}
          class="min-h-[40px] rounded-[var(--radius-md)] bg-accent px-4 text-sm font-semibold text-ink-inverse hover:bg-accent-hover disabled:opacity-50"
        >
          {saving ? "Menyimpan..." : "+ Tambah Staf"}
        </button>
      </form>

      <DataTable
        rows={users}
        keyExtractor={(u) => u.id}
        columns={[
          { key: "name", header: "Nama", render: (u) => <span class="font-medium">{u.name}</span> },
          { key: "email", header: "Email", render: (u) => u.email },
          {
            key: "role",
            header: "Role",
            render: (u) => <span class="text-xs font-semibold uppercase">{u.role}</span>,
          },
          {
            key: "status",
            header: "Status",
            align: "right",
            render: (u) => (
              <button
                type="button"
                onClick={() => toggleActive(u)}
                class={`rounded-[var(--radius-pill)] px-3 py-1 text-xs font-semibold ${
                  u.isActive
                    ? "bg-[var(--color-status-success-bg)] text-[var(--color-status-success-text)]"
                    : "bg-[var(--color-status-danger-bg)] text-[var(--color-status-danger-text)]"
                }`}
              >
                {u.isActive ? "Aktif" : "Nonaktif"}
              </button>
            ),
          },
        ]}
      />
    </div>
  );
}
