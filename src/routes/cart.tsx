import { createFileRoute } from "@tanstack/react-router";
import CartPage from "@/pages/CartPage";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [
      { title: "Cart — Annapoorna Mithai" },
      { name: "description", content: "Review the items in your cart." },
    ],
  }),
  component: CartPage,
});
