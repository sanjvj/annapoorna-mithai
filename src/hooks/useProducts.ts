import { useQuery } from "@tanstack/react-query";
import { productsQueryOptions } from "@/lib/shopify-queries";
import type { Product } from "@/data/mockData";
import { getNativeProducts } from "@/lib/admin-store";

export function useProducts(query?: string) {
  const q = useQuery(productsQueryOptions(query));
  const shopifyProds = (q.data ?? []) as Product[];
  const adminOverrides = getNativeProducts();

  // Apply admin overrides (e.g. price, stock status, description) ONLY to products originating from Shopify
  const map = new Map<string, Product>();
  shopifyProds.forEach((sp) => {
    const override = adminOverrides.find((o) => o.slug === sp.slug || o.id === sp.id);
    if (override) {
      map.set(sp.slug, {
        ...sp,
        name: override.name || sp.name,
        price: override.price || sp.price,
        originalPrice: override.originalPrice ?? sp.originalPrice,
        inStock: override.inStock !== undefined ? override.inStock : sp.inStock,
        description: override.description || sp.description,
        ingredients: override.ingredients || sp.ingredients,
        tag: override.tag !== undefined ? override.tag : sp.tag,
      });
    } else {
      map.set(sp.slug, sp);
    }
  });

  const productsList = Array.from(map.values());

  const filtered = query
    ? productsList.filter(
        (p) =>
          p.name.toLowerCase().includes(query.toLowerCase()) ||
          p.category.toLowerCase().includes(query.toLowerCase()),
      )
    : productsList;

  return { products: filtered, isLoading: q.isLoading, error: q.error };
}

export function useProduct(slug: string) {
  const { products, isLoading, error } = useProducts();
  const product = products.find((p) => p.slug === slug);
  return { product, isLoading, error };
}
