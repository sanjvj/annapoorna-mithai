import { getAdminOrders, type AdminOrder } from "./order-store";

// --- NATIVE PRODUCT MANAGEMENT ---
export interface NativeProductVariant {
  label: string;
  price: number;
  originalPrice?: number;
  available: boolean;
}

export interface NativeProduct {
  id: string;
  slug: string;
  name: string;
  category: "sweets" | "savouries" | "healthy" | "gifts";
  description: string;
  ingredients: string;
  price: number;
  originalPrice?: number;
  weight: string;
  tag: "Bestseller" | "New" | "Healthy" | null;
  inStock: boolean;
  diet: "vegan" | "non-vegan";
  healthGrade: "green" | "amber" | "red";
  image: string;
  weightVariants: NativeProductVariant[];
  pieceVariants: NativeProductVariant[];
  rating: number;
  reviewCount: number;
}

const PRODUCTS_KEY = "annapoorna_native_products";

const INITIAL_NATIVE_PRODUCTS: NativeProduct[] = [];

export function getNativeProducts(): NativeProduct[] {
  if (typeof window === "undefined") return INITIAL_NATIVE_PRODUCTS;
  try {
    const raw = localStorage.getItem(PRODUCTS_KEY);
    if (!raw) {
      localStorage.setItem(PRODUCTS_KEY, JSON.stringify(INITIAL_NATIVE_PRODUCTS));
      return INITIAL_NATIVE_PRODUCTS;
    }
    return JSON.parse(raw);
  } catch {
    return INITIAL_NATIVE_PRODUCTS;
  }
}

export function saveNativeProduct(
  product: Partial<NativeProduct> & { name: string; category: NativeProduct["category"] },
): NativeProduct {
  if (typeof window === "undefined") return product as NativeProduct;
  const current = getNativeProducts();
  const slug =
    product.slug ||
    product.name
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/(^-|-$)/g, "");
  const id = product.id || `prod_${Date.now()}`;

  const fullProduct: NativeProduct = {
    id,
    slug,
    name: product.name,
    category: product.category,
    description: product.description || "Freshly made authentic Madurai sweets.",
    ingredients: product.ingredients || "Pure ingredients, ghee, spices",
    price: product.price || 100,
    originalPrice: product.originalPrice,
    weight: product.weight || "250g",
    tag: product.tag || null,
    inStock: product.inStock !== undefined ? product.inStock : true,
    diet: product.diet || "vegan",
    healthGrade: product.healthGrade || "green",
    image: product.image || "/images/products/mysore-pak.jpg",
    rating: product.rating || 5.0,
    reviewCount: product.reviewCount || 1,
    weightVariants: product.weightVariants || [
      { label: product.weight || "250g", price: product.price || 100, available: true },
    ],
    pieceVariants: product.pieceVariants || [],
  };

  const filtered = current.filter((p) => p.id !== id && p.slug !== slug);
  const updated = [fullProduct, ...filtered];

  try {
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(updated));
  } catch (err) {
    console.error("Error saving native product:", err);
  }
  return fullProduct;
}

export function deleteNativeProduct(idOrSlug: string): void {
  if (typeof window === "undefined") return;
  const current = getNativeProducts();
  const updated = current.filter((p) => p.id !== idOrSlug && p.slug !== idOrSlug);
  try {
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(updated));
  } catch (err) {
    console.error("Error deleting native product:", err);
  }
}

export function toggleNativeProductStock(idOrSlug: string): void {
  if (typeof window === "undefined") return;
  const current = getNativeProducts();
  const updated = current.map((p) =>
    p.id === idOrSlug || p.slug === idOrSlug ? { ...p, inStock: !p.inStock } : p,
  );
  try {
    localStorage.setItem(PRODUCTS_KEY, JSON.stringify(updated));
  } catch (err) {
    console.error("Error toggling product stock:", err);
  }
}

export const STORE_PRODUCTS = INITIAL_NATIVE_PRODUCTS.map((p) => ({
  name: p.name,
  category: p.category,
  basePrice: p.price,
  slug: p.slug,
}));

// --- ABANDONED CHECKOUTS ---
export interface AbandonedCheckout {
  id: string;
  customerName: string;
  email: string;
  phone: string;
  items: Array<{
    name: string;
    variant?: string;
    quantity: number;
    price: number;
  }>;
  cartTotal: number;
  createdAt: string;
  recovered: boolean;
}

const ABANDONED_KEY = "annapoorna_abandoned_checkouts";

const INITIAL_ABANDONED: AbandonedCheckout[] = [
  {
    id: "ab_1001",
    customerName: "Karthik Subramanian",
    email: "karthik.s@gmail.com",
    phone: "+91 98402 11998",
    items: [
      { name: "Pure Ghee Mysore Pak", variant: "1kg", quantity: 2, price: 900 },
      { name: "Special Karasev", variant: "500g", quantity: 1, price: 466.32 },
    ],
    cartTotal: 2266.32,
    createdAt: new Date(Date.now() - 7200000).toISOString(),
    recovered: false,
  },
  {
    id: "ab_1002",
    customerName: "Meenakshi Sundaram",
    email: "meena.sun@yahoo.com",
    phone: "+91 97910 88234",
    items: [{ name: "Assorted Mithai Gift Box", variant: "500g", quantity: 3, price: 550 }],
    cartTotal: 1650.0,
    createdAt: new Date(Date.now() - 28800000).toISOString(),
    recovered: false,
  },
];

export function getAbandonedCheckouts(): AbandonedCheckout[] {
  if (typeof window === "undefined") return INITIAL_ABANDONED;
  try {
    const raw = localStorage.getItem(ABANDONED_KEY);
    if (!raw) {
      localStorage.setItem(ABANDONED_KEY, JSON.stringify(INITIAL_ABANDONED));
      return INITIAL_ABANDONED;
    }
    return JSON.parse(raw);
  } catch {
    return INITIAL_ABANDONED;
  }
}

export function saveAbandonedCheckout(
  checkout: Omit<AbandonedCheckout, "id" | "createdAt" | "recovered">,
): void {
  if (typeof window === "undefined") return;
  const current = getAbandonedCheckouts();
  const newCheckout: AbandonedCheckout = {
    ...checkout,
    id: `ab_${Date.now()}`,
    createdAt: new Date().toISOString(),
    recovered: false,
  };
  const updated = [newCheckout, ...current];
  try {
    localStorage.setItem(ABANDONED_KEY, JSON.stringify(updated));
  } catch (err) {
    console.error("Error saving abandoned checkout:", err);
  }
}

export function markCheckoutRecovered(id: string): void {
  if (typeof window === "undefined") return;
  const current = getAbandonedCheckouts();
  const updated = current.map((c) => (c.id === id ? { ...c, recovered: true } : c));
  try {
    localStorage.setItem(ABANDONED_KEY, JSON.stringify(updated));
  } catch (err) {
    console.error("Error updating abandoned checkout:", err);
  }
}

// --- DISCOUNT COUPONS ---
export interface DiscountCoupon {
  id: string;
  code: string;
  discountType: "percentage" | "fixed_amount" | "free_shipping";
  discountValue: number;
  minOrderAmount: number;
  maxUses?: number;
  usedCount: number;
  startsAt: string;
  expiresAt?: string;
  isActive: boolean;
}

const COUPONS_KEY = "annapoorna_discount_coupons";

const INITIAL_COUPONS: DiscountCoupon[] = [
  {
    id: "coup_1",
    code: "SWEET10",
    discountType: "percentage",
    discountValue: 10,
    minOrderAmount: 1000,
    maxUses: 500,
    usedCount: 142,
    startsAt: "2026-01-01T00:00:00.000Z",
    isActive: true,
  },
  {
    id: "coup_2",
    code: "FESTIVE200",
    discountType: "fixed_amount",
    discountValue: 200,
    minOrderAmount: 1500,
    maxUses: 200,
    usedCount: 89,
    startsAt: "2026-08-01T00:00:00.000Z",
    isActive: true,
  },
  {
    id: "coup_3",
    code: "FREESHIP",
    discountType: "free_shipping",
    discountValue: 100,
    minOrderAmount: 500,
    maxUses: 1000,
    usedCount: 310,
    startsAt: "2026-01-01T00:00:00.000Z",
    isActive: true,
  },
];

export function getDiscountCoupons(): DiscountCoupon[] {
  if (typeof window === "undefined") return INITIAL_COUPONS;
  try {
    const raw = localStorage.getItem(COUPONS_KEY);
    if (!raw) {
      localStorage.setItem(COUPONS_KEY, JSON.stringify(INITIAL_COUPONS));
      return INITIAL_COUPONS;
    }
    return JSON.parse(raw);
  } catch {
    return INITIAL_COUPONS;
  }
}

export function saveDiscountCoupon(coupon: Omit<DiscountCoupon, "id" | "usedCount">): void {
  if (typeof window === "undefined") return;
  const current = getDiscountCoupons();
  const newCoupon: DiscountCoupon = {
    ...coupon,
    id: `coup_${Date.now()}`,
    code: coupon.code.toUpperCase().trim(),
    usedCount: 0,
  };
  const filtered = current.filter((c) => c.code !== newCoupon.code);
  const updated = [newCoupon, ...filtered];
  try {
    localStorage.setItem(COUPONS_KEY, JSON.stringify(updated));
  } catch (err) {
    console.error("Error saving discount coupon:", err);
  }
}

export function toggleCouponStatus(id: string): void {
  if (typeof window === "undefined") return;
  const current = getDiscountCoupons();
  const updated = current.map((c) => (c.id === id ? { ...c, isActive: !c.isActive } : c));
  try {
    localStorage.setItem(COUPONS_KEY, JSON.stringify(updated));
  } catch (err) {
    console.error("Error toggling coupon status:", err);
  }
}

export function deleteDiscountCoupon(id: string): void {
  if (typeof window === "undefined") return;
  const current = getDiscountCoupons();
  const updated = current.filter((c) => c.id !== id);
  try {
    localStorage.setItem(COUPONS_KEY, JSON.stringify(updated));
  } catch (err) {
    console.error("Error deleting coupon:", err);
  }
}

// --- DELIVERY ZONES ---
export interface DeliveryZone {
  id: string;
  zoneName: string;
  pincodes: string[];
  states: string[];
  baseRate: number;
  freeShippingThreshold?: number;
  isActive: boolean;
}

const ZONES_KEY = "annapoorna_delivery_zones";

const INITIAL_ZONES: DeliveryZone[] = [
  {
    id: "zone_1",
    zoneName: "Madurai Local Express (Same Day)",
    pincodes: ["625001", "625002", "625003", "625010", "625016", "625020"],
    states: ["Tamil Nadu"],
    baseRate: 40,
    freeShippingThreshold: 500,
    isActive: true,
  },
  {
    id: "zone_2",
    zoneName: "Tamil Nadu & South India Standard",
    pincodes: [],
    states: ["Tamil Nadu", "Kerala", "Karnataka", "Andhra Pradesh", "Telangana"],
    baseRate: 80,
    freeShippingThreshold: 1000,
    isActive: true,
  },
  {
    id: "zone_3",
    zoneName: "Rest of India (Air Express)",
    pincodes: [],
    states: ["Maharashtra", "Delhi", "Gujarat", "West Bengal", "Rajasthan", "Punjab"],
    baseRate: 150,
    freeShippingThreshold: 2000,
    isActive: true,
  },
];

export function getDeliveryZones(): DeliveryZone[] {
  if (typeof window === "undefined") return INITIAL_ZONES;
  try {
    const raw = localStorage.getItem(ZONES_KEY);
    if (!raw) {
      localStorage.setItem(ZONES_KEY, JSON.stringify(INITIAL_ZONES));
      return INITIAL_ZONES;
    }
    return JSON.parse(raw);
  } catch {
    return INITIAL_ZONES;
  }
}

export function saveDeliveryZone(zone: Omit<DeliveryZone, "id"> & { id?: string }): void {
  if (typeof window === "undefined") return;
  const current = getDeliveryZones();
  const id = zone.id || `zone_${Date.now()}`;
  const newZone: DeliveryZone = { ...zone, id };
  const filtered = current.filter((z) => z.id !== id);
  const updated = [newZone, ...filtered];
  try {
    localStorage.setItem(ZONES_KEY, JSON.stringify(updated));
  } catch (err) {
    console.error("Error saving delivery zone:", err);
  }
}

export function deleteDeliveryZone(id: string): void {
  if (typeof window === "undefined") return;
  const current = getDeliveryZones();
  const updated = current.filter((z) => z.id !== id);
  try {
    localStorage.setItem(ZONES_KEY, JSON.stringify(updated));
  } catch (err) {
    console.error("Error deleting delivery zone:", err);
  }
}

// --- CUSTOMER SEGMENTATION ---
export interface CustomerSegment {
  customerName: string;
  email: string;
  phone: string;
  totalOrders: number;
  totalSpent: number;
  avgOrderValue: number;
  lastOrderDate: string;
  segmentTag: "VIP High Value" | "Frequent Buyer" | "Regular" | "New Customer";
}

export function getCustomerSegmentation(): CustomerSegment[] {
  const orders = getAdminOrders();
  const customerMap: Record<
    string,
    {
      name: string;
      email: string;
      phone: string;
      totalSpent: number;
      ordersCount: number;
      lastDate: string;
    }
  > = {};

  orders.forEach((o) => {
    const key = (o.phone || o.email || o.customerName).trim().toLowerCase();
    if (!customerMap[key]) {
      customerMap[key] = {
        name: o.customerName,
        email: o.email,
        phone: o.phone,
        totalSpent: 0,
        ordersCount: 0,
        lastDate: o.date,
      };
    }
    if (o.paymentStatus !== "Refunded") {
      customerMap[key].totalSpent += o.total;
    }
    customerMap[key].ordersCount += 1;
    if (new Date(o.date) > new Date(customerMap[key].lastDate)) {
      customerMap[key].lastDate = o.date;
    }
  });

  const list: CustomerSegment[] = Object.values(customerMap).map((c) => {
    const avgOrderValue = c.ordersCount > 0 ? c.totalSpent / c.ordersCount : 0;
    let segmentTag: CustomerSegment["segmentTag"] = "Regular";

    if (c.totalSpent >= 2000 || c.ordersCount >= 4) {
      segmentTag = "VIP High Value";
    } else if (c.ordersCount >= 2) {
      segmentTag = "Frequent Buyer";
    } else if (new Date(c.lastDate) > new Date(Date.now() - 7 * 86400000)) {
      segmentTag = "New Customer";
    }

    return {
      customerName: c.name,
      email: c.email,
      phone: c.phone,
      totalOrders: c.ordersCount,
      totalSpent: c.totalSpent,
      avgOrderValue,
      lastOrderDate: c.lastDate,
      segmentTag,
    };
  });

  return list.sort((a, b) => b.totalSpent - a.totalSpent);
}
