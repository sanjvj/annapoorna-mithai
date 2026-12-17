import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

const createRazorpayOrderSchema = z.object({
  finalTotal: z.number().positive().max(10_000_000),
});

const bulkOrderItemSchema = z.object({
  productId: z.string().trim().default(""),
  variantId: z.string().trim().optional().default(""),
  name: z.string().trim().min(1).max(240),
  variant: z.string().trim().optional().default(""),
  quantity: z.number().int().min(1).max(10000),
  unitPrice: z.number().nonnegative(),
});

const fulfillBulkOrderSchema = z.object({
  razorpayPaymentId: z.string().trim().min(1).max(120),
  razorpayOrderId: z.string().trim().min(1).max(120),
  razorpaySignature: z.string().trim().min(32).max(256),
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(120),
  phone: z.string().trim().min(8).max(20),
  company: z.string().trim().max(120).optional().default(""),
  occasion: z.string().trim().min(1).max(120),
  isReturnGift: z.boolean().default(false),
  messageCard: z.string().trim().max(300).optional().default(""),
  packaging: z.string().trim().max(300).optional().default(""),
  deliveryDate: z.string().trim().min(1).max(50),
  address: z.string().trim().min(5).max(1000),
  instructions: z.string().trim().max(1000).optional().default(""),
  items: z.array(bulkOrderItemSchema).min(1),
  subtotal: z.number().nonnegative(),
  discountAmount: z.number().nonnegative(),
  finalTotal: z.number().positive(),
});

function getRazorpay() {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim();
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();
  if (!keyId || !keySecret) throw new Error("Razorpay credentials are not configured.");
  return { keyId, keySecret };
}

function extractNumericId(gid?: string): number | null {
  if (!gid) return null;
  const lastSegment = gid.includes("/") ? (gid.split("/").pop() ?? "") : gid;
  const parsed = Number.parseInt(lastSegment, 10);
  return Number.isFinite(parsed) ? parsed : null;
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

/** Step 1: Create Razorpay Order for Bulk Purchase */
export const createBulkRazorpayOrder = createServerFn({ method: "POST" })
  .validator((input: unknown) => createRazorpayOrderSchema.parse(input))
  .handler(async ({ data }) => {
    const { keyId, keySecret } = getRazorpay();
    const amountInPaise = Math.round(data.finalTotal * 100);
    const credentials = btoa(`${keyId}:${keySecret}`);

    const res = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: { Authorization: `Basic ${credentials}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        amount: amountInPaise,
        currency: "INR",
        receipt: `bulk_${Date.now()}`,
        notes: { type: "bulk_order", source: "annapoorna_mithai_website" },
      }),
    });

    const order = await res.json().catch(() => null);
    if (!res.ok || !order?.id) {
      const desc =
        order?.error?.description ||
        order?.error?.reason ||
        "Razorpay rejected bulk order creation.";
      throw new Error(`Razorpay order creation failed: ${desc}`);
    }

    return {
      razorpayOrderId: order.id as string,
      amount: order.amount as number,
      currency: order.currency as string,
      keyId,
    };
  });

/** Step 2: Fulfill Paid Bulk Order and create entry on Shopify Admin */
export const fulfillBulkOrder = createServerFn({ method: "POST" })
  .validator((input: unknown) => fulfillBulkOrderSchema.parse(input))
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
    if (!valid) throw new Error("Bulk order payment verification failed.");

    // Server-side amount verification with Razorpay API
    const rzpAuth = btoa(`${keyId}:${keySecret}`);
    const orderRes = await fetch(
      `https://api.razorpay.com/v1/orders/${encodeURIComponent(data.razorpayOrderId)}`,
      {
        headers: { Authorization: `Basic ${rzpAuth}` },
      },
    );
    const orderData = await orderRes.json().catch(() => null);
    if (!orderRes.ok || typeof orderData?.amount !== "number" || orderData?.status !== "paid") {
      throw new Error("Could not verify Razorpay bulk payment.");
    }
    const expectedPaise = Math.round(data.finalTotal * 100);
    if (orderData.amount !== expectedPaise) {
      throw new Error("Payment amount mismatch. Order will not be fulfilled.");
    }

    const ref = "BULK-APM-" + Math.floor(100000 + Math.random() * 900000);

    const lineItems = data.items.map((item) => {
      const numVarId = extractNumericId(item.variantId) || extractNumericId(item.productId);
      if (numVarId) {
        return {
          variant_id: numVarId,
          quantity: item.quantity,
          price: item.unitPrice.toFixed(2),
        };
      }
      return {
        title: item.variant ? `${item.name} (${item.variant})` : item.name,
        quantity: item.quantity,
        price: item.unitPrice.toFixed(2),
      };
    });

    const nameParts = data.name.trim().split(/\s+/);
    const firstName = nameParts[0] || data.name;
    const lastName = nameParts.slice(1).join(" ") || ".";
    const phoneFormatted = data.phone.startsWith("+") ? data.phone : `+91${data.phone}`;

    const orderPayload = {
      order: {
        line_items: lineItems,
        customer: {
          first_name: firstName,
          last_name: lastName,
          email: data.email,
          phone: phoneFormatted,
        },
        email: data.email,
        phone: phoneFormatted,
        shipping_address: {
          first_name: firstName,
          last_name: lastName,
          address1: data.address,
          city: "Madurai",
          province: "Tamil Nadu",
          country: "India",
          country_code: "IN",
          phone: phoneFormatted,
        },
        billing_address: {
          first_name: firstName,
          last_name: lastName,
          address1: data.address,
          city: "Madurai",
          province: "Tamil Nadu",
          country: "India",
          country_code: "IN",
          phone: phoneFormatted,
        },
        financial_status: "paid",
        tags: [
          "bulk-order",
          data.occasion,
          data.isReturnGift ? "return-gift" : "",
          `razorpay-${data.razorpayPaymentId}`,
        ]
          .filter(Boolean)
          .join(","),
        note: `Paid Bulk Order (${data.occasion}) — Razorpay: ${data.razorpayPaymentId}`,
        note_attributes: [
          { name: "Bulk Reference", value: ref },
          { name: "Occasion", value: data.occasion },
          { name: "Preferred Delivery Date", value: data.deliveryDate },
          { name: "Is Return Gift", value: data.isReturnGift ? "Yes" : "No" },
          { name: "Message Card", value: data.messageCard || "None" },
          { name: "Custom Packaging", value: data.packaging || "Standard" },
          { name: "Special Instructions", value: data.instructions || "None" },
          { name: "Company", value: data.company || "Individual" },
          { name: "Razorpay Payment ID", value: data.razorpayPaymentId },
          { name: "Razorpay Order ID", value: data.razorpayOrderId },
          { name: "Discount Applied", value: `₹${data.discountAmount}` },
        ],
        transactions: [
          {
            kind: "sale",
            status: "success",
            amount: data.finalTotal.toFixed(2),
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
      headers: {
        "X-Shopify-Access-Token": shopifyAdminToken,
        "Content-Type": "application/json",
      },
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
      ref,
    };
  });
