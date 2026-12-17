import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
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
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const RAZORPAY_KEY_SECRET = Deno.env.get("RAZORPAY_KEY_SECRET")!;
    const SHOPIFY_STORE_DOMAIN = Deno.env.get("SHOPIFY_STORE_DOMAIN")!;
    const SHOPIFY_ADMIN_TOKEN = Deno.env.get("SHOPIFY_ADMIN_TOKEN")!;

    const {
      razorpayPaymentId,
      razorpayOrderId,
      razorpaySignature,
      deliveryDetails,
      cartItems,
      subtotal,
      discountAmount,
      grandTotal,
      deliveryCharge,
      appliedCoupon,
    } = await req.json();

    const isValid = await verifyRazorpaySignature(
      razorpayOrderId,
      razorpayPaymentId,
      razorpaySignature,
      RAZORPAY_KEY_SECRET,
    );

    if (!isValid) {
      return new Response(JSON.stringify({ error: "Payment verification failed." }), {
        status: 400,
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const lineItems = cartItems.map((item: any) => ({
      variant_id: parseInt(extractNumericId(item.variantId), 10),
      quantity: item.quantity,
    }));

    const nameParts = (deliveryDetails.fullName || "").trim().split(" ");
    const firstName = nameParts[0] || deliveryDetails.fullName;
    const lastName = nameParts.slice(1).join(" ") || ".";

    const orderPayload = {
      order: {
        line_items: lineItems,
        customer: {
          first_name: firstName,
          last_name: lastName,
          email: deliveryDetails.email,
          phone: deliveryDetails.mobile,
        },
        shipping_address: {
          first_name: firstName,
          last_name: lastName,
          address1: deliveryDetails.addressLine1,
          address2: deliveryDetails.addressLine2 || "",
          city: deliveryDetails.city,
          province: deliveryDetails.state,
          zip: deliveryDetails.pincode,
          country: "India",
          country_code: "IN",
          phone: deliveryDetails.mobile,
        },
        email: deliveryDetails.email,
        financial_status: "paid",
        discount_codes: appliedCoupon
          ? [
              {
                code: appliedCoupon.code,
                amount: discountAmount.toString(),
                type: appliedCoupon.discountType === "percentage" ? "percentage" : "fixed_amount",
              },
            ]
          : [],
        tags: ["website-checkout", "razorpay", appliedCoupon ? `coupon-${appliedCoupon.code}` : ""]
          .filter(Boolean)
          .join(","),
        note: `Order via website | Payment: ${razorpayPaymentId}${appliedCoupon ? ` | Coupon: ${appliedCoupon.code} (-₹${discountAmount})` : ""}`,
        note_attributes: [
          { name: "Razorpay Payment ID", value: razorpayPaymentId },
          { name: "Razorpay Order ID", value: razorpayOrderId },
          { name: "Order Source", value: "Annapoorna Mithai Website" },
          ...(appliedCoupon
            ? [
                { name: "Coupon Code", value: appliedCoupon.code },
                { name: "Discount Amount", value: `₹${discountAmount}` },
              ]
            : []),
        ],
        transactions: [
          {
            kind: "sale",
            status: "success",
            amount: grandTotal.toFixed(2),
            gateway: "Razorpay",
            authorization: razorpayPaymentId,
          },
        ],
        shipping_lines:
          deliveryCharge > 0
            ? [
                {
                  title: "Standard Delivery",
                  price: deliveryCharge.toFixed(2),
                  code: "STANDARD",
                },
              ]
            : [
                {
                  title: "Free Delivery",
                  price: "0.00",
                  code: "FREE",
                },
              ],
        send_receipt: true,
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

    if (!shopifyData.order?.id) {
      console.error("Shopify order failed:", JSON.stringify(shopifyData));
      return new Response(
        JSON.stringify({
          error: "Payment captured but order creation failed. Contact support with payment ID.",
          paymentId: razorpayPaymentId,
        }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    return new Response(
      JSON.stringify({
        orderId: `#${shopifyData.order.order_number}`,
        shopifyOrderId: shopifyData.order.id,
        paymentId: razorpayPaymentId,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (err: any) {
    console.error("fulfill-checkout-order error:", err);
    return new Response(JSON.stringify({ error: err.message || "Internal server error" }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
