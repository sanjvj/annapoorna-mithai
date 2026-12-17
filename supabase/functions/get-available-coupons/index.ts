import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }

  try {
    const SHOPIFY_STORE_DOMAIN = Deno.env.get("SHOPIFY_STORE_DOMAIN")!;
    const SHOPIFY_ADMIN_TOKEN = Deno.env.get("SHOPIFY_ADMIN_TOKEN")!;

    const { subtotal } = await req.json();

    const rulesRes = await fetch(
      `https://${SHOPIFY_STORE_DOMAIN}/admin/api/2025-07/price_rules.json?limit=50`,
      {
        headers: {
          "X-Shopify-Access-Token": SHOPIFY_ADMIN_TOKEN,
          "Content-Type": "application/json",
        },
      },
    );

    const rulesData = await rulesRes.json();
    const priceRules = rulesData.price_rules || [];

    const coupons = [];

    for (const rule of priceRules) {
      if (rule.ends_at && new Date(rule.ends_at) < new Date()) continue;
      if (rule.starts_at && new Date(rule.starts_at) > new Date()) continue;

      const codesRes = await fetch(
        `https://${SHOPIFY_STORE_DOMAIN}/admin/api/2025-07/price_rules/${rule.id}/discount_codes.json`,
        {
          headers: {
            "X-Shopify-Access-Token": SHOPIFY_ADMIN_TOKEN,
          },
        },
      );
      const codesData = await codesRes.json();
      const codes = codesData.discount_codes || [];

      if (codes.length === 0) continue;

      const minimumAmount = parseFloat(
        rule.prerequisite_subtotal_range?.greater_than_or_equal_to || "0",
      );
      const requiresLogin =
        (rule.title || "").toLowerCase().includes("member") ||
        (rule.title || "").toLowerCase().includes("login") ||
        (rule.title || "").toLowerCase().includes("exclusive");

      const discountType = rule.value_type === "percentage" ? "percentage" : "fixed";
      const discountValue = Math.abs(parseFloat(rule.value));

      const isEligible = subtotal >= minimumAmount;
      const amountNeeded = isEligible ? 0 : Math.ceil(minimumAmount - subtotal);

      let description = "";
      if (discountType === "percentage") {
        description = `${discountValue}% off${minimumAmount > 0 ? ` on orders above ₹${minimumAmount}` : ""}`;
      } else {
        description = `₹${discountValue} off${minimumAmount > 0 ? ` on orders above ₹${minimumAmount}` : ""}`;
      }

      for (const code of codes) {
        coupons.push({
          code: code.code,
          title: rule.title || code.code,
          description,
          minimumAmount,
          discountType,
          discountValue,
          requiresLogin,
          isEligible,
          amountNeeded,
        });
      }
    }

    coupons.sort((a, b) => {
      if (a.isEligible && !b.isEligible) return -1;
      if (!a.isEligible && b.isEligible) return 1;
      return a.minimumAmount - b.minimumAmount;
    });

    return new Response(JSON.stringify({ coupons }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (err: any) {
    console.error("get-available-coupons error:", err);
    return new Response(JSON.stringify({ error: err.message, coupons: [] }), {
      status: 500,
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  }
});
