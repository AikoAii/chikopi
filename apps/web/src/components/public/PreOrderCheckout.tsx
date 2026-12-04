import { formatIdr } from "@chikopi/shared";
import { useEffect, useState } from "preact/hooks";
import { type CartItem, clearCart, getCart, updateCartQty } from "../../lib/cart-store.js";

export interface PreOrderCheckoutProps {
  preorderEnabled: boolean;
  whatsappNumber: string;
}

interface OrderSuccessData {
  orderCode: string;
  subtotalIdr: number;
  whatsappUrl: string;
}

export function PreOrderCheckout({ preorderEnabled, whatsappNumber }: PreOrderCheckoutProps) {
  const [items, setItems] = useState<CartItem[]>([]);
  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [pickupTime, setPickupTime] = useState("Secepatnya (15–20 menit)");
  const [customerNotes, setCustomerNotes] = useState("");
  const [agreed, setAgreed] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [unavailableFields, setUnavailableFields] = useState<string[]>([]);
  const [successOrder, setSuccessOrder] = useState<OrderSuccessData | null>(null);

  useEffect(() => {
    const loaded = getCart();
    setItems(loaded);
    if (loaded.length > 0 && preorderEnabled) {
      fetch("/api/v1/public/orders/preview", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          items: loaded.map((i) => ({
            productId: i.productId,
            variantId: i.variantId,
            quantity: i.quantity,
          })),
        }),
      })
        .then((r) => r.json())
        .then((res) => {
          if (res?.success && res.data?.hasUnavailable) {
            setErrorMsg("Beberapa item di keranjang sedang habis. Periksa daftar di bawah.");
          }
        })
        .catch(() => {});
    }
  }, [preorderEnabled]);

  if (!preorderEnabled) {
    return (
      <div class="rounded-[var(--radius-lg)] border border-hairline bg-surface p-6 text-center">
        <h2 class="font-display text-xl font-semibold text-ink">
          Pre-Order Online Sedang Dinonaktifkan
        </h2>
        <p class="mt-2 text-sm text-ink-secondary">
          Silakan hubungi kami langsung via WhatsApp atau kunjungi café kami.
        </p>
        <a
          href={`https://wa.me/${whatsappNumber}`}
          class="mt-5 inline-flex min-h-[44px] items-center rounded-[var(--radius-md)] bg-accent px-5 text-sm font-semibold text-ink-inverse"
        >
          Chat WhatsApp
        </a>
      </div>
    );
  }

  if (successOrder) {
    return (
      <div class="rounded-[var(--radius-lg)] border border-[var(--color-status-success)] bg-[var(--color-status-success-bg)] p-6 text-center">
        <p class="text-xs font-semibold uppercase tracking-wide text-[var(--color-status-success-text)]">
          Pre-Order Diterima
        </p>
        <h2 class="mt-2 font-mono text-2xl font-bold text-ink">{successOrder.orderCode}</h2>
        <p class="mt-2 text-sm text-ink-secondary">
          Estimasi Total:{" "}
          <strong class="tabular-nums">{formatIdr(successOrder.subtotalIdr)}</strong>. Pembayaran
          dilakukan di kasir saat pengambilan.
        </p>
        <div class="mt-6 flex flex-wrap justify-center gap-3">
          <a
            href={successOrder.whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            class="inline-flex min-h-[48px] items-center rounded-[var(--radius-md)] bg-accent px-6 text-sm font-semibold text-ink-inverse hover:bg-accent-hover"
          >
            Konfirmasi via WhatsApp
          </a>
          <a
            href="/menu"
            class="inline-flex min-h-[48px] items-center rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-surface px-5 text-sm font-semibold text-ink"
          >
            Kembali ke Menu
          </a>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div class="rounded-[var(--radius-lg)] border border-hairline bg-subtle/50 p-8 text-center">
        <h2 class="font-display text-xl font-semibold text-ink">Keranjang Pre-Order Kosong</h2>
        <p class="mt-2 text-sm text-ink-secondary">
          Pilih kopi, minuman, atau pastry dari daftar menu terlebih dahulu.
        </p>
        <a
          href="/menu"
          class="mt-5 inline-flex min-h-[44px] items-center rounded-[var(--radius-md)] bg-accent px-5 text-sm font-semibold text-ink-inverse"
        >
          Pilih Menu Dulu
        </a>
      </div>
    );
  }

  const subtotal = items.reduce((sum, i) => sum + i.unitPriceIdr * i.quantity, 0);

  async function handleSubmit(e: Event) {
    e.preventDefault();
    setErrorMsg(null);
    setUnavailableFields([]);

    if (!agreed) {
      setErrorMsg("Harap centang persetujuan kebijakan privasi.");
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/v1/public/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName,
          customerPhone,
          pickupTimePreference: pickupTime,
          customerNotes: customerNotes || null,
          items: items.map((i) => ({
            productId: i.productId,
            variantId: i.variantId,
            quantity: i.quantity,
            itemNotes: i.itemNotes || null,
          })),
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        if (json?.error?.code === "ITEM_UNAVAILABLE" && Array.isArray(json.error.details)) {
          setUnavailableFields(json.error.details.map((d: { message: string }) => d.message));
        }
        setErrorMsg(json?.error?.message ?? "Gagal mengirim pesanan. Periksa isian Anda.");
        return;
      }

      clearCart();
      setItems([]);
      setSuccessOrder(json.data);
    } catch {
      setErrorMsg("Koneksi gagal. Silakan coba beberapa saat lagi.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div class="grid gap-8 md:grid-cols-12">
      <div class="space-y-4 md:col-span-6">
        <h2 class="font-display text-xl font-semibold text-ink">Rincian Item</h2>
        <div class="divide-y divide-hairline rounded-[var(--radius-lg)] border border-hairline bg-surface px-4">
          {items.map((item) => (
            <div
              key={`${item.productId}-${item.variantId}`}
              class="flex items-center justify-between gap-3 py-4"
            >
              <div class="min-w-0">
                <p class="font-semibold text-ink">{item.productName}</p>
                {item.variantName && <p class="text-xs text-ink-secondary">{item.variantName}</p>}
                <p class="mt-1 tabular-nums text-sm text-ink-secondary">
                  {formatIdr(item.unitPriceIdr)}
                </p>
              </div>
              <div class="flex items-center gap-2">
                <button
                  type="button"
                  aria-label={`Kurangi ${item.productName}`}
                  onClick={() =>
                    setItems(updateCartQty(item.productId, item.variantId, item.quantity - 1))
                  }
                  class="inline-flex h-[40px] w-[40px] items-center justify-center rounded-[var(--radius-md)] border border-hairline text-ink hover:bg-subtle"
                >
                  −
                </button>
                <span class="w-6 text-center tabular-nums text-sm font-semibold">
                  {item.quantity}
                </span>
                <button
                  type="button"
                  aria-label={`Tambah ${item.productName}`}
                  onClick={() =>
                    setItems(updateCartQty(item.productId, item.variantId, item.quantity + 1))
                  }
                  class="inline-flex h-[40px] w-[40px] items-center justify-center rounded-[var(--radius-md)] border border-hairline text-ink hover:bg-subtle"
                >
                  +
                </button>
              </div>
            </div>
          ))}
        </div>
        <div class="flex items-center justify-between rounded-[var(--radius-md)] bg-subtle px-4 py-3 text-base font-semibold text-ink">
          <span>Estimasi Total</span>
          <span class="tabular-nums">{formatIdr(subtotal)}</span>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        class="space-y-4 rounded-[var(--radius-lg)] border border-hairline bg-surface p-6 md:col-span-6"
      >
        <h2 class="font-display text-xl font-semibold text-ink">Data Pemesan</h2>

        {errorMsg && (
          <div
            role="alert"
            class="rounded-[var(--radius-md)] border border-[var(--color-status-danger)] bg-[var(--color-status-danger-bg)] p-3 text-sm text-[var(--color-status-danger-text)]"
          >
            <p class="font-medium">{errorMsg}</p>
            {unavailableFields.length > 0 && (
              <ul class="mt-1 list-disc pl-4 text-xs">
                {unavailableFields.map((m) => (
                  <li key={m}>{m}</li>
                ))}
              </ul>
            )}
          </div>
        )}

        <div>
          <label for="customer-name" class="block text-sm font-medium text-ink">
            Nama Lengkap *
          </label>
          <input
            id="customer-name"
            type="text"
            required
            value={customerName}
            onInput={(e) => setCustomerName((e.target as HTMLInputElement).value)}
            class="mt-1 min-h-[44px] w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] px-3 text-base"
          />
        </div>

        <div>
          <label for="customer-phone" class="block text-sm font-medium text-ink">
            Nomor WhatsApp *
          </label>
          <input
            id="customer-phone"
            type="tel"
            required
            placeholder="081234567890"
            value={customerPhone}
            onInput={(e) => setCustomerPhone((e.target as HTMLInputElement).value)}
            class="mt-1 min-h-[44px] w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] px-3 text-base"
          />
        </div>

        <div>
          <label for="pickup-time" class="block text-sm font-medium text-ink">
            Perkiraan Waktu Ambil
          </label>
          <input
            id="pickup-time"
            type="text"
            value={pickupTime}
            onInput={(e) => setPickupTime((e.target as HTMLInputElement).value)}
            class="mt-1 min-h-[44px] w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] px-3 text-base"
          />
        </div>

        <div>
          <label for="customer-notes" class="block text-sm font-medium text-ink">
            Catatan Tambahan
          </label>
          <textarea
            id="customer-notes"
            rows={2}
            value={customerNotes}
            onInput={(e) => setCustomerNotes((e.target as HTMLTextAreaElement).value)}
            class="mt-1 w-full rounded-[var(--radius-md)] border border-[var(--color-border-strong)] p-3 text-base"
          />
        </div>

        <label class="flex items-start gap-2.5 text-xs text-ink-secondary">
          <input
            type="checkbox"
            checked={agreed}
            onChange={(e) => setAgreed((e.target as HTMLInputElement).checked)}
            class="mt-0.5 h-4 w-4"
          />
          <span>
            Saya menyetujui{" "}
            <a href="/kebijakan-privasi" class="underline text-accent">
              Kebijakan Privasi
            </a>{" "}
            untuk pemrosesan pre-order ini.
          </span>
        </label>

        <button
          type="submit"
          disabled={submitting}
          class="min-h-[48px] w-full rounded-[var(--radius-md)] bg-accent px-6 text-base font-semibold text-ink-inverse hover:bg-accent-hover disabled:opacity-50"
        >
          {submitting ? "Mengirim..." : "Kirim Pre-Order"}
        </button>
      </form>
    </div>
  );
}
