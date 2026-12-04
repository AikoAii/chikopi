import type { ComponentChildren } from "preact";
import { useEffect, useRef } from "preact/hooks";

export interface DrawerProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: ComponentChildren;
}

export function Drawer({ open, onClose, title, children }: DrawerProps) {
  const panelRef = useRef<HTMLDivElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (!open) return;
    previousFocusRef.current = document.activeElement as HTMLElement | null;
    panelRef.current?.focus();

    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      previousFocusRef.current?.focus();
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <dialog
      open
      class="fixed inset-0 z-50 m-0 flex h-full w-full max-w-none max-h-none items-end justify-end bg-transparent p-0 md:items-stretch"
      aria-label={title}
    >
      <button
        type="button"
        tabIndex={-1}
        aria-label="Tutup panel"
        class="fixed inset-0 bg-ink/40 border-0 p-0 cursor-default"
        onClick={onClose}
      />
      <div
        ref={panelRef}
        tabIndex={-1}
        class="relative z-10 flex max-h-[85dvh] w-full flex-col rounded-t-[var(--radius-lg)] bg-surface shadow-[var(--shadow-overlay)] outline-none md:max-h-full md:w-[420px] md:rounded-none md:rounded-l-[var(--radius-lg)]"
      >
        <div class="flex items-center justify-between border-b border-hairline px-4 py-3">
          <h2 class="font-display text-lg font-semibold text-ink">{title}</h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup panel"
            class="inline-flex h-[44px] w-[44px] items-center justify-center rounded-[var(--radius-md)] text-ink-secondary hover:bg-subtle hover:text-ink"
          >
            ✕
          </button>
        </div>
        <div class="flex-1 overflow-y-auto p-4">{children}</div>
      </div>
    </dialog>
  );
}
