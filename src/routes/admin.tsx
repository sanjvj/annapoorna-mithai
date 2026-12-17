import { createFileRoute } from "@tanstack/react-router";
import AdminOrdersPage from "@/pages/AdminOrdersPage";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Orders Dashboard — Annapoorna Mithai" },
      { name: "description", content: "Annapoorna Mithai Orders Control Portal" },
    ],
  }),
  component: AdminOrdersPage,
});
