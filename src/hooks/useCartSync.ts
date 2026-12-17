import { useEffect } from "react";
import { useCart } from "@/context/CartContext";
import {
  clearCheckoutPending,
  consumeCheckoutQueryFlag,
  readCheckoutPending,
} from "@/lib/checkoutFlag";

/**
 * Keep the local Shopify cart in sync with the server, and detect when the
 * user has returned from Shopify's hosted checkout.
 *
 * Detection signals (any one triggers a resync / clear):
 * - `?checkout=success` (or `complete`) query param → force-clear local cart
 * - `?checkout=cancelled` → just clear the pending flag, keep the cart
 * - `am_checkout_pending` localStorage flag set before redirect → run a
 *   server sync; if Shopify reports the cart as empty (order completed) the
 *   context clears local state automatically
 *
 * Runs on: initial mount, tab visibility, window focus, and pageshow
 * (including bfcache restores).
 */
export function useCartSync() {
  const { syncCart, clearCart } = useCart();

  useEffect(() => {
    const check = () => {
      const flag = consumeCheckoutQueryFlag();
      if (flag === "success") {
        clearCart();
        clearCheckoutPending();
        return;
      }
      if (flag === "cancelled") {
        clearCheckoutPending();
      }
      // Always attempt a server sync — cheap no-op if no cartId.
      syncCart();
      // If the pending flag exists but server still reports items, leave it
      // in place; it'll expire on its own or clear on the next completed sync.
      const pending = readCheckoutPending();
      if (!pending) return;
    };

    check();

    const onVis = () => {
      if (document.visibilityState === "visible") check();
    };
    const onFocus = () => check();
    const onPageShow = (e: PageTransitionEvent) => {
      if (e.persisted || document.visibilityState === "visible") check();
    };

    document.addEventListener("visibilitychange", onVis);
    window.addEventListener("focus", onFocus);
    window.addEventListener("pageshow", onPageShow);
    return () => {
      document.removeEventListener("visibilitychange", onVis);
      window.removeEventListener("focus", onFocus);
      window.removeEventListener("pageshow", onPageShow);
    };
  }, [syncCart, clearCart]);
}
