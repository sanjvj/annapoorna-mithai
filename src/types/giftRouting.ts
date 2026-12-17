export interface Recipient {
  id: string;
  name: string;
  mobile: string;
  addressLine1: string;
  addressLine2?: string;
  city: string;
  state: string;
  pincode: string;
}

export interface AssignedItem {
  cartItemId: string;
  productName: string;
  variantName: string;
  variantId: string;
  variantIdNumeric: string;
  price: number;
  quantity: number;
  imageUrl: string;
}

export interface Shipment {
  recipient: Recipient;
  items: AssignedItem[];
  subtotal: number;
}

export interface GiftOrder {
  batchId?: string;
  shipments: Shipment[];
  grandTotal: number;
  paymentId?: string;
  razorpayOrderId?: string;
}
