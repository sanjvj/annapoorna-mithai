import type { Product, Category, Tag } from "@/data/mockData";

export const SHOPIFY_API_VERSION = "2025-07";
export const SHOPIFY_STORE_PERMANENT_DOMAIN = "18c4dp-aw.myshopify.com";
export const SHOPIFY_STOREFRONT_URL = `https://${SHOPIFY_STORE_PERMANENT_DOMAIN}/api/${SHOPIFY_API_VERSION}/graphql.json`;
export const SHOPIFY_STOREFRONT_TOKEN = "b137b023648bd9de5cfd0ccd97278000";

export interface ShopifyVariant {
  id: string;
  title: string;
  price: { amount: string; currencyCode: string };
  compareAtPrice?: { amount: string; currencyCode: string } | null;
  availableForSale: boolean;
  weight?: number;
  weightUnit?: string;
  selectedOptions: Array<{ name: string; value: string }>;
}

export interface ShopifyProductNode {
  id: string;
  title: string;
  description: string;
  handle: string;
  productType: string;
  tags: string[];
  vendor: string;
  priceRange: { minVariantPrice: { amount: string; currencyCode: string } };
  images: {
    edges: Array<{
      node: { url: string; altText: string | null; width?: number | null; height?: number | null };
    }>;
  };
  variants: { edges: Array<{ node: ShopifyVariant }> };
  options: Array<{ name: string; values: string[] }>;
  healthGrade?: { value: string | null } | null;
  healthLabel?: { value: string | null } | null;
  diet?: { value: string | null } | null;
}

export interface ShopifyProductEdge {
  node: ShopifyProductNode;
}

const PRODUCTS_QUERY = `
  query GetProducts($first: Int!, $query: String) {
    products(first: $first, query: $query, sortKey: TITLE) {
      edges {
        node {
          id
          title
          description
          handle
          productType
          tags
          vendor
          priceRange { minVariantPrice { amount currencyCode } }
          images(first: 20) { edges { node { url altText width height } } }
          variants(first: 10) {
            edges {
              node {
                id title availableForSale weight weightUnit
                price { amount currencyCode }
                compareAtPrice { amount currencyCode }
                selectedOptions { name value }
              }
            }
          }
          options { name values }
          healthGrade: metafield(namespace: "nutrition", key: "health_grade") { value }
          healthLabel: metafield(namespace: "nutrition", key: "health_label") { value }
          diet: metafield(namespace: "diet", key: "type") { value }
        }
      }
    }
  }
`;

const CART_QUERY = `query cart($id: ID!) { cart(id: $id) { id totalQuantity checkoutUrl } }`;

const CART_CREATE_MUTATION = `
  mutation cartCreate($input: CartInput!) {
    cartCreate(input: $input) {
      cart { id checkoutUrl lines(first: 100) { edges { node { id merchandise { ... on ProductVariant { id } } } } } }
      userErrors { field message }
    }
  }`;

const CART_LINES_ADD_MUTATION = `
  mutation cartLinesAdd($cartId: ID!, $lines: [CartLineInput!]!) {
    cartLinesAdd(cartId: $cartId, lines: $lines) {
      cart { id lines(first: 100) { edges { node { id merchandise { ... on ProductVariant { id } } } } } }
      userErrors { field message }
    }
  }`;

const CART_LINES_UPDATE_MUTATION = `
  mutation cartLinesUpdate($cartId: ID!, $lines: [CartLineUpdateInput!]!) {
    cartLinesUpdate(cartId: $cartId, lines: $lines) { cart { id } userErrors { field message } }
  }`;

const CART_LINES_REMOVE_MUTATION = `
  mutation cartLinesRemove($cartId: ID!, $lineIds: [ID!]!) {
    cartLinesRemove(cartId: $cartId, lineIds: $lineIds) { cart { id } userErrors { field message } }
  }`;

export async function storefrontApiRequest<T = any>(
  query: string,
  variables: Record<string, unknown> = {},
): Promise<{ data: T } | null> {
  const response = await fetch(SHOPIFY_STOREFRONT_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Shopify-Storefront-Access-Token": SHOPIFY_STOREFRONT_TOKEN,
    },
    body: JSON.stringify({ query, variables }),
  });
  if (response.status === 402) {
    console.error("Shopify: Payment required. Upgrade plan at https://admin.shopify.com");
    return null;
  }
  if (!response.ok) throw new Error(`Shopify HTTP ${response.status}`);
  const data = await response.json();
  if (data.errors) throw new Error(`Shopify: ${data.errors.map((e: any) => e.message).join(", ")}`);
  return data;
}

// ---- Mapping ----

function pickCategory(productType: string, tags: string[]): Category {
  const v = (productType || "").toLowerCase();
  if (v === "sweets" || v === "savouries" || v === "healthy" || v === "gifts") return v as Category;
  for (const t of tags) {
    const lt = t.toLowerCase();
    if (lt === "sweets" || lt === "savouries" || lt === "healthy" || lt === "gifts")
      return lt as Category;
  }
  return "sweets";
}

function pickTag(tags: string[]): Tag {
  for (const t of tags) {
    if (t === "Bestseller" || t === "New" || t === "Healthy") return t;
  }
  return null;
}

function pickWeight(tags: string[], variant?: ShopifyVariant): string {
  for (const t of tags) {
    if (/^\d+(\.\d+)?(g|kg)$/i.test(t)) return t;
  }
  if (variant?.weight) {
    const unit = (variant.weightUnit || "GRAMS").toLowerCase();
    if (unit.startsWith("kilo")) return `${variant.weight}kg`;
    return `${variant.weight}g`;
  }
  return "";
}

function pickIngredients(description: string): string {
  const m = description.match(/Ingredients:\s*([^.\n]+)/i);
  return m ? m[1].trim() : "";
}

function normalizeWeightLabel(value: string): string | null {
  const match = value.match(/(\d+(?:\.\d+)?)\s*(kg|kgs|kilogram|kilograms|g|gm|gms|gram|grams)\b/i);
  if (!match) return null;
  const amount = match[1].replace(/\.0$/, "");
  const unit = match[2].toLowerCase();
  return unit.startsWith("k") ? `${amount}kg` : `${amount}g`;
}

function normalizePieceLabel(value: string): { label: string; pieces: number } | null {
  const match = value.match(/(\d+)\s*(pieces?|pcs?|pc)\b/i);
  if (!match) return null;
  const pieces = parseInt(match[1], 10);
  return { label: `${pieces} pieces`, pieces };
}

function variantOptionText(v: ShopifyVariant) {
  const optionValues = v.selectedOptions
    .map((o) => o.value)
    .filter(Boolean)
    .join(" / ");
  return [optionValues, v.title].filter((x) => x && x !== "Default Title").join(" / ");
}

// SHOPIFY SETUP: To add nutrition labels
// 1. In Shopify Admin → Products → [Product] → Media
// 2. Upload the nutrition label image
// 3. Click the image → Edit alt text
// 4. Set alt text to exactly: "nutrition-label"
// 5. The website will automatically detect and show it in the collapsible section
// 6. If no image has this alt text, the section will not appear
export function shopifyToProduct(edge: ShopifyProductEdge): Product {
  const n = edge.node;
  const allVariants = n.variants.edges.map((v) => v.node);
  const variant = allVariants[0];
  const price = parseFloat(variant?.price.amount ?? n.priceRange.minVariantPrice.amount);
  const compareAt = variant?.compareAtPrice ? parseFloat(variant.compareAtPrice.amount) : undefined;
  const allImages = n.images.edges.map((e) => ({ url: e.node.url, altText: e.node.altText }));
  const isNutrition = (alt: string | null) => !!alt && /nutrition/i.test(alt);
  const galleryImages = allImages.filter((img) => !isNutrition(img.altText));
  const nutritionImage = allImages.find((img) => isNutrition(img.altText));
  const image = galleryImages[0]?.url ?? allImages[0]?.url;

  // Categorize variants by option name first, then fall back to option values/title.
  const weightVariants: import("@/data/mockData").WeightVariant[] = [];
  const pieceVariants: import("@/data/mockData").PieceVariant[] = [];
  const seenWeights = new Set<string>();
  const seenPieces = new Set<string>();
  for (const v of allVariants) {
    const text = variantOptionText(v);
    const weightOpt =
      v.selectedOptions.find((o) => /weight|size/i.test(o.name)) ??
      v.selectedOptions.find((o) => normalizeWeightLabel(o.value));
    const pieceOpt =
      v.selectedOptions.find((o) => /piece|qty|quantity/i.test(o.name)) ??
      v.selectedOptions.find((o) => normalizePieceLabel(o.value));
    const fallbackWeight = normalizeWeightLabel(text);
    const fallbackPiece = normalizePieceLabel(text);
    const weightLabel = weightOpt
      ? (normalizeWeightLabel(weightOpt.value) ?? weightOpt.value)
      : fallbackWeight;
    const pieceParsed = pieceOpt
      ? (normalizePieceLabel(pieceOpt.value) ?? fallbackPiece)
      : fallbackPiece;
    const vPrice = parseFloat(v.price.amount);
    const vCompare = v.compareAtPrice ? parseFloat(v.compareAtPrice.amount) : undefined;
    if (pieceParsed && !seenPieces.has(pieceParsed.label.toLowerCase())) {
      seenPieces.add(pieceParsed.label.toLowerCase());
      pieceVariants.push({
        label: pieceParsed.label,
        price: vPrice,
        pieces: pieceParsed.pieces,
        minQty: 20,
        variantId: v.id,
        available: v.availableForSale,
      });
    }
    if (weightLabel && !seenWeights.has(weightLabel.toLowerCase())) {
      seenWeights.add(weightLabel.toLowerCase());
      weightVariants.push({
        label: weightLabel,
        price: vPrice,
        originalPrice: vCompare && vCompare > vPrice ? vCompare : undefined,
        variantId: v.id,
        available: v.availableForSale,
      });
    }
  }

  if (weightVariants.length === 0 && pieceVariants.length === 0 && allVariants.length > 1) {
    for (const v of allVariants) {
      const label = variantOptionText(v) || pickWeight(n.tags, v) || v.title;
      if (!label || label === "Default Title" || seenWeights.has(label.toLowerCase())) continue;
      seenWeights.add(label.toLowerCase());
      const vPrice = parseFloat(v.price.amount);
      const vCompare = v.compareAtPrice ? parseFloat(v.compareAtPrice.amount) : undefined;
      weightVariants.push({
        label,
        price: vPrice,
        originalPrice: vCompare && vCompare > vPrice ? vCompare : undefined,
        variantId: v.id,
        available: v.availableForSale,
      });
    }
  }

  const orderType: "weight" | "pieces" | "both" =
    weightVariants.length > 0 && pieceVariants.length > 0
      ? "both"
      : pieceVariants.length > 0
        ? "pieces"
        : "weight";

  return {
    id: variant?.id ?? n.id,
    productId: n.id,
    variantId: variant?.id ?? "",
    name: n.title,
    slug: n.handle,
    category: pickCategory(n.productType, n.tags),
    price,
    originalPrice: compareAt && compareAt > price ? compareAt : undefined,
    weight: weightVariants[0]?.label ?? pieceVariants[0]?.label ?? pickWeight(n.tags, variant),
    description: n.description.replace(/\s*Ingredients:[^]*$/i, "").trim() || n.description,
    ingredients: pickIngredients(n.description),
    tag: pickTag(n.tags),
    rating: 0,
    reviewCount: 0,
    inStock: variant?.availableForSale ?? true,
    image,
    images: galleryImages,
    nutritionImage,
    currencyCode: variant?.price.currencyCode ?? n.priceRange.minVariantPrice.currencyCode,
    orderType,
    weightVariants,
    pieceVariants,
    healthGrade: parseHealthGrade(n.healthGrade?.value),
    healthLabel: n.healthLabel?.value?.trim() || undefined,
    diet: parseDiet(n.diet?.value),
  };
}

function parseHealthGrade(value: string | null | undefined): Product["healthGrade"] {
  if (!value) return undefined;
  const v = value.trim().toLowerCase();
  if (v === "green" || v === "healthy" || v === "a") return "green";
  if (v === "amber" || v === "yellow" || v === "balanced" || v === "b") return "amber";
  if (v === "red" || v === "indulgent" || v === "c" || v === "d") return "red";
  return undefined;
}

/** Parses Shopify diet metafield. Every Annapoorna Mithai product is
 *  vegetarian, so the badge is binary: Vegan vs Non-Vegan. Defaults to
 *  'non-vegan' when unset, because most traditional sweets contain dairy/ghee. */
function parseDiet(value: string | null | undefined): Product["diet"] {
  if (!value) return "non-vegan";
  const v = value.trim().toLowerCase();
  if (v === "vegan") return "vegan";
  return "non-vegan";
}

export async function fetchShopifyProducts(first = 50, query?: string): Promise<Product[]> {
  const res = await storefrontApiRequest<{ products: { edges: ShopifyProductEdge[] } }>(
    PRODUCTS_QUERY,
    { first, query },
  );
  if (!res) return [];
  return res.data.products.edges.map(shopifyToProduct);
}

/**
 * Fetches products tagged "return-gift" in Shopify. These power the
 * /return-gifts builder. Tag products in Shopify Admin to control the list.
 *
 * SHOPIFY ADMIN SETUP:
 * Products on this page must have a variant option named exactly "Return Weight"
 * with values like "50g", "100g", "200g". This is separate from the regular "Weight"
 * variant used on the main shop. Tag the product "return-gift" to show it here.
 */
export async function fetchReturnGiftProducts(): Promise<Product[]> {
  try {
    const res = await storefrontApiRequest<{ products: { edges: ShopifyProductEdge[] } }>(
      PRODUCTS_QUERY,
      { first: 50, query: "tag:return-gift" },
    );
    if (!res) return [];
    const mapped = res.data.products.edges.map(shopifyToReturnGiftProduct);
    return mapped.filter((p) => (p.weightVariants?.length ?? 0) > 0);
  } catch (err) {
    console.error("fetchReturnGiftProducts failed", err);
    return [];
  }
}

/**
 * Maps a Shopify product into a Product, but exposes ONLY variants whose
 * option name is exactly "Return Weight" as the weight choices. Variants
 * under the regular "Weight" option are intentionally ignored here so the
 * return-gift builder shows return-pack sizes only.
 */
function shopifyToReturnGiftProduct(edge: ShopifyProductEdge): Product {
  const base = shopifyToProduct(edge);
  const n = edge.node;
  const allVariants = n.variants.edges.map((v) => v.node);
  const weightVariants: import("@/data/mockData").WeightVariant[] = [];
  const seen = new Set<string>();
  for (const v of allVariants) {
    const opt = v.selectedOptions.find(
      (o) => o.name.toLowerCase() === "return-weight" || o.name.toLowerCase() === "return weight",
    );
    if (!opt) continue;
    const label = normalizeWeightLabel(opt.value) ?? opt.value;
    if (!label || seen.has(label.toLowerCase())) continue;
    seen.add(label.toLowerCase());
    const vPrice = parseFloat(v.price.amount);
    const vCompare = v.compareAtPrice ? parseFloat(v.compareAtPrice.amount) : undefined;
    weightVariants.push({
      label,
      price: vPrice,
      originalPrice: vCompare && vCompare > vPrice ? vCompare : undefined,
      variantId: v.id,
      available: v.availableForSale,
    });
  }
  return {
    ...base,
    weight: weightVariants[0]?.label ?? base.weight,
    weightVariants,
    pieceVariants: [],
    orderType: "weight",
  };
}

// ---- Cart ----

function formatCheckoutUrl(checkoutUrl: string): string {
  try {
    const url = new URL(checkoutUrl);
    // Remove preview_theme_id — added by Lovable preview environment
    // Shopify blocks checkout when this param is present from external domains
    url.searchParams.delete("preview_theme_id");
    return url.toString();
  } catch {
    return checkoutUrl;
  }
}

function isCartNotFoundError(
  userErrors: Array<{ field: string[] | null; message: string }>,
): boolean {
  return userErrors.some((e) => {
    const m = e.message.toLowerCase();
    return m.includes("cart not found") || m.includes("does not exist");
  });
}

export interface CartCreateResult {
  cartId: string;
  checkoutUrl: string;
  lineId: string;
}

export async function createShopifyCart(
  variantId: string,
  quantity: number,
): Promise<CartCreateResult | null> {
  const data = await storefrontApiRequest<any>(CART_CREATE_MUTATION, {
    input: { lines: [{ quantity, merchandiseId: variantId }] },
  });
  if (!data) return null;
  const r = data.data.cartCreate;
  if (r.userErrors?.length) {
    console.error("cartCreate", r.userErrors);
    return null;
  }
  const cart = r.cart;
  const lineId = cart.lines.edges[0]?.node?.id;
  if (!cart?.checkoutUrl || !lineId) return null;
  return { cartId: cart.id, checkoutUrl: formatCheckoutUrl(cart.checkoutUrl), lineId };
}

export async function addLineToShopifyCart(
  cartId: string,
  variantId: string,
  quantity: number,
): Promise<{ success: boolean; lineId?: string; cartNotFound?: boolean }> {
  const data = await storefrontApiRequest<any>(CART_LINES_ADD_MUTATION, {
    cartId,
    lines: [{ quantity, merchandiseId: variantId }],
  });
  if (!data) return { success: false };
  const r = data.data.cartLinesAdd;
  const userErrors = r?.userErrors || [];
  if (isCartNotFoundError(userErrors)) return { success: false, cartNotFound: true };
  if (userErrors.length) {
    console.error("cartLinesAdd", userErrors);
    return { success: false };
  }
  const lines = r?.cart?.lines?.edges || [];
  const newLine = lines.find((l: any) => l.node.merchandise.id === variantId);
  return { success: true, lineId: newLine?.node?.id };
}

export async function updateShopifyCartLine(
  cartId: string,
  lineId: string,
  quantity: number,
): Promise<{ success: boolean; cartNotFound?: boolean }> {
  const data = await storefrontApiRequest<any>(CART_LINES_UPDATE_MUTATION, {
    cartId,
    lines: [{ id: lineId, quantity }],
  });
  if (!data) return { success: false };
  const userErrors = data.data.cartLinesUpdate?.userErrors || [];
  if (isCartNotFoundError(userErrors)) return { success: false, cartNotFound: true };
  if (userErrors.length) {
    console.error("cartLinesUpdate", userErrors);
    return { success: false };
  }
  return { success: true };
}

export async function removeLineFromShopifyCart(
  cartId: string,
  lineId: string,
): Promise<{ success: boolean; cartNotFound?: boolean }> {
  const data = await storefrontApiRequest<any>(CART_LINES_REMOVE_MUTATION, {
    cartId,
    lineIds: [lineId],
  });
  if (!data) return { success: false };
  const userErrors = data.data.cartLinesRemove?.userErrors || [];
  if (isCartNotFoundError(userErrors)) return { success: false, cartNotFound: true };
  if (userErrors.length) {
    console.error("cartLinesRemove", userErrors);
    return { success: false };
  }
  return { success: true };
}

export async function fetchShopifyCart(
  cartId: string,
): Promise<{ totalQuantity: number; checkoutUrl: string } | null> {
  const data = await storefrontApiRequest<any>(CART_QUERY, { id: cartId });
  if (!data) return null;
  const c = data.data?.cart;
  if (!c) return null;
  return { totalQuantity: c.totalQuantity, checkoutUrl: formatCheckoutUrl(c.checkoutUrl) };
}

// ---- Shipping rates (Shopify-calculated) ----

export interface ShopifyShippingOption {
  handle: string;
  title: string;
  amount: number;
  currencyCode: string;
}

export interface ShippingAddressInput {
  firstName?: string;
  lastName?: string;
  address1: string;
  address2?: string;
  city: string;
  province: string;
  zip: string;
  phone?: string;
  country?: string; // default India
}

const CART_RATES_MUTATION = `
  mutation cartCreateRates($input: CartInput!) {
    cartCreate(input: $input) {
      cart {
        id
        deliveryGroups(first: 5, withCarrierRates: true) {
          edges {
            node {
              deliveryOptions {
                handle
                title
                estimatedCost { amount currencyCode }
              }
            }
          }
        }
      }
      userErrors { field message }
    }
  }
`;

/**
 * Fetches live shipping options from Shopify for the given cart lines + address.
 * Returns all delivery options (rate names configured in Shopify Shipping settings).
 * Caller picks the cheapest. Returns [] if Shopify has no rates (e.g. unsupported
 * pincode) or if the call fails — UI should treat empty as "no delivery available".
 */
export async function fetchShopifyShippingRates(
  lines: Array<{ variantId: string; quantity: number }>,
  address: ShippingAddressInput,
): Promise<ShopifyShippingOption[]> {
  if (lines.length === 0) return [];
  try {
    const res = await storefrontApiRequest<any>(CART_RATES_MUTATION, {
      input: {
        lines: lines.map((l) => ({ merchandiseId: l.variantId, quantity: l.quantity })),
        buyerIdentity: {
          countryCode: "IN",
          deliveryAddressPreferences: [
            {
              deliveryAddress: {
                firstName: address.firstName || "Customer",
                lastName: address.lastName || ".",
                address1: address.address1,
                address2: address.address2 || "",
                city: address.city,
                province: address.province,
                zip: address.zip,
                country: address.country || "India",
                phone: address.phone,
              },
            },
          ],
        },
      },
    });
    if (!res) return [];
    const r = res.data?.cartCreate;
    if (r?.userErrors?.length) console.warn("shipping rates userErrors", r.userErrors);
    const groups = r?.cart?.deliveryGroups?.edges ?? [];
    const seen = new Set<string>();
    const opts: ShopifyShippingOption[] = [];
    for (const g of groups) {
      for (const o of g.node.deliveryOptions ?? []) {
        if (seen.has(o.handle)) continue;
        seen.add(o.handle);
        opts.push({
          handle: o.handle,
          title: o.title,
          amount: parseFloat(o.estimatedCost.amount),
          currencyCode: o.estimatedCost.currencyCode,
        });
      }
    }
    return opts;
  } catch (err) {
    console.error("fetchShopifyShippingRates failed", err);
    return [];
  }
}
