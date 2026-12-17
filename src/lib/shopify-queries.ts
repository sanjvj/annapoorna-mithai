import { queryOptions } from "@tanstack/react-query";
import { fetchShopifyProducts } from "@/lib/shopify";

export const productsQueryOptions = (query?: string) =>
  queryOptions({
    queryKey: ["shopify-products", query ?? "all"],
    queryFn: () => fetchShopifyProducts(50, query),
    staleTime: 5 * 60_000,
    gcTime: 30 * 60_000,
  });
