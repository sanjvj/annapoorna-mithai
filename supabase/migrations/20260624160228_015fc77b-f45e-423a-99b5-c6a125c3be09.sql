DROP VIEW IF EXISTS public.public_reviews;

CREATE VIEW public.public_reviews AS
SELECT
  r.id,
  r.product_handle,
  r.rating,
  r.title,
  r.body,
  r.helpful_count,
  r.created_at,
  p.full_name AS author_name
FROM public.reviews r
LEFT JOIN public.profiles p ON p.id = r.user_id
WHERE r.is_approved = true;

GRANT SELECT ON public.public_reviews TO anon;
GRANT SELECT ON public.public_reviews TO authenticated;
GRANT ALL ON public.public_reviews TO service_role;

REVOKE SELECT ON public.reviews FROM anon;
DROP POLICY IF EXISTS "Approved reviews are public" ON public.reviews;
CREATE POLICY "Approved reviews are visible to signed-in users"
ON public.reviews
FOR SELECT
TO authenticated
USING ((is_approved = true) OR (auth.uid() = user_id));