import {
  type AdminRole,
  ORDER_STATUS_TRANSITIONS,
  type OrderStatus,
  formatIdr,
  formatWibDateTime,
} from "@chikopi/shared";
import { useState } from "preact/hooks";

export interface OrderDetailDto {
  id: number;
  orderCode: string;
  customerName: string;
  customerPhone: string;
  pickupTimePreference: string | null;
  customerNotes: string | null;
  status: OrderStatus;
  totalItems: number;
  subtotalIdr: number;
  internalNotes: string | null;
  cancelledReason: string | null;
  createdAt: string;
  items: Array<{
    id: number;
    productNameSnapshot: string;
    variantNameSnapshot: string | null;
    unitPriceIdr: number;
    quantity: number;
    lineTotalIdr: number;
    itemNotes: string | null;
  }>;
}

export interface OrderDetailPanelProps {
  initialOrder: OrderDetailDto;
  userRole: AdminRole;
}

export function OrderDetailPanel({ initialOrder, userRole }: OrderDetailPanelProps) {
  const [order, setOrder] = useState<OrderDetailDto>(initialOrder);
  const [internalNotes, setInternalNotes] = useState(initialOrder.internalNotes ?? "");
  const [cancelReason, setCancelReason] = useState("");
  const [showCancelBox, setShowCancelBox] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const canMutate = userRole === "owner" || userRole === "staff";
  const nextStatuses = ORDER_STATUS_TRANSITIONS[order.status] ?? [];
  const forwardStatuses = nextStatuses.filter((s) => s !== "cancelled");
  const canCancel = nextStatuses.includes("cancelled");

  async function changeStatus(nextStatus: OrderStatus, reason?: string) {
    setErrorMsg(null);
    setSaving(true);
    try {
      const res = await fetch(`/api/v1/admin/orders/${order.id}/status`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: nextStatus,
          ...(reason ? { cancelledReason: reason } : {}),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        setErrorMsg(json?.error?.message ?? "Gagal mengubah status pesanan");
        return;
      }
      setOrder(json.data);
      setShowCancelBox(false);
    } catch {
      setErrorMsg("Koneksi gagal.");
    } finally {
      setSaving(false);
    }
  }

  async function saveNotes(e: Event) {
    e.preventDefault();
    setSaving(true);
    setErrorMsg(null);
    try {
      const res = await fetch(`/api/v1/admin/orders/${order.id}/notes`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ internalNotes: internalNotes || null }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        setOrder(json.data);
      } else {
        setErrorMsg(json?.error?.message ?? "Gagal menyimpan catatan");
      }
    } finally {
      setSaving(false);
    }
  }

  return (
    <div class="max-w-3xl space-y-6">
      {errorMsg && (
        <div
          role="alert"
          class="rounded-[var(--radius-md)] border border-[var(--color-status-danger)] bg-[var(--color-status-danger-bg)] p-3 text-sm text-[var(--color-status-danger-text)]"
        >
          {errorMsg}
        </div>
      )}

      <div class="flex flex-wrap items-center justify-between gap-4 rounded-[var(--radius-md)] border border-hairline bg-surface p-5">
        <div>
          <p class="font-mono text-xl font-bold text-ink">{order.orderCode}</p>
          <p class="mt-1 text-xs text-ink-muted">{formatWibDateTime(order.createdAt)}</p>
        </div>
        <div class="flex items-center gap-3">
          <span class="rounded-[var(--radius-pill)] bg-subtle px-3 py-1 text-xs font-semibold uppercase text-ink">
            {order.status}
          </span>
          <a
            href={`https://wa.me/${order.customerPhone}`}
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex min-h-[38px] items-center rounded-[var(--radius-md)] border border-[var(--color-border-strong)] px-3 text-xs font-semibold text-ink hover:bg-subtle"
          >
            Chat WhatsApp ↗
          </a>
        </div>
      </div>

      {/* Customer & Pickup Info */}
      <div class="grid gap-4 rounded-[var(--radius-md)] border border-hairline bg-surface p-5 sm:grid-cols-2">
        <div>
          <p class="text-xs text-ink-muted">Pemesan</p>
          <p class="font-semibold text-ink">{order.customerName}</p>
          <p class="text-sm text-ink-secondary">{order.customerPhone}</p>
        </div>
        <div>
          <p class="text-xs text-ink-muted">Perkiraan Ambil</p>
          <p class="font-medium text-ink">{order.pickupTimePreference ?? "—"}</p>
          {order.customerNotes && (
            <p class="mt-1 text-xs text-ink-secondary">Catatan: {order.customerNotes}</p>
          )}
        </div>
      </div>

      {/* Items */}
      <div class="rounded-[var(--radius-md)] border border-hairline bg-surface p-5">
        <h2 class="font-display text-lg font-semibold text-ink">Rincian Item</h2>
        <div class="mt-3 divide-y divide-hairline text-sm">
          {order.items.map((item) => (
            <div key={item.id} class="flex items-start justify-between gap-4 py-3">
              <div>
                <p class="font-medium text-ink">
                  {item.quantity}x {item.productNameSnapshot}
                  {item.variantNameSnapshot ? ` (${item.variantNameSnapshot})` : ""}
                </p>
                {item.itemNotes && <p class="text-xs text-ink-muted">Catatan: {item.itemNotes}</p>}
              </div>
              <span class="tabular-nums font-semibold text-ink">
                {formatIdr(item.lineTotalIdr)}
              </span>
            </div>
          ))}
        </div>
        <div class="mt-3 flex justify-between border-t border-hairline pt-3 text-base font-semibold text-ink">
          <span>Total ({order.totalItems} item)</span>
          <span class="tabular-nums">{formatIdr(order.subtotalIdr)}</span>
        </div>
      </div>

      {/* Status Transitions */}
      {canMutate && nextStatuses.length > 0 && (
        <div class="space-y-3 rounded-[var(--radius-md)] border border-hairline bg-surface p-5">
          <h2 class="font-display text-lg font-semibold text-ink">Proses Pesanan</h2>
          <div class="flex flex-wrap gap-3">
            {forwardStatuses.map((st) => (
              <button
                key={st}
                type="button"
                disabled={saving}
                onClick={() => changeStatus(st)}
                class="min-h-[42px] rounded-[var(--radius-md)] bg-accent px-4 text-sm font-semibold capitalize text-ink-inverse hover:bg-accent-hover disabled:opacity-50"
              >
                Tandai {st}
              </button>
            ))}
            {canCancel && (
              <button
                type="button"
                disabled={saving}
                onClick={() => setShowCancelBox((v) => !v)}
                class="min-h-[42px] rounded-[var(--radius-md)] border border-[var(--color-status-danger)] px-4 text-sm font-semibold text-[var(--color-status-danger)]"
              >
                Batalkan Pesanan
              </button>
            )}
          </div>

          {showCancelBox && (
            <div class="mt-3 space-y-2 rounded-[var(--radius-md)] bg-subtle/60 p-3">
              <label for="cancel-reason" class="block text-xs font-medium text-ink">
                Alasan Pembatalan (min. 5 karakter) *
              </label>
              <input
                id="cancel-reason"
                type="text"
                value={cancelReason}
                onInput={(e) => setCancelReason((e.target as HTMLInputElement).value)}
                class="min-h-[40px] w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-surface px-3 text-sm"
              />
              <button
                type="button"
                disabled={saving || cancelReason.trim().length < 5}
                onClick={() => changeStatus("cancelled", cancelReason.trim())}
                class="min-h-[38px] rounded-[var(--radius-md)] bg-[var(--color-status-danger)] px-4 text-xs font-semibold text-ink-inverse disabled:opacity-50"
              >
                Konfirmasi Pembatalan
              </button>
            </div>
          )}
        </div>
      )}

      {/* Internal Notes */}
      {canMutate && (
        <form
          onSubmit={saveNotes}
          class="space-y-3 rounded-[var(--radius-md)] border border-hairline bg-surface p-5"
        >
          <label for="internal-notes" class="block font-display text-lg font-semibold text-ink">
            Catatan Internal Staf
          </label>
          <textarea
            id="internal-notes"
            rows={2}
            value={internalNotes}
            onInput={(e) => setInternalNotes((e.target as HTMLTextAreaElement).value)}
            class="w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] p-3 text-sm"
          />
          <button
            type="submit"
            disabled={saving}
            class="min-h-[40px] rounded-[var(--radius-md)] border border-[var(--color-border-strong)] px-4 text-sm font-medium text-ink hover:bg-subtle"
          >
            Simpan Catatan
          </button>
        </form>
      )}
    </div>
  );
}
