export interface ToastItem {
  id: string;
  tone: "success" | "error" | "info";
  message: string;
}

export interface ToastRegionProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

export function ToastRegion({ toasts, onDismiss }: ToastRegionProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      class="fixed top-4 left-1/2 z-50 flex w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 flex-col gap-2 md:top-auto md:right-4 md:bottom-4 md:left-auto md:translate-x-0"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const isError = toast.tone === "error";
        const toneClass = isError
          ? "bg-[var(--color-status-danger-bg)] text-[var(--color-status-danger-text)] border-[var(--color-status-danger)]"
          : "bg-inverse text-ink-inverse border-inverse";

        return (
          <div
            key={toast.id}
            role={isError ? "alert" : "status"}
            class={`flex items-center justify-between gap-3 rounded-[var(--radius-md)] border px-4 py-3 text-sm shadow-[var(--shadow-overlay)] ${toneClass}`}
          >
            <span>{toast.message}</span>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Tutup notifikasi"
              class="shrink-0 opacity-80 hover:opacity-100"
            >
              ✕
            </button>
          </div>
        );
      })}
    </div>
  );
}
