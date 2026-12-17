import { createFileRoute } from "@tanstack/react-router";
import AboutPage from "@/pages/AboutPage";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — Annapoorna Mithai" },
      {
        name: "description",
        content: "The story of a small Madurai kitchen that grew into a beloved sweet shop.",
      },
      { property: "og:title", content: "About — Annapoorna Mithai" },
      {
        property: "og:description",
        content:
          "Born in Madurai. Made with love. Our story, our values, and the people behind the sweets.",
      },
    ],
  }),
  component: AboutPage,
});
