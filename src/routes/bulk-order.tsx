import { createFileRoute } from "@tanstack/react-router";
import BulkOrderPage from "@/pages/BulkOrderPage";

export const Route = createFileRoute("/bulk-order")({
  head: () => ({
    meta: [
      { title: "Bulk Orders — Annapoorna Mithai" },
      {
        name: "description",
        content:
          "Bulk pricing for weddings, corporate gifting, Diwali, and return gifts. Order 20+ units and save up to 20%.",
      },
      { property: "og:title", content: "Bulk Orders — Annapoorna Mithai" },
      {
        property: "og:description",
        content: "Sweet savings for bigger occasions. Up to 20% off on bulk orders.",
      },
    ],
  }),
  component: BulkOrderPage,
});
