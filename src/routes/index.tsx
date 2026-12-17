import { createFileRoute } from "@tanstack/react-router";
import { HomePage } from "@/pages/HomePage";
import { productsQueryOptions } from "@/lib/shopify-queries";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Annapoorna Mithai — Heritage sweets & savouries from Madurai" },
      {
        name: "description",
        content:
          "FSSAI-certified handmade sweets, savouries and gift hampers from Madurai. No preservatives, no artificial colours, shipped across India.",
      },
      { property: "og:title", content: "Annapoorna Mithai — Heritage sweets from Madurai" },
      {
        property: "og:description",
        content: "Handmade sweets and gift hampers, crafted fresh daily in Madurai.",
      },
    ],
  }),
  // Prime the product cache so repeat visits render instantly from memory.
  loader: ({ context }) => {
    void context.queryClient.prefetchQuery(productsQueryOptions());
  },
  component: HomePage,
});
