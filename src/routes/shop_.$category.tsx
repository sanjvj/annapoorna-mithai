import { createFileRoute } from "@tanstack/react-router";
import { ShopPage } from "@/pages/ShopPage";

export const Route = createFileRoute("/shop_/$category")({
  head: ({ params }) => ({
    meta: [
      {
        title: `${params.category[0].toUpperCase() + params.category.slice(1)} — Annapoorna Mithai`,
      },
      {
        name: "description",
        content: `Shop ${params.category} from Annapoorna Mithai — handmade fresh in Madurai.`,
      },
    ],
  }),
  component: CategoryShop,
});

function CategoryShop() {
  const { category } = Route.useParams();
  return <ShopPage category={category} />;
}
