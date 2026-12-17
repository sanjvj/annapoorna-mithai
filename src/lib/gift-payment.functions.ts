import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import type { Shipment } from "@/types/giftRouting";

const createOrderSchema = z.object({
  grandTotal: z.number().positive().max(1_000_000),
});

const recipientSchema = z.object({
  id: z.string(),
  name: z.string().trim().min(1).max(140),
  mobile: z.string().trim().min(6).max(24),
  addressLine1: z.string().trim().min(1).max(240),
  addressLine2: z.string().trim().max(240).optional(),
  city: z.string().trim().min(1).max(100),
  state: z.string().trim().min(1).max(100),
  pincode: z.string().trim().min(4).max(12),
});

const assignedItemSchema = z.object({
  cartItemId: z.string(),
  productName: z.string().trim().min(1).max(240),
  variantName: z.string().trim().max(240),
  variantId: z.string().trim().min(1).max(120),
  variantIdNumeric: z.string().trim().max(40),
  price: z.number().nonnegative(),
  quantity: z.number().int().positive().max(100),
  imageUrl: z.string().max(1000),
});

const shipmentSchema = z.object({
  recipient: recipientSchema,
  items: z.array(assignedItemSchema).min(1).max(100),
  subtotal: z.number().nonnegative().max(1_000_000),
});

const fulfillSchema = z.object({
  razorpayPaymentId: z.string().trim().min(1).max(120),
  razorpayOrderId: z.string().trim().min(1).max(120),
  razorpaySignature: z.string().trim().min(32).max(256),
  shipments: z.array(shipmentSchema).min(1).max(100),
  grandTotal: z.number().positive().max(1_000_000),
  discountAmount: z.number().nonnegative().max(1_000_000).optional().default(0),
  deliveryCharge: z.number().nonnegative().max(100_000).optional().default(0),
  appliedCoupon: z
    .object({
      code: z.string().trim().min(1).max(64),
      discountType: z.string().trim().max(32),
      discountValue: z.number().nonnegative().max(1_000_000),
      discountAmount: z.number().nonnegative().max(1_000_000),
    })
    .nullable()
    .optional(),
});

function getRazorpayCredentials() {
  const keyId = process.env.RAZORPAY_KEY_ID?.trim();
  const keySecret = process.env.RAZORPAY_KEY_SECRET?.trim();

  if (!keyId || !keySecret) {
    throw new Error("Razorpay credentials are not configured.");
  }
  if (!/^rzp_(test|live)_[A-Za-z0-9]+$/.test(keyId)) {
    throw new Error(
      "Razorpay Key ID format is invalid. It should look like rzp_test_xxx or rzp_live_xxx.",
    );
  }
  if (keySecret.includes(":")) {
    throw new Error(
      "Razorpay Key Secret format is invalid. Store only the secret value, not key_id:key_secret.",
    );
  }
  if (keySecret.startsWith("rzp_")) {
    throw new Error(
      "Razorpay Key Secret format is invalid. It should be the secret value, not another Key ID.",
    );
  }

  return { keyId, keySecret };
}

function extractNumericId(gid: string): string {
  if (!gid || !gid.includes("gid://")) return gid;
  return gid.split("/").pop() ?? gid;
}

async function verifyRazorpaySignature(
  razorpayOrderId: string,
  razorpayPaymentId: string,
  razorpaySignature: string,
  secret: string,
): Promise<boolean> {
  const encoder = new TextEncoder();
  const data = encoder.encode(`${razorpayOrderId}|${razorpayPaymentId}`);
  const keyData = encoder.encode(secret);
  const cryptoKey = await crypto.subtle.importKey(
    "raw",
    keyData,
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const signature = await crypto.subtle.sign("HMAC", cryptoKey, data);
  const hashHex = Array.from(new Uint8Array(signature))
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("");

  return hashHex.length === razorpaySignature.length && hashHex === razorpaySignature;
}

export const createGiftOrder = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => createOrderSchema.parse(input))
  .handler(async ({ data }) => {
    const { keyId, keySecret } = getRazorpayCredentials();
    const amountInPaise = Math.round(data.grandTotal * 100);
    const credentials = btoa(`${keyId}:${keySecret}`);

    const razorpayResponse = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: `Basic ${credentials}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: amountInPaise,
        currency: "INR",
        receipt: `gift_${Date.now()}`,
        notes: {
          type: "multi_gift_order",
          source: "annapoorna_mithai_website",
        },
      }),
    });

    const razorpayOrder = await razorpayResponse.json().catch(() => null);

    if (!razorpayResponse.ok || !razorpayOrder?.id) {
      console.error("[gift] Razorpay order creation failed", {
        status: razorpayResponse.status,
        reason: razorpayOrder?.error?.reason,
      });
      throw new Error("We could not start the payment. Please try again in a moment.");
    }

    return {
      razorpayOrderId: razorpayOrder.id as string,
      amount: razorpayOrder.amount as number,
      currency: razorpayOrder.currency as string,
      keyId,
    };
  });

export const fulfillGiftOrders = createServerFn({ method: "POST" })
  .inputValidator((input: unknown) => fulfillSchema.parse(input))
  .handler(async ({ data }) => {
    const { keyId, keySecret } = getRazorpayCredentials();
    const shopifyStoreDomain =
      process.env.SHOPIFY_STORE_DOMAIN?.trim() || "18c4dp-aw.myshopify.com";
    const shopifyAdminToken =
      process.env.SHOPIFY_ADMIN_TOKEN?.trim() || process.env.SHOPIFY_ACCESS_TOKEN?.trim();

    if (!shopifyAdminToken) {
      throw new Error("Shopify order creation is not configured.");
    }

    const isValid = await verifyRazorpaySignature(
      data.razorpayOrderId,
      data.razorpayPaymentId,
      data.razorpaySignature,
      keySecret,
    );

    if (!isValid) {
      throw new Error("Payment verification failed. Please contact support.");
    }

    // Verify the captured Razorpay order amount matches the shipment totals.
    // This prevents an attacker from paying a small amount and submitting
    // high-value shipments to be fulfilled.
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
    const shipmentsSubtotalPaise = Math.round(
      data.shipments.reduce((sum, s) => sum + s.subtotal, 0) * 100,
    );
    const discountPaise = Math.round((data.discountAmount ?? 0) * 100);
    const deliveryPaise = Math.round((data.deliveryCharge ?? 0) * 100);
    const expectedGrandPaise = Math.max(0, shipmentsSubtotalPaise - discountPaise + deliveryPaise);
    const grandTotalPaise = Math.round(data.grandTotal * 100);
    if (orderData.amount !== expectedGrandPaise || orderData.amount !== grandTotalPaise) {
      throw new Error("Payment amount does not match order totals. Order will not be fulfilled.");
    }

    // Verify the payment itself: it must belong to this order, be captured, and
    // cover the full amount. Prevents replaying an unrelated or partial payment.
    const paymentRes = await fetch(
      `https://api.razorpay.com/v1/payments/${encodeURIComponent(data.razorpayPaymentId)}`,
      { headers: { Authorization: `Basic ${rzpAuth}` } },
    );
    const paymentData = await paymentRes.json().catch(() => null);
    if (
      !paymentRes.ok ||
      paymentData?.order_id !== data.razorpayOrderId ||
      paymentData?.status !== "captured" ||
      paymentData?.amount !== expectedGrandPaise ||
      paymentData?.currency !== "INR"
    ) {
      console.error("[gift] Payment verification failed", {
        status: paymentRes.status,
        paymentStatus: paymentData?.status,
      });
      throw new Error("Payment could not be verified. Please contact support.");
    }

    const batchId = `GIFT-${Date.now()}`;
    const shopifyOrderIds: string[] = [];
    const errors: string[] = [];

    for (const shipment of data.shipments as Shipment[]) {
      const { recipient, items, subtotal } = shipment;

      try {
        const lineItems = items.map((item) => {
          const variantId = item.variantIdNumeric || extractNumericId(item.variantId);
          const parsedVariantId = Number.parseInt(variantId, 10);

          if (!Number.isFinite(parsedVariantId)) {
            throw new Error(`Invalid variant ID for ${item.productName}`);
          }

          return {
            variant_id: parsedVariantId,
            quantity: item.quantity,
          };
        });

        const nameParts = recipient.name.trim().split(/\s+/);
        const firstName = nameParts[0] || recipient.name;
        const lastName = nameParts.slice(1).join(" ") || ".";

        const orderPayload = {
          order: {
            line_items: lineItems,
            shipping_address: {
              first_name: firstName,
              last_name: lastName,
              address1: recipient.addressLine1,
              address2: recipient.addressLine2 || "",
              city: recipient.city,
              province: recipient.state,
              zip: recipient.pincode,
              country: "India",
              country_code: "IN",
              phone: recipient.mobile,
            },
            financial_status: "paid",
            tags: [
              "multi-gift-order",
              `gift-batch-${batchId}`,
              `razorpay-${data.razorpayPaymentId}`,
            ].join(","),
            note: `Gift order | Batch: ${batchId} | Payment: ${data.razorpayPaymentId} | Recipient: ${recipient.name}`,
            note_attributes: [
              { name: "Gift Batch ID", value: batchId },
              { name: "Razorpay Payment ID", value: data.razorpayPaymentId },
              { name: "Razorpay Order ID", value: data.razorpayOrderId },
              { name: "Order Type", value: "Multi-Address Gift" },
              { name: "Recipient Name", value: recipient.name },
              { name: "Recipient Mobile", value: recipient.mobile },
            ],
            transactions: [
              {
                kind: "sale",
                status: "success",
                amount: subtotal.toFixed(2),
                gateway: "Razorpay",
                authorization: data.razorpayPaymentId,
              },
            ],
            send_receipt: false,
            send_fulfillment_receipt: true,
          },
        };

        const shopifyRes = await fetch(
          `https://${shopifyStoreDomain}/admin/api/2025-07/orders.json`,
          {
            method: "POST",
            headers: {
              "X-Shopify-Access-Token": shopifyAdminToken,
              "Content-Type": "application/json",
            },
            body: JSON.stringify(orderPayload),
          },
        );

        const shopifyData = await shopifyRes.json().catch(() => null);

        if (shopifyRes.ok && shopifyData?.order?.id) {
          shopifyOrderIds.push(`#${shopifyData.order.order_number}`);
        } else {
          console.error("[gift] Shopify order creation failed", {
            status: shopifyRes.status,
            errors: shopifyData?.errors,
          });
          errors.push(`Order for ${recipient.name} could not be created. Our team will follow up.`);
          shopifyOrderIds.push(`PENDING-${recipient.name}`);
        }
      } catch (shipmentError) {
        const message = shipmentError instanceof Error ? shipmentError.message : "Unknown error";
        errors.push(`Order for ${recipient.name} failed: ${message}`);
        shopifyOrderIds.push(`ERROR-${recipient.name}`);
      }
    }

    return {
      shopifyOrderIds,
      batchId,
      paymentId: data.razorpayPaymentId,
      totalOrders: shopifyOrderIds.length,
      errors: errors.length > 0 ? errors : undefined,
    };
  });
