export interface CartItem {
  productId: number;
  variantId: number | null;
  productName: string;
  variantName: string | null;
  unitPriceIdr: number;
  quantity: number;
  itemNotes?: string;
}

const STORAGE_KEY = "chikopi_cart_v1";

export function getCart(): CartItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCart(items: CartItem[]): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  window.dispatchEvent(new CustomEvent("chikopi:cart-updated", { detail: items }));
}

export function addToCart(item: CartItem): CartItem[] {
  const cart = getCart();
  const existingIdx = cart.findIndex(
    (c) => c.productId === item.productId && c.variantId === item.variantId,
  );
  if (existingIdx >= 0) {
    cart[existingIdx].quantity = Math.min(50, cart[existingIdx].quantity + item.quantity);
    if (item.itemNotes) cart[existingIdx].itemNotes = item.itemNotes;
  } else {
    cart.push({ ...item, quantity: Math.min(50, Math.max(1, item.quantity)) });
  }
  saveCart(cart);
  return cart;
}

export function updateCartQty(
  productId: number,
  variantId: number | null,
  quantity: number,
): CartItem[] {
  let cart = getCart();
  if (quantity <= 0) {
    cart = cart.filter((c) => !(c.productId === productId && c.variantId === variantId));
  } else {
    cart = cart.map((c) =>
      c.productId === productId && c.variantId === variantId
        ? { ...c, quantity: Math.min(50, quantity) }
        : c,
    );
  }
  saveCart(cart);
  return cart;
}

export function clearCart(): void {
  saveCart([]);
}
