import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const createOrderSchema = z.object({
  grandTotal: z.number().positive().max(1_000_000),
});

const deliverySchema = z.object({
  fullName: z.string().trim().min(2).max(140),
  mobile: z
    .string()
    .trim()
    .regex(/^\d{10}$/),
  email: z.string().trim().email().max(255),
  addressLine1: z.string().trim().min(1).max(240),
  addressLine2: z.string().trim().max(240).optional().default(""),
  city: z.string().trim().min(1).max(100),
  state: z.string().trim().min(1).max(100),
  pincode: z
    .string()
    .trim()
    .regex(/^\d{6}$/),
});

const cartItemSchema = z.object({
  variantId: z.string().trim().min(1).max(160),
  variantIdNumeric: z.string().trim().max(40).optional().default(""),
  productName: z.string().trim().min(1).max(240),
  variantName: z.string().trim().max(240).default(""),
  price: z.number().nonnegative(),
  quantity: z.number().int().positive().max(500),
  imageUrl: z.string().max(1000).optional().default(""),
});

const appliedCouponSchema = z
  .object({
    code: z.string().trim().min(1).max(40),
    discountType: z.enum(["percentage", "fixed"]),
    discountValue: z.number().nonnegative(),
    discountAmount: z.number().nonnegative(),
  })
  .nullable();

const fulfillSchema = z.object({
  razorpayPaymentId: z.string().trim().min(1).max(120),
  razorpayOrderId: z.string().trim().min(1).max(120),
  razorpaySignature: z.string().trim().min(32).max(256),
  deliveryDetails: deliverySchema,
  cartItems: z.array(cartItemSchema).min(1).max(200),
  subtotal: z.number().nonnegative().max(1_000_000),
  discountAmount: z.number().nonnegative().max(1_000_000),
  deliveryCharge: z.number().nonnegative().max(10_000),
  grandTotal: z.number().positive().max(1_000_000),
  appliedCoupon: appliedCouponSchema,
});

function getRazorpay() {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim();
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
  if (!keyId || !keySecret) throw new Error("Razorpay credentials are not configured.");
  return { keyId, keySecret };
}

function extractNumericId(gid: string): string {
  if (!gid || !gid.includes("gid://")) return gid;
  return gid.split("/").pop() ?? gid;
}

async function verifySig(orderId: string, paymentId: string, signature: string, secret: string) {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(`${orderId}|${paymentId}`));
  const hex = Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return hex.length === signature.length && hex === signature;
}

export const createCheckoutOrder = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => createOrderSchema.parse(input))
  .handler(async ({ data }) => {
    const { keyId, keySecret } = getRazorpay();
    const amountInPaise = Math.round(data.grandTotal * 100);
    const credentials = btoa(`${keyId}:${keySecret}`);

    const res = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: { Authorization: `Basic ${credentials}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        amount: amountInPaise,
        currency: "INR",
        receipt: `ord_${Date.now()}`,
        notes: { type: "checkout_order", source: "annapoorna_mithai_website" },
      }),
    });
    const order = await res.json().catch(() => null);
    if (!res.ok || !order?.id) {
      const desc =
        order?.error?.description || order?.error?.reason || "Razorpay rejected the order request.";
      throw new Error(`Razorpay order creation failed: ${desc}`);
    }
    return {
      razorpayOrderId: order.id as string,
      amount: order.amount as number,
      currency: order.currency as string,
      keyId,
    };
  });

export const fulfillCheckoutOrder = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => fulfillSchema.parse(input))
  .handler(async ({ data }) => {
    const { keyId, keySecret } = getRazorpay();
    const shopifyStoreDomain =
      process.env.SHOPIFY_STORE_DOMAIN?.trim() || "18c4dp-aw.myshopify.com";
    const shopifyAdminToken =
      process.env.SHOPIFY_ADMIN_TOKEN?.trim() || process.env.SHOPIFY_ACCESS_TOKEN?.trim();
    if (!shopifyAdminToken) throw new Error("Shopify order creation is not configured.");

    const valid = await verifySig(
      data.razorpayOrderId,
      data.razorpayPaymentId,
      data.razorpaySignature,
      keySecret,
    );
    if (!valid) throw new Error("Payment verification failed. Please contact support.");

    // Re-verify captured amount server-side
    const rzpAuth = btoa(`${keyId}:${keySecret}`);
    const orderRes = await fetch(
      `https://api.razorpay.com/v1/orders/${encodeURIComponent(data.razorpayOrderId)}`,
      {
        headers: { Authorization: `Basic ${rzpAuth}` },
      },
    );
    const orderData = await orderRes.json().catch(() => null);
    if (!orderRes.ok || typeof orderData?.amount !== "number" || orderData?.status !== "paid") {
      throw new Error("Could not verify the Razorpay order. Please contact support.");
    }
    const grandTotalPaise = Math.round(data.grandTotal * 100);
    if (orderData.amount !== grandTotalPaise) {
      throw new Error("Payment amount does not match order total. Order will not be fulfilled.");
    }

    const lineItems = data.cartItems.map((item) => {
      const variantId = item.variantIdNumeric || extractNumericId(item.variantId);
      const parsed = Number.parseInt(variantId, 10);
      if (!Number.isFinite(parsed)) throw new Error(`Invalid variant ID for ${item.productName}`);
      return { variant_id: parsed, quantity: item.quantity, price: item.price.toFixed(2) };
    });

    const d = data.deliveryDetails;
    const nameParts = d.fullName.trim().split(/\s+/);
    const firstName = nameParts[0] || d.fullName;
    const lastName = nameParts.slice(1).join(" ") || ".";

    const discountCodes = data.appliedCoupon
      ? [
          {
            code: data.appliedCoupon.code,
            amount: data.appliedCoupon.discountAmount.toFixed(2),
            type: data.appliedCoupon.discountType === "percentage" ? "percentage" : "fixed_amount",
          },
        ]
      : [];

    const shippingLines =
      data.deliveryCharge > 0
        ? [{ title: "Standard Delivery", price: data.deliveryCharge.toFixed(2), code: "STANDARD" }]
        : [{ title: "Free Delivery", price: "0.00", code: "FREE" }];

    const orderPayload = {
      order: {
        line_items: lineItems,
        customer: {
          first_name: firstName,
          last_name: lastName,
          email: d.email,
          phone: `+91${d.mobile}`,
        },
        email: d.email,
        phone: `+91${d.mobile}`,
        shipping_address: {
          first_name: firstName,
          last_name: lastName,
          address1: d.addressLine1,
          address2: d.addressLine2 || "",
          city: d.city,
          province: d.state,
          zip: d.pincode,
          country: "India",
          country_code: "IN",
          phone: `+91${d.mobile}`,
        },
        billing_address: {
          first_name: firstName,
          last_name: lastName,
          address1: d.addressLine1,
          address2: d.addressLine2 || "",
          city: d.city,
          province: d.state,
          zip: d.pincode,
          country: "India",
          country_code: "IN",
          phone: `+91${d.mobile}`,
        },
        discount_codes: discountCodes,
        shipping_lines: shippingLines,
        financial_status: "paid",
        tags: ["website-checkout", `razorpay-${data.razorpayPaymentId}`].join(","),
        note: `Razorpay Payment: ${data.razorpayPaymentId}`,
        note_attributes: [
          { name: "Razorpay Payment ID", value: data.razorpayPaymentId },
          { name: "Razorpay Order ID", value: data.razorpayOrderId },
          ...(data.appliedCoupon ? [{ name: "Coupon", value: data.appliedCoupon.code }] : []),
        ],
        transactions: [
          {
            kind: "sale",
            status: "success",
            amount: data.grandTotal.toFixed(2),
            gateway: "Razorpay",
            authorization: data.razorpayPaymentId,
          },
        ],
        send_receipt: true,
        send_fulfillment_receipt: true,
      },
    };

    const shopifyRes = await fetch(`https://${shopifyStoreDomain}/admin/api/2025-07/orders.json`, {
      method: "POST",
      headers: { "X-Shopify-Access-Token": shopifyAdminToken, "Content-Type": "application/json" },
      body: JSON.stringify(orderPayload),
    });
    const shopifyData = await shopifyRes.json().catch(() => null);
    if (!shopifyRes.ok || !shopifyData?.order?.id) {
      const msg = shopifyData?.errors
        ? JSON.stringify(shopifyData.errors)
        : "Unknown Shopify response";
      throw new Error(`Shopify order creation failed: ${msg}`);
    }

    return {
      shopifyOrderId: `#${shopifyData.order.order_number}`,
      orderNumber: shopifyData.order.order_number as number,
      paymentId: data.razorpayPaymentId,
    };
  });
