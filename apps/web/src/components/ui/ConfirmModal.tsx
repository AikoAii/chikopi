import { useEffect, useRef } from "preact/hooks";

export interface ConfirmModalProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  danger?: boolean;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmModal({
  open,
  title,
  description,
  confirmLabel = "Ya, Lanjutkan",
  cancelLabel = "Batal",
  danger = false,
  loading = false,
  onConfirm,
  onCancel,
}: ConfirmModalProps) {
  const cancelBtnRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!open) return;
    cancelBtnRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" && !loading) onCancel();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, loading, onCancel]);

  if (!open) return null;

  return (
    <div
      class="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby="confirm-modal-title"
    >
      <button
        type="button"
        tabIndex={-1}
        aria-label="Tutup dialog"
        class="fixed inset-0 bg-ink/45 border-0 p-0 cursor-default"
        onClick={() => !loading && onCancel()}
      />
      <div class="relative z-10 w-full max-w-md rounded-[var(--radius-lg)] border border-hairline bg-surface p-6 shadow-[var(--shadow-overlay)]">
        <h2 id="confirm-modal-title" class="font-display text-xl font-semibold text-ink">
          {title}
        </h2>
        <p class="mt-2 text-sm text-ink-secondary">{description}</p>
        <div class="mt-6 flex justify-end gap-3">
          <button
            ref={cancelBtnRef}
            type="button"
            disabled={loading}
            onClick={onCancel}
            class="min-h-[44px] rounded-[var(--radius-md)] border border-[var(--color-border-strong)] px-4 text-sm font-medium text-ink hover:bg-subtle disabled:opacity-50"
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            class={`min-h-[44px] rounded-[var(--radius-md)] px-4 text-sm font-medium text-ink-inverse disabled:opacity-50 ${
              danger
                ? "bg-[var(--color-status-danger)] hover:opacity-90"
                : "bg-accent hover:bg-accent-hover"
            }`}
          >
            {loading ? "Memproses..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
