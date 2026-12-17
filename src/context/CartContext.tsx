import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type { Product } from "@/data/mockData";
import { supabase } from "@/integrations/supabase/client";
import {
  addLineToShopifyCart,
  createShopifyCart,
  fetchShopifyCart,
  removeLineFromShopifyCart,
  updateShopifyCartLine,
} from "@/lib/shopify";

export interface CartLine {
  product: Product;
  quantity: number;
  selectedVariant: SelectedVariant;
  /** Shopify cart line ID (gid://shopify/CartLine/...) — populated after sync. */
  lineId: string | null;
}

export interface SelectedVariant {
  id: string;
  label: string;
  type: "weight" | "pieces";
  price: number;
  originalPrice?: number;
}

interface CartCtx {
  cart: Record<string, CartLine>;
  wishlist: Set<string>;
  addToCart: (
    product: Product,
    qty?: number,
    selectedVariant?: SelectedVariant,
  ) => Promise<void> | void;
  removeFromCart: (id: string) => void;
  updateQty: (id: string, qty: number) => void;
  toggleWishlist: (id: string) => void;
  clearCart: () => void;
  cartCount: () => number;
  cartSubtotal: () => number;
  drawerOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  lastAddedAt: number;
  // Shopify checkout
  checkoutUrl: string | null;
  openCheckout: () => void;
  isLoading: boolean;
  syncCart: () => Promise<void>;
}

const CartContext = createContext<CartCtx | null>(null);

const CART_KEY = "am_cart_v2";
const WISH_KEY = "am_wishlist_v1";

interface PersistedCart {
  cart: Record<string, CartLine>;
  cartId: string | null;
  checkoutUrl: string | null;
}

function isBrowser() {
  return typeof window !== "undefined";
}

function stripVariantSuffix(name: string, label: string) {
  const suffix = ` · ${label}`;
  return name.endsWith(suffix) ? name.slice(0, -suffix.length) : name;
}

function deriveSelectedVariant(
  product: Product,
  selectedVariant?: SelectedVariant,
): SelectedVariant | null {
  if (selectedVariant) return selectedVariant;
  const id = product.variantId || product.id;
  if (!id) return null;
  return {
    id,
    label: product.weight || "Default",
    type: product.variantType ?? (product.orderType === "pieces" ? "pieces" : "weight"),
    price: product.price,
    originalPrice: product.originalPrice,
  };
}

function normalizeLineProduct(product: Product, selectedVariant: SelectedVariant): Product {
  return {
    ...product,
    id: selectedVariant.id,
    variantId: selectedVariant.id,
    name: stripVariantSuffix(product.name, selectedVariant.label),
    price: selectedVariant.price,
    originalPrice: selectedVariant.originalPrice,
    weight: selectedVariant.label,
    variantType: selectedVariant.type,
    sourceSlug: product.sourceSlug ?? product.slug,
  };
}

function migrateCart(cart: Record<string, CartLine>): Record<string, CartLine> {
  const next: Record<string, CartLine> = {};
  Object.values(cart ?? {}).forEach((line) => {
    const selectedVariant = line.selectedVariant ?? deriveSelectedVariant(line.product);
    if (!selectedVariant) return;
    const product = normalizeLineProduct(line.product, selectedVariant);
    next[selectedVariant.id] = {
      product,
      quantity: line.quantity,
      selectedVariant,
      lineId: line.lineId ?? null,
    };
  });
  return next;
}

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<Record<string, CartLine>>({});
  const [cartId, setCartId] = useState<string | null>(null);
  const [checkoutUrl, setCheckoutUrl] = useState<string | null>(null);
  const [wishlist, setWishlist] = useState<Set<string>>(new Set());
  const [hydrated, setHydrated] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [lastAddedAt, setLastAddedAt] = useState(0);
  const [userId, setUserId] = useState<string | null>(null);
  const syncingRef = useRef(false);
  const wishlistSyncedRef = useRef<string | null>(null);

  useEffect(() => {
    if (!isBrowser()) return;
    try {
      const c = localStorage.getItem(CART_KEY);
      if (c) {
        const parsed: PersistedCart = JSON.parse(c);
        setCart(migrateCart(parsed.cart || {}));
        setCartId(parsed.cartId ?? null);
        setCheckoutUrl(parsed.checkoutUrl ?? null);
      }
      const w = localStorage.getItem(WISH_KEY);
      if (w) setWishlist(new Set(JSON.parse(w)));
    } catch {}
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated || !isBrowser()) return;
    const payload: PersistedCart = { cart, cartId, checkoutUrl };
    localStorage.setItem(CART_KEY, JSON.stringify(payload));
  }, [cart, cartId, checkoutUrl, hydrated]);

  useEffect(() => {
    if (!hydrated || !isBrowser()) return;
    localStorage.setItem(WISH_KEY, JSON.stringify(Array.from(wishlist)));
  }, [wishlist, hydrated]);

  // Track auth state for wishlist sync
  useEffect(() => {
    if (!isBrowser()) return;
    supabase.auth.getSession().then(({ data }) => setUserId(data.session?.user?.id ?? null));
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => {
      setUserId(s?.user?.id ?? null);
      if (!s?.user) wishlistSyncedRef.current = null;
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  // Sync wishlist with DB when user changes
  useEffect(() => {
    if (!hydrated || !userId) return;
    if (wishlistSyncedRef.current === userId) return;
    wishlistSyncedRef.current = userId;
    (async () => {
      const { data, error } = await supabase
        .from("wishlist_items")
        .select("product_handle")
        .eq("user_id", userId);
      if (error) return;
      const remote = new Set<string>((data ?? []).map((r) => r.product_handle));
      // Merge: push any local-only items up to DB
      const localOnly = Array.from(wishlist).filter((h) => !remote.has(h));
      if (localOnly.length > 0) {
        await supabase
          .from("wishlist_items")
          .insert(localOnly.map((h) => ({ user_id: userId, product_handle: h })));
        localOnly.forEach((h) => remote.add(h));
      }
      setWishlist(remote);
    })();
  }, [userId, hydrated]);

  const resetCart = useCallback(() => {
    setCart({});
    setCartId(null);
    setCheckoutUrl(null);
  }, []);

  const addToCart = useCallback(
    async (product: Product, qty = 1, selectedVariantArg?: SelectedVariant) => {
      const selectedVariant = deriveSelectedVariant(product, selectedVariantArg);
      if (!selectedVariant?.id) {
        console.error("addToCart: product missing selected variant", product);
        return;
      }
      const key = selectedVariant.id;
      const cartProduct = normalizeLineProduct(product, selectedVariant);
      setLastAddedAt(Date.now());
      setDrawerOpen(true);
      // Optimistically update local state
      setCart((prev) => {
        const existing = prev[key];
        return {
          ...prev,
          [key]: {
            product: cartProduct,
            quantity: (existing?.quantity ?? 0) + qty,
            selectedVariant,
            lineId: existing?.lineId ?? null,
          },
        };
      });
      setIsLoading(true);
      try {
        if (!cartId) {
          const result = await createShopifyCart(selectedVariant.id, qty);
          if (result) {
            setCartId(result.cartId);
            setCheckoutUrl(result.checkoutUrl);
            setCart((prev) => ({
              ...prev,
              [key]: { ...prev[key], lineId: result.lineId },
            }));
          }
        } else {
          const existing = cart[key];
          if (existing?.lineId) {
            const newQty = (existing.quantity ?? 0) + qty;
            const r = await updateShopifyCartLine(cartId, existing.lineId, newQty);
            if (r.cartNotFound) resetCart();
          } else {
            const r = await addLineToShopifyCart(cartId, selectedVariant.id, qty);
            if (r.cartNotFound) {
              resetCart();
            } else if (r.success && r.lineId) {
              setCart((prev) => ({
                ...prev,
                [key]: { ...prev[key], lineId: r.lineId! },
              }));
            }
          }
        }
      } finally {
        setIsLoading(false);
      }
    },
    [cart, cartId, resetCart],
  );

  const removeFromCart = useCallback(
    (id: string) => {
      const line = cart[id];
      setCart((prev) => {
        const next = { ...prev };
        delete next[id];
        return next;
      });
      if (cartId && line?.lineId) {
        removeLineFromShopifyCart(cartId, line.lineId).then((r) => {
          if (r.cartNotFound) resetCart();
        });
      }
    },
    [cart, cartId, resetCart],
  );

  const updateQty = useCallback(
    (id: string, qty: number) => {
      if (qty <= 0) return removeFromCart(id);
      const line = cart[id];
      setCart((prev) => (prev[id] ? { ...prev, [id]: { ...prev[id], quantity: qty } } : prev));
      if (cartId && line?.lineId) {
        updateShopifyCartLine(cartId, line.lineId, qty).then((r) => {
          if (r.cartNotFound) resetCart();
        });
      }
    },
    [cart, cartId, removeFromCart, resetCart],
  );

  const toggleWishlist = useCallback(
    (id: string) => {
      let wasAdded = false;
      setWishlist((prev) => {
        const next = new Set(prev);
        if (next.has(id)) {
          next.delete(id);
          wasAdded = false;
        } else {
          next.add(id);
          wasAdded = true;
        }
        return next;
      });
      if (userId) {
        if (wasAdded) {
          supabase
            .from("wishlist_items")
            .insert({ user_id: userId, product_handle: id })
            .then(() => {});
        } else {
          supabase
            .from("wishlist_items")
            .delete()
            .eq("user_id", userId)
            .eq("product_handle", id)
            .then(() => {});
        }
      }
    },
    [userId],
  );

  const cartCount = useCallback(
    () => Object.values(cart).reduce((s, l) => s + l.quantity, 0),
    [cart],
  );
  const cartSubtotal = useCallback(
    () => Object.values(cart).reduce((s, l) => s + l.quantity * l.selectedVariant.price, 0),
    [cart],
  );

  const openCheckout = useCallback(() => {
    if (!checkoutUrl) return;
    if (isBrowser()) {
      import("@/lib/checkoutFlag").then(({ markCheckoutPending }) => markCheckoutPending(cartId));
      window.open(checkoutUrl, "_blank");
    }
  }, [checkoutUrl, cartId]);

  const syncCart = useCallback(async () => {
    if (!cartId || syncingRef.current) return;
    syncingRef.current = true;
    try {
      const r = await fetchShopifyCart(cartId);
      if (r == null) return; // API error (e.g., 402) — preserve local state
      if (r.totalQuantity === 0) {
        resetCart();
      } else if (r.checkoutUrl && r.checkoutUrl !== checkoutUrl) {
        setCheckoutUrl(r.checkoutUrl);
      }
    } catch (e) {
      console.error("syncCart failed", e);
    } finally {
      syncingRef.current = false;
    }
  }, [cartId, checkoutUrl, resetCart]);

  return (
    <CartContext.Provider
      value={{
        cart,
        wishlist,
        addToCart,
        removeFromCart,
        updateQty,
        toggleWishlist,
        clearCart: resetCart,
        cartCount,
        cartSubtotal,
        drawerOpen,
        openCart: () => setDrawerOpen(true),
        closeCart: () => setDrawerOpen(false),
        lastAddedAt,
        checkoutUrl,
        openCheckout,
        isLoading,
        syncCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error("useCart must be used within CartProvider");
  return ctx;
}
