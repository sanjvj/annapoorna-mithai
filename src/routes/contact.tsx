import { createFileRoute } from "@tanstack/react-router";
import ContactPage from "@/pages/ContactPage";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — Annapoorna Mithai" },
      {
        name: "description",
        content: "Reach out to us — for questions, orders, gifting and bulk enquiries.",
      },
      { property: "og:title", content: "Contact — Annapoorna Mithai" },
      {
        property: "og:description",
        content: "We'd love to hear from you. Phone, email, address and FAQs.",
      },
    ],
  }),
  component: ContactPage,
});
