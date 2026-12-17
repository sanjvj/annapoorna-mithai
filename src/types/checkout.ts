export interface DeliveryDetails {
  fullName: string;
  mobile: string;
  email: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  pincode: string;
}

export interface AppliedCoupon {
  code: string;
  discountType: "percentage" | "fixed";
  discountValue: number;
  discountAmount: number;
  message: string;
}

export interface AvailableCoupon {
  code: string;
  title: string;
  description: string;
  minimumAmount: number;
  discountType: "percentage" | "fixed";
  discountValue: number;
  requiresLogin: boolean;
  isEligible: boolean;
  amountNeeded: number;
}

export interface CheckoutCartItem {
  variantId: string;
  variantIdNumeric?: string;
  productName: string;
  variantName: string;
  price: number;
  quantity: number;
  imageUrl?: string;
}

export interface CheckoutOrder {
  deliveryDetails: DeliveryDetails;
  cartItems: CheckoutCartItem[];
  subtotal: number;
  discountAmount: number;
  deliveryCharge: number;
  grandTotal: number;
  appliedCoupon: AppliedCoupon | null;
  razorpayOrderId?: string;
  paymentId?: string;
}
