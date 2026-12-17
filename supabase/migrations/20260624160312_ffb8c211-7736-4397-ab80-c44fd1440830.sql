DROP VIEW IF EXISTS public.public_reviews;

GRANT SELECT (id, product_handle, rating, title, body, helpful_count, created_at, updated_at, is_approved) ON public.reviews TO anon;

DROP POLICY IF EXISTS "Approved reviews are visible to signed-in users" ON public.reviews;
CREATE POLICY "Approved reviews are public without reviewer ids"
ON public.reviews
FOR SELECT
USING ((is_approved = true) OR (auth.uid() = user_id));