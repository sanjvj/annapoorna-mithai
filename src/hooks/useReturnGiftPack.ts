import { useCallback, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import type { Product } from "@/data/mockData";
import { fetchReturnGiftProducts } from "@/lib/shopify";

export interface ReturnGiftPackItem {
  productId: string;
  variantId: string;
  name: string;
  image?: string;
  weightLabel: string; // e.g. "100g"
  weightGrams: number; // numeric for totals
  unitPrice: number;
}

const MIN_PACKS = 20;

function parseGrams(label: string): number {
  const m = label.match(/(\d+(?:\.\d+)?)\s*(kg|g)/i);
  if (!m) return 0;
  const n = parseFloat(m[1]);
  return /kg/i.test(m[2]) ? n * 1000 : n;
}

export const returnGiftProductsQuery = {
  queryKey: ["shopify-products", "return-gift"] as const,
  queryFn: fetchReturnGiftProducts,
  staleTime: 5 * 60_000,
};

export function useReturnGiftProducts() {
  const q = useQuery(returnGiftProductsQuery);
  return { products: (q.data ?? []) as Product[], isLoading: q.isLoading, error: q.error };
}

export function useReturnGiftPack() {
  const [items, setItems] = useState<ReturnGiftPackItem[]>([]);
  const [quantity, setQuantity] = useState<number>(MIN_PACKS);

  const add = useCallback((item: ReturnGiftPackItem) => {
    setItems((prev) => {
      const filtered = prev.filter((p) => p.productId !== item.productId);
      return [...filtered, item];
    });
  }, []);

  const remove = useCallback((productId: string) => {
    setItems((prev) => prev.filter((p) => p.productId !== productId));
  }, []);

  const clear = useCallback(() => setItems([]), []);

  const has = useCallback(
    (productId: string) => items.some((i) => i.productId === productId),
    [items],
  );
  const getSelectedVariant = useCallback(
    (productId: string) => items.find((i) => i.productId === productId)?.variantId ?? null,
    [items],
  );

  const totalGrams = useMemo(() => items.reduce((s, i) => s + i.weightGrams, 0), [items]);

  return {
    items,
    quantity,
    setQuantity,
    add,
    remove,
    clear,
    has,
    getSelectedVariant,
    totalGrams,
    MIN_PACKS,
  };
}

export { MIN_PACKS as RETURN_GIFT_MIN_PACKS, parseGrams as parseReturnGiftGrams };
