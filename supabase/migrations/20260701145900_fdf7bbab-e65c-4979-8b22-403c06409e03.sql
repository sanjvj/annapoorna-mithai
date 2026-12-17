-- Ensure the public reviews SELECT policy only applies to the intended roles.
DROP POLICY IF EXISTS "Approved reviews are public without reviewer ids" ON public.reviews;

CREATE POLICY "Approved reviews are public without reviewer ids"
ON public.reviews
FOR SELECT
TO anon, authenticated
USING ((is_approved = true) OR (auth.uid() = user_id));

-- Re-assert column-level SELECT grants without user_id for public/anon read paths.
REVOKE SELECT ON public.reviews FROM anon, authenticated;
GRANT SELECT (id, product_handle, rating, title, body, helpful_count, is_approved, created_at, updated_at)
  ON public.reviews TO anon, authenticated;