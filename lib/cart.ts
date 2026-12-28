// The cart lives in localStorage ({ productId: qty }) so it follows the customer between pages.
// Every change fires a "cart" event; the header, the side cart and the shop all listen to it.
export type Cart = Record<number, number>;

export function readCart(): Cart {
  try { const c = JSON.parse(localStorage.getItem("cart") || "{}"); return c && typeof c === "object" ? c : {}; } catch { return {}; }
}
export function writeCart(c: Cart) {
  try { localStorage.setItem("cart", JSON.stringify(c)); window.dispatchEvent(new Event("cart")); } catch {}
}
export const cartCount = (c: Cart) => Object.values(c).reduce((t, q) => t + (+q || 0), 0);
export const openCart = () => window.dispatchEvent(new Event("open-cart"));

// Shows the "added to cart" note (drawn by the side cart, on every page).
export const announceAdded = (name: string) => window.dispatchEvent(new CustomEvent("cart-added", { detail: name }));
