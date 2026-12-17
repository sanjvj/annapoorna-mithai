import type { PieceVariant, Product, WeightVariant } from "@/data/mockData";
import type { SelectedVariant } from "@/context/CartContext";

export interface ProductVariantChoice {
  variantId: string;
  label: string;
  type: "weight" | "pieces";
  price: number;
  originalPrice?: number;
  available: boolean;
  pieces?: number;
}

const weightChoice = (v: WeightVariant): ProductVariantChoice => ({
  variantId: v.variantId,
  label: v.label,
  type: "weight",
  price: v.price,
  originalPrice: v.originalPrice,
  available: v.available,
});

const pieceChoice = (v: PieceVariant): ProductVariantChoice => ({
  variantId: v.variantId,
  label: v.label,
  type: "pieces",
  price: v.price,
  available: v.available,
  pieces: v.pieces,
});

export function getAllVariantChoices(product: Product): ProductVariantChoice[] {
  const weights = (product.weightVariants ?? []).map(weightChoice);
  const pieces = (product.pieceVariants ?? []).map(pieceChoice);
  if (weights.length > 0 || pieces.length > 0) return [...weights, ...pieces];
  if (!product.variantId) return [];
  return [
    {
      variantId: product.variantId,
      label: product.weight || "Default",
      type: product.variantType ?? (product.orderType === "pieces" ? "pieces" : "weight"),
      price: product.price,
      originalPrice: product.originalPrice,
      available: product.inStock,
    },
  ];
}

export function getCardVariantChoices(product: Product): ProductVariantChoice[] {
  const weights = (product.weightVariants ?? []).map(weightChoice);
  if (weights.length > 0) return weights;
  const pieces = (product.pieceVariants ?? []).map(pieceChoice);
  if (pieces.length > 0) return pieces;
  return getAllVariantChoices(product);
}

export function getDefaultVariantChoice(product: Product): ProductVariantChoice | null {
  const choices = getCardVariantChoices(product);
  return choices.find((v) => v.available) ?? choices[0] ?? null;
}

export function toSelectedVariant(choice: ProductVariantChoice): SelectedVariant {
  return {
    id: choice.variantId,
    label: choice.label,
    type: choice.type,
    price: choice.price,
    originalPrice: choice.originalPrice,
  };
}

export function variantDisplayName(product: Product, selectedVariant: SelectedVariant): string {
  return `${product.name} · ${selectedVariant.label}`;
}
