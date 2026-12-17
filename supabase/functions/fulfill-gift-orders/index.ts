import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Max-Age": "86400",
};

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
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  return hashHex === razorpaySignature;
}

function extractNumericId(gid: string): string {
  if (!gid || !gid.includes("gid://")) return gid;
  return gid.split("/").pop() ?? gid;
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 204, headers: corsHeaders });
  }

  try {
    const RAZORPAY_KEY_SECRET = Deno.env.get("RAZORPAY_KEY_SECRET")!;
    const SHOPIFY_STORE_DOMAIN = Deno.env.get("SHOPIFY_STORE_DOMAIN") ?? "18c4dp-aw.myshopify.com";
    const SHOPIFY_ADMIN_TOKEN =
      Deno.env.get("SHOPIFY_ADMIN_TOKEN") ?? Deno.env.get("SHOPIFY_ACCESS_TOKEN")!;

    const { razorpayPaymentId, razorpayOrderId, razorpaySignature, shipments } = await req.json();

    if (!razorpayPaymentId || !razorpayOrderId || !razorpaySignature) {
      return new Response(JSON.stringify({ error: "Missing payment verification fields" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (!shipments || !Array.isArray(shipments) || shipments.length === 0) {
      return new Response(JSON.stringify({ error: "No shipments provided" }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const isValid = await verifyRazorpaySignature(
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
      RAZORPAY_KEY_SECRET,
    );

    if (!isValid) {
      console.error("Razorpay signature verification failed");
      return new Response(
        JSON.stringify({ error: "Payment verification failed. Please contact support." }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const batchId = `GIFT-${Date.now()}`;
    const shopifyOrderIds: string[] = [];
    const errors: string[] = [];

    for (const shipment of shipments) {
      const { recipient, items, subtotal } = shipment;

      try {
        const lineItems = items.map((item: any) => ({
          variant_id: parseInt(extractNumericId(item.variantId), 10),
          quantity: item.quantity,
        }));

        const nameParts = (recipient.name || "").trim().split(" ");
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
              `razorpay-${razorpayPaymentId}`,
            ].join(","),
            note: `Gift order | Batch: ${batchId} | Payment: ${razorpayPaymentId} | Recipient: ${recipient.name}`,
            note_attributes: [
              { name: "Gift Batch ID", value: batchId },
              { name: "Razorpay Payment ID", value: razorpayPaymentId },
              { name: "Razorpay Order ID", value: razorpayOrderId },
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
                authorization: razorpayPaymentId,
              },
            ],
            send_receipt: false,
            send_fulfillment_receipt: true,
          },
        };

        const shopifyRes = await fetch(
          `https://${SHOPIFY_STORE_DOMAIN}/admin/api/2025-07/orders.json`,
          {
            method: "POST",
            headers: {
              "X-Shopify-Access-Token": SHOPIFY_ADMIN_TOKEN,
              "Content-Type": "application/json",
            },
            body: JSON.stringify(orderPayload),
          },
        );

        const shopifyData = await shopifyRes.json();

        if (shopifyData.order?.id) {
          shopifyOrderIds.push(`#${shopifyData.order.order_number}`);
          console.log(`Created order #${shopifyData.order.order_number} for ${recipient.name}`);
        } else {
          console.error(`Shopify order failed for ${recipient.name}:`, JSON.stringify(shopifyData));
          errors.push(`Order for ${recipient.name} could not be created`);
          shopifyOrderIds.push(`PENDING-${recipient.name}`);
        }
      } catch (shipmentErr: any) {
        console.error(`Error for ${recipient.name}:`, shipmentErr);
        errors.push(`Order for ${recipient.name} failed: ${shipmentErr.message}`);
        shopifyOrderIds.push(`ERROR-${recipient.name}`);
      }
    }

    return new Response(
      JSON.stringify({
        shopifyOrderIds,
        batchId,
        paymentId: razorpayPaymentId,
        totalOrders: shopifyOrderIds.length,
        errors: errors.length > 0 ? errors : undefined,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (err: any) {
    console.error("fulfill-gift-orders critical error:", err);
    return new Response(JSON.stringify({ error: err.message || "Internal server error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
