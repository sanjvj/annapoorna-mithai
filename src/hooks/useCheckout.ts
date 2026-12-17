import { useCallback, useMemo, useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import type {
  AppliedCoupon,
  AvailableCoupon,
  CheckoutCartItem,
  DeliveryDetails,
} from "@/types/checkout";

import { getDiscountCoupons } from "@/lib/admin-store";

const BASE_COUPON_CATALOG: Omit<AvailableCoupon, "isEligible" | "amountNeeded">[] = [
  {
    code: "WELCOME10",
    title: "Welcome offer",
    description: "10% off your first order",
    minimumAmount: 500,
    discountType: "percentage",
    discountValue: 10,
    requiresLogin: false,
  },
  {
    code: "SWEET10",
    title: "Sweet treat",
    description: "10% off on orders above ₹800",
    minimumAmount: 800,
    discountType: "percentage",
    discountValue: 10,
    requiresLogin: false,
  },
  {
    code: "BULK15",
    title: "Bulk savings",
    description: "15% off on orders above ₹1000",
    minimumAmount: 1000,
    discountType: "percentage",
    discountValue: 15,
    requiresLogin: false,
  },
  {
    code: "MEMBER20",
    title: "Member exclusive",
    description: "20% off — members only",
    minimumAmount: 500,
    discountType: "percentage",
    discountValue: 20,
    requiresLogin: true,
  },
];

function getMergedCoupons(): Omit<AvailableCoupon, "isEligible" | "amountNeeded">[] {
  try {
    const adminCoupons = getDiscountCoupons();
    const dynamicMapped = adminCoupons
      .filter((c) => c.isActive)
      .map((c) => ({
        code: c.code,
        title: `${c.code} Discount`,
        description:
          c.discountType === "percentage"
            ? `${c.discountValue}% off on your order`
            : `Flat ₹${c.discountValue} off on your order`,
        minimumAmount: c.minOrderAmount || 0,
        discountType: (c.discountType === "percentage" ? "percentage" : "fixed") as
          "percentage" | "fixed",
        discountValue: c.discountValue,
        requiresLogin: false,
      }));
    const map = new Map<string, Omit<AvailableCoupon, "isEligible" | "amountNeeded">>();
    BASE_COUPON_CATALOG.forEach((c) => map.set(c.code, c));
    dynamicMapped.forEach((c) => map.set(c.code, c));
    return Array.from(map.values());
  } catch {
    return BASE_COUPON_CATALOG;
  }
}

const EMPTY_DELIVERY: DeliveryDetails = {
  fullName: "",
  mobile: "",
  email: "",
  addressLine1: "",
  addressLine2: "",
  city: "",
  state: "",
  pincode: "",
};

export function computeDiscountAmount(
  c: Pick<AvailableCoupon, "discountType" | "discountValue">,
  subtotal: number,
) {
  if (c.discountType === "percentage") return Math.round((subtotal * c.discountValue) / 100);
  return Math.min(c.discountValue, subtotal);
}

export function useCheckout(cartItems: CheckoutCartItem[], deliveryOverride?: number | null) {
  const { isAuthenticated } = useAuth();
  const [deliveryDetails, setDeliveryDetails] = useState<DeliveryDetails>(() => {
    if (typeof window === "undefined") return EMPTY_DELIVERY;
    try {
      const raw = localStorage.getItem("am_checkout_delivery");
      if (raw) return { ...EMPTY_DELIVERY, ...JSON.parse(raw) };
    } catch {}
    return EMPTY_DELIVERY;
  });
  const [appliedCoupon, setAppliedCoupon] = useState<AppliedCoupon | null>(null);
  const [couponLoading, setCouponLoading] = useState(false);
  const [couponError, setCouponError] = useState("");
  const [availableCoupons, setAvailableCoupons] = useState<AvailableCoupon[]>([]);
  const [couponsLoading, setCouponsLoading] = useState(false);
  const [paymentStatus, setPaymentStatus] = useState<
    "idle" | "loading" | "processing" | "success" | "error"
  >("idle");
  const [errorMessage, setErrorMessage] = useState("");
  const [confirmedOrderId, setConfirmedOrderId] = useState("");
  const [confirmedPaymentId, setConfirmedPaymentId] = useState("");

  const subtotal = useMemo(
    () => cartItems.reduce((s, l) => s + l.price * l.quantity, 0),
    [cartItems],
  );

  const discountAmount = useMemo(() => {
    if (!appliedCoupon) return 0;
    return Math.min(appliedCoupon.discountAmount, subtotal);
  }, [appliedCoupon, subtotal]);

  const deliveryCharge = deliveryOverride != null ? deliveryOverride : 0;
  const grandTotal = Math.max(0, subtotal - discountAmount + deliveryCharge);

  const updateDeliveryDetails = useCallback((fields: Partial<DeliveryDetails>) => {
    setDeliveryDetails((prev) => {
      const next = { ...prev, ...fields };
      if (typeof window !== "undefined") {
        try {
          localStorage.setItem("am_checkout_delivery", JSON.stringify(next));
        } catch {}
      }
      return next;
    });
  }, []);

  const refreshAvailable = useCallback(
    (sub: number) => {
      setAvailableCoupons(
        getMergedCoupons().map((c) => {
          const meetsMinimum = sub >= c.minimumAmount;
          const isEligible = c.requiresLogin ? isAuthenticated && meetsMinimum : meetsMinimum;
          return {
            ...c,
            isEligible,
            amountNeeded: Math.max(0, c.minimumAmount - sub),
          };
        }),
      );
    },
    [isAuthenticated],
  );

  const fetchAvailableCoupons = useCallback(async () => {
    setCouponsLoading(true);
    try {
      await new Promise((r) => setTimeout(r, 200));
      refreshAvailable(subtotal);
    } finally {
      setCouponsLoading(false);
    }
  }, [refreshAvailable, subtotal]);

  // Keep eligibility synced as subtotal or membership changes
  useMemo(() => {
    if (availableCoupons.length > 0) refreshAvailable(subtotal);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subtotal, isAuthenticated]);

  const applyCoupon = useCallback(
    async (codeRaw: string) => {
      const code = codeRaw.trim().toUpperCase();
      setCouponError("");
      if (!code) {
        setCouponError("Please enter a coupon code.");
        return;
      }
      setCouponLoading(true);
      try {
        await new Promise((r) => setTimeout(r, 300));
        const match = getMergedCoupons().find((c) => c.code === code);
        if (!match) {
          setCouponError("Invalid coupon code.");
          return;
        }
        if (match.requiresLogin && !isAuthenticated) {
          setCouponError("This coupon is for members only. Please sign in to use it.");
          return;
        }
        if (subtotal < match.minimumAmount) {
          setCouponError(`Add ₹${match.minimumAmount - subtotal} more to use ${match.code}.`);
          return;
        }
        const amount = computeDiscountAmount(match, subtotal);
        setAppliedCoupon({
          code: match.code,
          discountType: match.discountType,
          discountValue: match.discountValue,
          discountAmount: amount,
          message: `${match.code} applied — you save ₹${amount}!`,
        });
      } finally {
        setCouponLoading(false);
      }
    },
    [subtotal, isAuthenticated],
  );

  const removeCoupon = useCallback(() => {
    setAppliedCoupon(null);
    setCouponError("");
  }, []);

  const resetCheckout = useCallback(() => {
    setPaymentStatus("idle");
    setErrorMessage("");
  }, []);

  return {
    isMember: isAuthenticated,
    deliveryDetails,
    appliedCoupon,
    couponLoading,
    couponError,
    availableCoupons,
    couponsLoading,
    paymentStatus,
    errorMessage,
    confirmedOrderId,
    confirmedPaymentId,
    subtotal,
    discountAmount,
    deliveryCharge,
    grandTotal,
    updateDeliveryDetails,
    applyCoupon,
    removeCoupon,
    fetchAvailableCoupons,
    resetCheckout,
    setPaymentStatus,
    setErrorMessage,
    setConfirmedOrderId,
    setConfirmedPaymentId,
  };
}

export function validateDelivery(d: DeliveryDetails): Record<string, string> {
  const errors: Record<string, string> = {};
  if (!d.fullName || d.fullName.trim().length < 2) errors.fullName = "Please enter your full name";
  if (!/^\d{10}$/.test(d.mobile)) errors.mobile = "Enter a valid 10-digit mobile number";
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(d.email)) errors.email = "Enter a valid email address";
  if (!d.addressLine1?.trim()) errors.addressLine1 = "Address is required";
  if (!d.city?.trim()) errors.city = "City is required";
  if (!d.state?.trim()) errors.state = "State is required";
  if (!/^\d{6}$/.test(d.pincode)) errors.pincode = "Enter a valid 6-digit pincode";
  return errors;
}
