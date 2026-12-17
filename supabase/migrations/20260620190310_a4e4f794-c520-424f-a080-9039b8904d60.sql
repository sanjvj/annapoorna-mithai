
CREATE OR REPLACE FUNCTION public.compute_loyalty_tier(_lifetime INTEGER)
RETURNS public.loyalty_tier
LANGUAGE sql
IMMUTABLE
SET search_path = public
AS $$
  SELECT CASE
    WHEN _lifetime >= 5000 THEN 'platinum'::public.loyalty_tier
    WHEN _lifetime >= 2000 THEN 'gold'::public.loyalty_tier
    WHEN _lifetime >= 500  THEN 'silver'::public.loyalty_tier
    ELSE 'bronze'::public.loyalty_tier
  END;
$$;

REVOKE EXECUTE ON FUNCTION public.apply_loyalty_transaction(UUID, INTEGER, public.loyalty_reason, TEXT, JSONB) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.apply_loyalty_transaction(UUID, INTEGER, public.loyalty_reason, TEXT, JSONB) TO service_role;
