import { ORDER_STATUS, type OrderStatus, formatIdr, formatWibDateTime } from "@chikopi/shared";
import { useState } from "preact/hooks";
import { DataTable } from "../ui/DataTable.js";

export interface AdminOrderRow {
  id: number;
  orderCode: string;
  customerName: string;
  customerPhone: string;
  status: OrderStatus;
  totalItems: number;
  subtotalIdr: number;
  createdAt: string;
}

export interface OrdersManagerProps {
  initialOrders: AdminOrderRow[];
  initialStatus?: string;
}

export function OrdersManager({ initialOrders, initialStatus = "" }: OrdersManagerProps) {
  const [statusFilter, setStatusFilter] = useState(initialStatus);
  const [search, setSearch] = useState("");

  const filtered = initialOrders.filter((o) => {
    if (statusFilter && o.status !== statusFilter) return false;
    if (search) {
      const q = search.toLowerCase();
      return (
        o.orderCode.toLowerCase().includes(q) ||
        o.customerName.toLowerCase().includes(q) ||
        o.customerPhone.includes(q)
      );
    }
    return true;
  });

  return (
    <div class="space-y-4">
      <div class="scrollbar-none -mx-4 flex snap-x gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:flex-wrap md:px-0">
        <button
          type="button"
          onClick={() => setStatusFilter("")}
          class={`min-h-[38px] shrink-0 snap-start rounded-[var(--radius-pill)] px-4 text-xs font-semibold cursor-pointer ${
            statusFilter === ""
              ? "bg-accent text-ink-inverse"
              : "border border-hairline bg-surface text-ink-secondary hover:text-ink"
          }`}
        >
          Semua
        </button>
        {ORDER_STATUS.map((st) => (
          <button
            key={st}
            type="button"
            onClick={() => setStatusFilter(st)}
            class={`min-h-[38px] shrink-0 snap-start rounded-[var(--radius-pill)] px-4 text-xs font-semibold capitalize cursor-pointer ${
              statusFilter === st
                ? "bg-accent text-ink-inverse"
                : "border border-hairline bg-surface text-ink-secondary hover:text-ink"
            }`}
          >
            {st}
          </button>
        ))}
      </div>

      <input
        type="search"
        placeholder="Cari kode pesanan, nama, atau WhatsApp..."
        value={search}
        onInput={(e) => setSearch((e.target as HTMLInputElement).value)}
        class="min-h-[44px] w-full max-w-sm rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-surface px-3.5 text-base sm:text-sm"
      />

      <DataTable
        rows={filtered}
        keyExtractor={(r) => r.id}
        emptyMessage="Belum ada pesanan yang cocok."
        columns={[
          {
            key: "code",
            header: "Kode",
            render: (r) => (
              <a
                href={`/admin/orders/${r.id}`}
                class="font-mono text-xs font-semibold text-accent hover:underline"
              >
                {r.orderCode}
              </a>
            ),
          },
          {
            key: "customer",
            header: "Pemesan",
            render: (r) => (
              <div>
                <p class="font-medium text-ink">{r.customerName}</p>
                <p class="text-xs text-ink-muted">{r.customerPhone}</p>
              </div>
            ),
          },
          {
            key: "status",
            header: "Status",
            render: (r) => <span class="text-xs font-semibold uppercase">{r.status}</span>,
          },
          {
            key: "total",
            header: "Total",
            align: "right",
            render: (r) => formatIdr(r.subtotalIdr),
          },
          {
            key: "time",
            header: "Waktu",
            render: (r) => (
              <span class="text-xs text-ink-muted">{formatWibDateTime(r.createdAt)}</span>
            ),
          },
        ]}
      />
    </div>
  );
}
