export type Category = "sweets" | "savouries" | "healthy" | "gifts";
export type Tag = "Bestseller" | "New" | "Healthy" | null;

export interface WeightVariant {
  label: string;
  price: number;
  originalPrice?: number;
  variantId: string;
  available: boolean;
}

export interface PieceVariant {
  label: string;
  price: number;
  /** Pieces in this variant (parsed from label, e.g. 20 from "20 pieces"). */
  pieces: number;
  /** Minimum order quantity in pieces (business rule, default 20). */
  minQty: number;
  variantId: string;
  available: boolean;
}

export interface Product {
  /** Variant ID — used as the cart line key. */
  id: string;
  /** Shopify Product GraphQL ID (gid://shopify/Product/...) */
  productId: string;
  /** Default/first variant ID. */
  variantId: string;
  name: string;
  slug: string;
  category: Category;
  price: number;
  originalPrice?: number;
  weight: string;
  description: string;
  ingredients: string;
  tag: Tag;
  rating: number;
  reviewCount: number;
  inStock: boolean;
  image?: string;
  /** All non-nutrition gallery images (in Shopify order). */
  images?: Array<{ url: string; altText: string | null }>;
  /** Optional nutrition-label image identified by altText containing "nutrition". */
  nutritionImage?: { url: string; altText: string | null };
  currencyCode?: string;
  /** Which ordering modes this product supports. */
  orderType: "weight" | "pieces" | "both";
  weightVariants: WeightVariant[];
  pieceVariants: PieceVariant[];
  /** Set on synthetic cart-line products to record which variant mode was chosen. */
  variantType?: "weight" | "pieces";
  /** Original product slug — set on synthetic cart-line products so cart UI can link back. */
  sourceSlug?: string;
  /** Singapore-style health grade. Sourced from Shopify metafield `nutrition.health_grade`. */
  healthGrade?: "green" | "amber" | "red";
  /** Optional custom label text, sourced from `nutrition.health_label`. */
  healthLabel?: string;
  /** Diet type sourced from Shopify metafield `diet.type`. Defaults to 'non-vegan'. */
  diet?: "vegan" | "non-vegan";
}

/** Short summary of available variants for product cards. */
export function variantSummary(p: Product): string {
  if (p.orderType === "pieces") {
    const min = p.pieceVariants[0]?.pieces;
    return min ? `From ${min} pieces` : "By pieces";
  }
  if (p.weightVariants.length > 0) {
    return p.weightVariants.map((v) => v.label).join(" · ");
  }
  return p.weight;
}

// Products are now sourced from Shopify. Use `useProducts()` from
// `@/hooks/useProducts` to fetch them. We keep this empty array so any
// legacy import of `products` does not crash, but it should not be used.
export const products: Product[] = [];

export interface BlogPost {
  title: string;
  slug: string;
  category: string;
  readTime: string;
  excerpt: string;
  image?: string;
  link?: string;
}

const INSTAGRAM_LINK =
  "https://www.instagram.com/annapoornamithai?utm_source=ig_web_button_share_sheet&igsh=ZDNlZDc0MzIxNw==";
const FACEBOOK_LINK = "https://www.facebook.com/annapoornamithai";

export const blogPosts: BlogPost[] = [
  {
    title: "The Story Behind Mysore Pak",
    slug: "story-of-mysore-pak",
    category: "Heritage",
    readTime: "5 min read",
    excerpt:
      "A royal accident in the kitchens of the Wodeyars gave India one of its most beloved sweets.",
    image: "/images/journal/mysore-pak.jpg",
    link: INSTAGRAM_LINK,
  },
  {
    title: "Why Pure Ghee Matters",
    slug: "why-pure-ghee-matters",
    category: "Ingredients",
    readTime: "4 min read",
    excerpt: "From farm to flame — the unmistakable difference desi cow ghee makes in every bite.",
    image: "/images/journal/pure-ghee.jpg",
    link: FACEBOOK_LINK,
  },
  {
    title: "Festive Gifting, Reimagined",
    slug: "festive-gifting-reimagined",
    category: "Gifting",
    readTime: "6 min read",
    excerpt:
      "Thoughtful hampers that feel personal — how to pick the right box for the right person.",
    image: "/images/journal/festive-gifting.jpg",
    link: INSTAGRAM_LINK,
  },
];

export interface GiftTier {
  id: string;
  price: number;
  label: string;
  items: string[];
}

export const giftTiers: GiftTier[] = [
  {
    id: "gift-499",
    price: 499,
    label: "Sweet Starter",
    items: ["Kaju Katli 250g", "Motichoor Ladoo 250g", "Greeting card"],
  },
  {
    id: "gift-999",
    price: 999,
    label: "Festive Classic",
    items: [
      "Kaju Katli 250g",
      "Mysore Pak 250g",
      "Kara Boondi 200g",
      "Murukku 200g",
      "Handwritten note",
    ],
  },
  {
    id: "gift-1999",
    price: 1999,
    label: "Heritage Hamper",
    items: [
      "Mixed Sweets Box 500g",
      "Dry Fruit Laddu 250g",
      "Anjeer Barfi 250g",
      "Assorted Savouries 400g",
      "Premium gift box",
      "Silk ribbon",
    ],
  },
];

// `reviews` removed — we no longer ship fabricated testimonials. Add a real
// reviews integration (e.g., via a Shopify reviews app) when ready.
export interface Review {
  name: string;
  city: string;
  rating: number;
  title: string;
  body: string;
  initial: string;
}
export const reviews: Review[] = [];
