import { useState } from "preact/hooks";

export interface AdminContentBlock {
  blockKey: string;
  title: string;
  contentJson: Record<string, unknown>;
  isActive: boolean;
}

export interface ContentBlocksManagerProps {
  initialBlocks: AdminContentBlock[];
}

export function ContentBlocksManager({ initialBlocks }: ContentBlocksManagerProps) {
  const [blocks, setBlocks] = useState<AdminContentBlock[]>(initialBlocks);
  const [savingKey, setSavingKey] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  async function saveBlock(block: AdminContentBlock) {
    setSavingKey(block.blockKey);
    setMsg(null);
    try {
      const res = await fetch(`/api/v1/admin/content-blocks/${block.blockKey}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          title: block.title,
          contentJson: block.contentJson,
          isActive: block.isActive,
        }),
      });
      if (res.ok) {
        setMsg(`Blok "${block.blockKey}" berhasil disimpan.`);
      } else {
        setMsg(`Gagal menyimpan "${block.blockKey}".`);
      }
    } finally {
      setSavingKey(null);
    }
  }

  return (
    <div class="max-w-3xl space-y-6">
      {msg && (
        <output class="block rounded-[var(--radius-md)] bg-inverse px-4 py-2.5 text-sm text-ink-inverse">
          {msg}
        </output>
      )}

      {blocks.map((block) => (
        <div
          key={block.blockKey}
          class="space-y-3 rounded-[var(--radius-md)] border border-hairline bg-surface p-5"
        >
          <div class="flex items-center justify-between">
            <h2 class="font-mono text-sm font-semibold text-accent">{block.blockKey}</h2>
            <label class="flex items-center gap-2 text-xs">
              <input
                type="checkbox"
                checked={block.isActive}
                onChange={(e) => {
                  const checked = (e.target as HTMLInputElement).checked;
                  setBlocks((prev) =>
                    prev.map((b) =>
                      b.blockKey === block.blockKey ? { ...b, isActive: checked } : b,
                    ),
                  );
                }}
              />
              Aktif
            </label>
          </div>

          <div>
            <label class="block text-xs font-medium text-ink">
              Judul
              <input
                type="text"
                value={block.title}
                onInput={(e) => {
                  const val = (e.target as HTMLInputElement).value;
                  setBlocks((prev) =>
                    prev.map((b) => (b.blockKey === block.blockKey ? { ...b, title: val } : b)),
                  );
                }}
                class="mt-1 min-h-[38px] w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] px-3 text-sm"
              />
            </label>
          </div>

          <div>
            <label class="block text-xs font-medium text-ink">
              Isi / Konten (JSON Terstruktur)
              <textarea
                rows={4}
                value={JSON.stringify(block.contentJson, null, 2)}
                onInput={(e) => {
                  try {
                    const parsed = JSON.parse((e.target as HTMLTextAreaElement).value);
                    setBlocks((prev) =>
                      prev.map((b) =>
                        b.blockKey === block.blockKey ? { ...b, contentJson: parsed } : b,
                      ),
                    );
                  } catch {
                    // Wait for valid JSON
                  }
                }}
                class="mt-1 w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] p-3 font-mono text-xs"
              />
            </label>
          </div>

          <button
            type="button"
            disabled={savingKey === block.blockKey}
            onClick={() => saveBlock(block)}
            class="min-h-[38px] rounded-[var(--radius-md)] bg-accent px-4 text-xs font-semibold text-ink-inverse hover:bg-accent-hover disabled:opacity-50"
          >
            {savingKey === block.blockKey ? "Menyimpan..." : "Simpan Blok"}
          </button>
        </div>
      ))}
    </div>
  );
}
