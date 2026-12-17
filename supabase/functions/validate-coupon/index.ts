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

    const { code, subtotal } = await req.json();

    if (!code || !subtotal) {
      return new Response(
        JSON.stringify({ valid: false, error: "Missing coupon code or subtotal" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const upperCode = code.toUpperCase().trim();

    const searchRes = await fetch(
      `https://${SHOPIFY_STORE_DOMAIN}/admin/api/2025-07/discount_codes/lookup.json?code=${encodeURIComponent(upperCode)}`,
      {
        headers: {
          "X-Shopify-Access-Token": SHOPIFY_ADMIN_TOKEN,
        },
      },
    );

    if (searchRes.status === 404) {
      return new Response(
        JSON.stringify({ valid: false, error: "Invalid coupon code. Please check and try again." }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const discountCode = await searchRes.json();

    if (!discountCode.discount_code) {
      return new Response(
        JSON.stringify({ valid: false, error: "Invalid coupon code. Please check and try again." }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const priceRuleId = discountCode.discount_code.price_rule_id;
    const ruleRes = await fetch(
      `https://${SHOPIFY_STORE_DOMAIN}/admin/api/2025-07/price_rules/${priceRuleId}.json`,
      {
        headers: {
          "X-Shopify-Access-Token": SHOPIFY_ADMIN_TOKEN,
        },
      },
    );

    const ruleData = await ruleRes.json();
    const rule = ruleData.price_rule;

    if (!rule) {
      return new Response(JSON.stringify({ valid: false, error: "Coupon is not active." }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    if (rule.ends_at && new Date(rule.ends_at) < new Date()) {
      return new Response(JSON.stringify({ valid: false, error: "This coupon has expired." }), {
        headers: { ...corsHeaders, "Content-Type": "application/json" },
      });
    }

    const minimumAmount = parseFloat(
      rule.prerequisite_subtotal_range?.greater_than_or_equal_to || "0",
    );
    if (subtotal < minimumAmount) {
      return new Response(
        JSON.stringify({
          valid: false,
          error: `Minimum order of ₹${minimumAmount} required. Add ₹${Math.ceil(minimumAmount - subtotal)} more to use this code.`,
        }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    if (rule.usage_limit && discountCode.discount_code.usage_count >= rule.usage_limit) {
      return new Response(
        JSON.stringify({ valid: false, error: "This coupon has reached its usage limit." }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } },
      );
    }

    const discountType = rule.value_type === "percentage" ? "percentage" : "fixed";
    const discountValue = Math.abs(parseFloat(rule.value));
    let discountAmount = 0;

    if (discountType === "percentage") {
      discountAmount = Math.round((subtotal * discountValue) / 100);
    } else {
      discountAmount = Math.min(discountValue, subtotal);
    }

    const message =
      discountType === "percentage"
        ? `${discountValue}% off applied — you save ₹${discountAmount}!`
        : `₹${discountValue} off applied — you save ₹${discountAmount}!`;

    return new Response(
      JSON.stringify({
        valid: true,
        code: upperCode,
        discountType,
        discountValue,
        discountAmount,
        message,
      }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  } catch (err: any) {
    console.error("validate-coupon error:", err);
    return new Response(
      JSON.stringify({ valid: false, error: "Something went wrong. Please try again." }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } },
    );
  }
});
