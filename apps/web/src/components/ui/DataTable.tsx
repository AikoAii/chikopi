import type { ComponentChildren } from "preact";

export interface DataTableColumn<T> {
  key: string;
  header: string;
  align?: "left" | "right";
  render: (row: T) => ComponentChildren;
}

export interface DataTableProps<T> {
  columns: DataTableColumn<T>[];
  rows: T[];
  keyExtractor: (row: T) => string | number;
  emptyMessage?: string;
}

export function DataTable<T>({
  columns,
  rows,
  keyExtractor,
  emptyMessage = "Belum ada data.",
}: DataTableProps<T>) {
  if (rows.length === 0) {
    return (
      <div class="rounded-[var(--radius-md)] border border-hairline bg-surface p-8 text-center text-sm text-ink-secondary">
        {emptyMessage}
      </div>
    );
  }

  return (
    <div>
      {/* Desktop Table */}
      <div class="hidden overflow-x-auto rounded-[var(--radius-md)] border border-hairline bg-surface md:block">
        <table class="w-full border-collapse text-left text-sm">
          <thead class="border-b border-hairline bg-subtle/60 text-xs font-semibold uppercase tracking-wide text-ink-secondary">
            <tr>
              {columns.map((col) => (
                <th
                  key={col.key}
                  class={`px-4 py-3 ${col.align === "right" ? "text-right" : "text-left"}`}
                >
                  {col.header}
                </th>
              ))}
            </tr>
          </thead>
          <tbody class="divide-y divide-hairline">
            {rows.map((row) => (
              <tr key={keyExtractor(row)} class="hover:bg-subtle/30">
                {columns.map((col) => (
                  <td
                    key={col.key}
                    class={`px-4 py-3 ${col.align === "right" ? "text-right tabular-nums" : "text-left"}`}
                  >
                    {col.render(row)}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Mobile Stacked Cards */}
      <div class="flex flex-col gap-3 md:hidden">
        {rows.map((row) => (
          <div
            key={keyExtractor(row)}
            class="rounded-[var(--radius-md)] border border-hairline bg-surface p-4"
          >
            <dl class="flex flex-col gap-2 text-sm">
              {columns.map((col) => (
                <div key={col.key} class="flex items-start justify-between gap-3">
                  <dt class="text-xs font-medium text-ink-secondary">{col.header}</dt>
                  <dd class="text-right font-medium text-ink tabular-nums">{col.render(row)}</dd>
                </div>
              ))}
            </dl>
          </div>
        ))}
      </div>
    </div>
  );
}
