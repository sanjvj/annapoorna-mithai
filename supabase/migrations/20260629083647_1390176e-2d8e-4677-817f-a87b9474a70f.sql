
-- Lock down SECURITY DEFINER functions: revoke EXECUTE from anon/authenticated.
-- These functions are only invoked server-side via the service role (admin) or as triggers.
REVOKE EXECUTE ON FUNCTION public.apply_loyalty_transaction(uuid, integer, public.loyalty_reason, text, jsonb) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.lookup_referral_code(text) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.handle_new_user() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.enforce_single_default_address() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.generate_referral_code() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.compute_loyalty_tier(integer) FROM PUBLIC, anon, authenticated;

-- referral_redemptions: prevent privilege-escalation inserts from authenticated clients.
-- Redemption is performed exclusively by the server (service role) in redeemReferral().
DROP POLICY IF EXISTS "Authenticated can insert redemption" ON public.referral_redemptions;

-- reviews: ensure user_id is not exposed via public/anon SELECT.
-- Re-issue column-level SELECT grants without user_id.
REVOKE SELECT ON public.reviews FROM anon, authenticated;
GRANT SELECT (id, product_handle, rating, title, body, helpful_count, is_approved, created_at, updated_at)
  ON public.reviews TO anon, authenticated;
