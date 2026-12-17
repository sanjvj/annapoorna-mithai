import { createFileRoute } from "@tanstack/react-router";
import ProductDetailPage from "@/pages/ProductDetailPage";
import { productsQueryOptions } from "@/lib/shopify-queries";

export const Route = createFileRoute("/product/$slug")({
  head: ({ params }) => {
    const niceName = params.slug
      .split("-")
      .map((s) => s.charAt(0).toUpperCase() + s.slice(1))
      .join(" ");
    const title = `${niceName} — Annapoorna Mithai`;
    const description = `${niceName} — handmade in Madurai. Order fresh, shipped pan-India.`;
    return {
      meta: [
        { title },
        { name: "description", content: description },
        { property: "og:title", content: title },
        { property: "og:description", content: description },
      ],
    };
  },
  // Warm the shared products cache so the detail page resolves instantly.
  loader: ({ context }) => {
    void context.queryClient.prefetchQuery(productsQueryOptions());
  },
  component: RouteComponent,
});

function RouteComponent() {
  const { slug } = Route.useParams();
  return <ProductDetailPage slug={slug} />;
}
