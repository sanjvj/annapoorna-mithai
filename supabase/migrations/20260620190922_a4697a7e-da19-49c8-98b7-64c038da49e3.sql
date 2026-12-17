
CREATE TYPE public.subscription_cadence AS ENUM ('monthly', 'quarterly');
CREATE TYPE public.subscription_status AS ENUM ('pending', 'active', 'paused', 'cancelled');
CREATE TYPE public.delivery_status AS ENUM ('scheduled', 'fulfilled', 'skipped');

-- Plans catalog
CREATE TABLE public.subscription_plans (
  code TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  cadence public.subscription_cadence NOT NULL,
  price_inr INTEGER NOT NULL,
  discount_pct INTEGER NOT NULL DEFAULT 0,
  image_url TEXT,
  is_active BOOLEAN NOT NULL DEFAULT true,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.subscription_plans TO anon, authenticated;
GRANT ALL ON public.subscription_plans TO service_role;
ALTER TABLE public.subscription_plans ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Plans are public" ON public.subscription_plans
  FOR SELECT TO anon, authenticated USING (is_active = true);

-- Subscriptions
CREATE TABLE public.subscriptions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  plan_code TEXT NOT NULL REFERENCES public.subscription_plans(code),
  status public.subscription_status NOT NULL DEFAULT 'pending',
  next_delivery_date DATE,
  address_id UUID REFERENCES public.addresses(id) ON DELETE SET NULL,
  started_at TIMESTAMPTZ,
  cancelled_at TIMESTAMPTZ,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_subs_user ON public.subscriptions(user_id, created_at DESC);
GRANT SELECT, INSERT, UPDATE ON public.subscriptions TO authenticated;
GRANT ALL ON public.subscriptions TO service_role;
ALTER TABLE public.subscriptions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view own subscriptions" ON public.subscriptions
  FOR SELECT TO authenticated USING (auth.uid() = user_id);
CREATE POLICY "Users insert own subscriptions" ON public.subscriptions
  FOR INSERT TO authenticated WITH CHECK (auth.uid() = user_id);
CREATE POLICY "Users update own subscriptions" ON public.subscriptions
  FOR UPDATE TO authenticated USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE TRIGGER trg_subs_updated_at BEFORE UPDATE ON public.subscriptions
  FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();

-- Deliveries
CREATE TABLE public.subscription_deliveries (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subscription_id UUID NOT NULL REFERENCES public.subscriptions(id) ON DELETE CASCADE,
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  scheduled_for DATE NOT NULL,
  status public.delivery_status NOT NULL DEFAULT 'scheduled',
  shopify_order_id TEXT,
  notes TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_deliveries_sub ON public.subscription_deliveries(subscription_id, scheduled_for);
GRANT SELECT ON public.subscription_deliveries TO authenticated;
GRANT ALL ON public.subscription_deliveries TO service_role;
ALTER TABLE public.subscription_deliveries ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view own deliveries" ON public.subscription_deliveries
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

-- Seed plans
INSERT INTO public.subscription_plans (code, name, description, cadence, price_inr, discount_pct, sort_order) VALUES
  ('mithai_monthly',    'Mithai Club Monthly',    'A curated festive box of 4-5 handcrafted sweets and savouries delivered to your door each month.', 'monthly',   999, 10, 10),
  ('mithai_quarterly',  'Mithai Club Quarterly',  'A larger regional box of 8-10 specialties every three months. Best value — save 16%.',           'quarterly', 2499, 16, 20),
  ('healthy_monthly',   'Healthy Bites Monthly',  'Ragi, dates and millet-based treats — low-sugar, ghee-roasted goodness every month.',            'monthly',   799, 10, 30);
