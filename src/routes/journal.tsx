import { createFileRoute } from "@tanstack/react-router";
import JournalPage from "@/pages/JournalPage";

export const Route = createFileRoute("/journal")({
  head: () => ({
    meta: [
      { title: "Journal — Annapoorna Mithai" },
      {
        name: "description",
        content: "Recipes, traditions and the heritage behind every sweet we make.",
      },
      { property: "og:title", content: "Journal — Annapoorna Mithai" },
      {
        property: "og:description",
        content: "Stories from our Madurai kitchen — heritage, ingredients and gifting ideas.",
      },
    ],
  }),
  component: JournalPage,
});
