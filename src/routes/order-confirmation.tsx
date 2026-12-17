import { createFileRoute } from "@tanstack/react-router";
import OrderConfirmationPage from "@/pages/OrderConfirmationPage";

export const Route = createFileRoute("/order-confirmation")({
  head: () => ({
    meta: [
      { title: "Order confirmed — Annapoorna Mithai" },
      { name: "description", content: "Your order has been placed." },
    ],
  }),
  component: OrderConfirmationPage,
});
