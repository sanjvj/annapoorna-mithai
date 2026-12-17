REVOKE EXECUTE ON FUNCTION public.lookup_referral_code(text) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.lookup_referral_code(text) TO service_role;