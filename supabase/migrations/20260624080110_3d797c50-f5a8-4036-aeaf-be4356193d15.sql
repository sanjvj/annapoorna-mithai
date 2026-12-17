
-- Fix corporate_inquiries INSERT permissive policy + add scoped SELECT policy
DROP POLICY IF EXISTS "Anyone can submit inquiry" ON public.corporate_inquiries;
CREATE POLICY "Submit inquiry scoped to caller"
  ON public.corporate_inquiries
  FOR INSERT
  TO anon, authenticated
  WITH CHECK (
    (auth.uid() IS NULL AND user_id IS NULL)
    OR (auth.uid() IS NOT NULL AND user_id = auth.uid())
  );

CREATE POLICY "Users read their own inquiries"
  ON public.corporate_inquiries
  FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

-- Fix referrals public SELECT: restrict to owner only
DROP POLICY IF EXISTS "Anyone can lookup referral codes" ON public.referrals;
CREATE POLICY "Users read their own referral"
  ON public.referrals
  FOR SELECT
  TO authenticated
  USING (auth.uid() = referrer_id);

-- Security-definer lookup to validate a referral code without exposing rows
CREATE OR REPLACE FUNCTION public.lookup_referral_code(_code text)
RETURNS TABLE (code text, is_valid boolean)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT r.code, true AS is_valid
  FROM public.referrals r
  WHERE r.code = _code
  LIMIT 1;
$$;

REVOKE ALL ON FUNCTION public.lookup_referral_code(text) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.lookup_referral_code(text) TO anon, authenticated;
