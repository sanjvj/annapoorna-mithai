
-- Enums
CREATE TYPE public.loyalty_tier AS ENUM ('bronze', 'silver', 'gold', 'platinum');
CREATE TYPE public.loyalty_reason AS ENUM ('signup_bonus', 'birthday', 'referral', 'review', 'purchase', 'redemption', 'manual_adjustment');

-- loyalty_accounts
CREATE TABLE public.loyalty_accounts (
  user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  points_balance INTEGER NOT NULL DEFAULT 0,
  lifetime_points INTEGER NOT NULL DEFAULT 0,
  tier public.loyalty_tier NOT NULL DEFAULT 'bronze',
  tier_updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.loyalty_accounts TO authenticated;
GRANT ALL ON public.loyalty_accounts TO service_role;
ALTER TABLE public.loyalty_accounts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view own loyalty account" ON public.loyalty_accounts
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

-- loyalty_transactions
CREATE TABLE public.loyalty_transactions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  points INTEGER NOT NULL,
  reason public.loyalty_reason NOT NULL,
  reference_id TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
CREATE INDEX idx_loyalty_tx_user_created ON public.loyalty_transactions(user_id, created_at DESC);
GRANT SELECT ON public.loyalty_transactions TO authenticated;
GRANT ALL ON public.loyalty_transactions TO service_role;
ALTER TABLE public.loyalty_transactions ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view own loyalty tx" ON public.loyalty_transactions
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

-- badges catalog
CREATE TABLE public.badges (
  code TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  description TEXT NOT NULL,
  icon TEXT NOT NULL,
  criteria JSONB NOT NULL DEFAULT '{}'::jsonb,
  sort_order INTEGER NOT NULL DEFAULT 0,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
GRANT SELECT ON public.badges TO anon, authenticated;
GRANT ALL ON public.badges TO service_role;
ALTER TABLE public.badges ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Badges are public" ON public.badges
  FOR SELECT TO anon, authenticated USING (true);

-- user_badges
CREATE TABLE public.user_badges (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  badge_code TEXT NOT NULL REFERENCES public.badges(code) ON DELETE CASCADE,
  earned_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  UNIQUE (user_id, badge_code)
);
GRANT SELECT ON public.user_badges TO authenticated;
GRANT ALL ON public.user_badges TO service_role;
ALTER TABLE public.user_badges ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Users view own badges" ON public.user_badges
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

-- updated_at trigger on loyalty_accounts
CREATE TRIGGER trg_loyalty_accounts_updated_at
  BEFORE UPDATE ON public.loyalty_accounts
  FOR EACH ROW EXECUTE FUNCTION public.tg_set_updated_at();

-- Helper: compute tier from lifetime points
CREATE OR REPLACE FUNCTION public.compute_loyalty_tier(_lifetime INTEGER)
RETURNS public.loyalty_tier
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT CASE
    WHEN _lifetime >= 5000 THEN 'platinum'::public.loyalty_tier
    WHEN _lifetime >= 2000 THEN 'gold'::public.loyalty_tier
    WHEN _lifetime >= 500  THEN 'silver'::public.loyalty_tier
    ELSE 'bronze'::public.loyalty_tier
  END;
$$;

-- Atomic point mutation
CREATE OR REPLACE FUNCTION public.apply_loyalty_transaction(
  _user_id UUID,
  _points INTEGER,
  _reason public.loyalty_reason,
  _reference_id TEXT DEFAULT NULL,
  _metadata JSONB DEFAULT '{}'::jsonb
)
RETURNS public.loyalty_accounts
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _account public.loyalty_accounts;
  _new_lifetime INTEGER;
  _new_balance INTEGER;
  _new_tier public.loyalty_tier;
BEGIN
  INSERT INTO public.loyalty_accounts (user_id) VALUES (_user_id)
  ON CONFLICT (user_id) DO NOTHING;

  SELECT * INTO _account FROM public.loyalty_accounts WHERE user_id = _user_id FOR UPDATE;

  _new_balance := _account.points_balance + _points;
  IF _new_balance < 0 THEN
    RAISE EXCEPTION 'Insufficient points balance';
  END IF;
  _new_lifetime := _account.lifetime_points + GREATEST(_points, 0);
  _new_tier := public.compute_loyalty_tier(_new_lifetime);

  UPDATE public.loyalty_accounts
  SET points_balance = _new_balance,
      lifetime_points = _new_lifetime,
      tier = _new_tier,
      tier_updated_at = CASE WHEN _new_tier <> _account.tier THEN now() ELSE _account.tier_updated_at END
  WHERE user_id = _user_id
  RETURNING * INTO _account;

  INSERT INTO public.loyalty_transactions (user_id, points, reason, reference_id, metadata)
  VALUES (_user_id, _points, _reason, _reference_id, COALESCE(_metadata, '{}'::jsonb));

  RETURN _account;
END;
$$;

-- Seed badges
INSERT INTO public.badges (code, name, description, icon, criteria, sort_order) VALUES
  ('first_order',     'First Bite',       'Place your first order',                'cookie',     '{"orders_min": 1}', 10),
  ('sweet_tooth',     'Sweet Tooth',      'Complete 5 orders',                     'candy',      '{"orders_min": 5}', 20),
  ('festive_shopper', 'Festive Shopper',  'Order during a festive season',         'sparkles',   '{"festive": true}', 30),
  ('gift_giver',      'Gift Giver',       'Send 3 gift orders',                    'gift',       '{"gifts_min": 3}', 40),
  ('loyalty_star',    'Loyalty Star',     'Reach Gold tier',                       'star',       '{"tier_min": "gold"}', 50),
  ('reviewer',        'Mithai Critic',    'Leave your first review',               'message-square', '{"reviews_min": 1}', 60),
  ('referrer',        'Sweet Ambassador', 'Refer a friend who places an order',    'users',      '{"referrals_min": 1}', 70);
