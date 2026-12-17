
-- Personalization columns on profiles
ALTER TABLE public.profiles
  ADD COLUMN IF NOT EXISTS taste_profile jsonb,
  ADD COLUMN IF NOT EXISTS taste_profile_completed_at timestamptz,
  ADD COLUMN IF NOT EXISTS dietary_flags text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS allergens text[] NOT NULL DEFAULT '{}',
  ADD COLUMN IF NOT EXISTS marketing_consent boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS consent_updated_at timestamptz;

-- recently_viewed
CREATE TABLE IF NOT EXISTS public.recently_viewed (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  product_handle text NOT NULL,
  viewed_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, product_handle)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.recently_viewed TO authenticated;
GRANT ALL ON public.recently_viewed TO service_role;
ALTER TABLE public.recently_viewed ENABLE ROW LEVEL SECURITY;
CREATE POLICY "users manage own recently_viewed" ON public.recently_viewed
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE INDEX IF NOT EXISTS recently_viewed_user_viewed_idx
  ON public.recently_viewed (user_id, viewed_at DESC);

-- festival_reminders (public catalog)
CREATE TABLE IF NOT EXISTS public.festival_reminders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text UNIQUE NOT NULL,
  name text NOT NULL,
  date date NOT NULL,
  description text,
  image_url text,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.festival_reminders TO anon, authenticated;
GRANT ALL ON public.festival_reminders TO service_role;
ALTER TABLE public.festival_reminders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "festivals public read" ON public.festival_reminders
  FOR SELECT TO anon, authenticated USING (true);
CREATE TRIGGER tg_festival_reminders_updated_at BEFORE UPDATE ON public.festival_reminders
  FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();

-- reorder_reminders
CREATE TABLE IF NOT EXISTS public.reorder_reminders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  product_handle text NOT NULL,
  product_title text,
  interval_days integer NOT NULL CHECK (interval_days > 0),
  next_remind_at timestamptz NOT NULL,
  is_active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, product_handle)
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.reorder_reminders TO authenticated;
GRANT ALL ON public.reorder_reminders TO service_role;
ALTER TABLE public.reorder_reminders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "users manage own reorder_reminders" ON public.reorder_reminders
  FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE TRIGGER tg_reorder_reminders_updated_at BEFORE UPDATE ON public.reorder_reminders
  FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();

-- Seed festivals (idempotent)
INSERT INTO public.festival_reminders (code, name, date, description, sort_order) VALUES
  ('diwali_2026', 'Diwali', '2026-11-08', 'Festival of lights — gift mithai boxes to family and friends.', 1),
  ('ganesh_2026', 'Ganesh Chaturthi', '2026-09-14', 'Welcome Bappa with modaks and traditional sweets.', 2),
  ('raksha_2026', 'Raksha Bandhan', '2026-08-28', 'Celebrate siblings with a curated mithai gift.', 3),
  ('holi_2027', 'Holi', '2027-03-22', 'Festival of colours — gujiya and thandai season.', 4),
  ('pongal_2027', 'Pongal', '2027-01-14', 'Harvest festival — sweet pongal and Tamil delicacies.', 5),
  ('onam_2026', 'Onam', '2026-08-26', 'Kerala harvest festival — payasam and traditional sweets.', 6),
  ('christmas_2026', 'Christmas & New Year', '2026-12-25', 'Festive gifting season — chocolates and dry fruit boxes.', 7)
ON CONFLICT (code) DO NOTHING;
