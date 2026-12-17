import { createFileRoute } from "@tanstack/react-router";
import ReturnGiftsPage from "@/pages/ReturnGiftsPage";

export const Route = createFileRoute("/return-gifts")({
  head: () => ({
    meta: [
      { title: "Return Gifts — Annapoorna Mithai" },
      {
        name: "description",
        content:
          "Build a custom return gift pack of sweets and savouries for your wedding or function. Minimum 20 packs.",
      },
      { property: "og:title", content: "Return Gifts — Annapoorna Mithai" },
      {
        property: "og:description",
        content:
          "Curate the perfect return gift pack for your guests. Beautifully packed, pan-India delivery.",
      },
    ],
  }),
  component: ReturnGiftsPage,
});
