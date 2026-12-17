import { createFileRoute } from "@tanstack/react-router";
import SendAsGifts from "@/pages/SendAsGifts";

export const Route = createFileRoute("/send-as-gifts")({
  head: () => ({
    meta: [
      { title: "Send as Gifts — Annapoorna Mithai" },
      {
        name: "description",
        content:
          "Split your cart across multiple recipients with separate shipments and a single payment.",
      },
    ],
  }),
  component: SendAsGifts,
});
