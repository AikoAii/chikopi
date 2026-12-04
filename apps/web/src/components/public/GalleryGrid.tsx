import { useEffect, useState } from "preact/hooks";
import type { PublicGalleryItemDto } from "../../lib/public-api.js";

export interface GalleryGridProps {
  items: PublicGalleryItemDto[];
}

export function GalleryGrid({ items }: GalleryGridProps) {
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const selected = selectedIndex !== null ? (items[selectedIndex] ?? null) : null;

  useEffect(() => {
    if (selectedIndex === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedIndex(null);
      if (e.key === "ArrowRight")
        setSelectedIndex((i) => (i === null ? 0 : (i + 1) % items.length));
      if (e.key === "ArrowLeft")
        setSelectedIndex((i) => (i === null ? 0 : (i - 1 + items.length) % items.length));
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [selectedIndex, items.length]);

  return (
    <div>
      <div class="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item, idx) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setSelectedIndex(idx)}
            class="group overflow-hidden rounded-[var(--radius-md)] border border-hairline bg-surface text-left"
          >
            <div class="aspect-[4/3] overflow-hidden bg-subtle">
              <img
                src={item.imageUrl}
                alt={item.altText}
                width={600}
                height={450}
                loading="lazy"
                class="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.02]"
              />
            </div>
            {(item.title || item.caption) && (
              <div class="p-3">
                <p class="text-sm font-semibold text-ink">{item.title}</p>
                {item.caption && <p class="mt-0.5 text-xs text-ink-secondary">{item.caption}</p>}
              </div>
            )}
          </button>
        ))}
      </div>

      {selected && (
        <dialog
          open
          aria-label={selected.title}
          class="fixed inset-0 z-50 m-0 flex h-full w-full max-w-none max-h-none items-center justify-center bg-ink/85 p-4"
        >
          <div class="relative w-full max-w-3xl rounded-[var(--radius-lg)] bg-surface p-4">
            <div class="flex items-center justify-between pb-3">
              <p class="font-display text-lg font-semibold text-ink">{selected.title}</p>
              <button
                type="button"
                onClick={() => setSelectedIndex(null)}
                aria-label="Tutup lightbox"
                class="inline-flex h-[44px] w-[44px] items-center justify-center rounded-[var(--radius-md)] text-ink hover:bg-subtle"
              >
                ✕
              </button>
            </div>
            <img
              src={selected.imageUrl}
              alt={selected.altText}
              class="max-h-[70dvh] w-full rounded-[var(--radius-md)] object-contain bg-subtle"
            />
            {selected.caption && <p class="mt-3 text-sm text-ink-secondary">{selected.caption}</p>}
          </div>
        </dialog>
      )}
    </div>
  );
}
