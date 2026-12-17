/**
 * Lightweight signal that the user has been sent to Shopify's hosted checkout.
 * Set right before redirecting/opening Shopify. Read when the user returns
 * so we can resync (and clear) the local cart state.
 *
 * Also supports an explicit `?checkout=success` (or `complete`) query param
 * that merchants can configure on Shopify's post-purchase redirect, which
 * forces an immediate local cart clear regardless of API state.
 */

const KEY = "am_checkout_pending";
const MAX_AGE_MS = 1000 * 60 * 60 * 6; // 6 hours

export interface CheckoutPending {
  cartId: string | null;
  ts: number;
}

export function markCheckoutPending(cartId: string | null) {
  if (typeof window === "undefined") return;
  try {
    const payload: CheckoutPending = { cartId, ts: Date.now() };
    localStorage.setItem(KEY, JSON.stringify(payload));
  } catch {}
}

export function readCheckoutPending(): CheckoutPending | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as CheckoutPending;
    if (!parsed?.ts || Date.now() - parsed.ts > MAX_AGE_MS) {
      localStorage.removeItem(KEY);
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function clearCheckoutPending() {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(KEY);
  } catch {}
}

/**
 * Detects an explicit completion signal in the URL.
 * Returns "success" | "cancelled" | null and strips the param if present.
 */
export function consumeCheckoutQueryFlag(): "success" | "cancelled" | null {
  if (typeof window === "undefined") return null;
  try {
    const url = new URL(window.location.href);
    const v = url.searchParams.get("checkout");
    if (!v) return null;
    const normalized =
      v === "success" || v === "complete" || v === "completed"
        ? "success"
        : v === "cancel" || v === "cancelled" || v === "canceled"
          ? "cancelled"
          : null;
    if (normalized) {
      url.searchParams.delete("checkout");
      window.history.replaceState({}, "", url.toString());
    }
    return normalized;
  } catch {
    return null;
  }
}
