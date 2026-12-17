import { createFileRoute } from "@tanstack/react-router";
import { ShopPage } from "@/pages/ShopPage";

export const Route = createFileRoute("/shop")({
  head: () => ({
    meta: [
      { title: "Shop — Annapoorna Mithai" },
      {
        name: "description",
        content:
          "Browse our full range of handmade sweets, savouries, healthy snacks and gift boxes.",
      },
    ],
  }),
  component: () => <ShopPage />,
});
