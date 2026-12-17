import { createFileRoute } from "@tanstack/react-router";
import WishlistPage from "@/pages/WishlistPage";

export const Route = createFileRoute("/wishlist")({
  head: () => ({
    meta: [
      { title: "Wishlist — Annapoorna Mithai" },
      { name: "description", content: "Sweets and savouries you've saved for later." },
    ],
  }),
  component: WishlistPage,
});
