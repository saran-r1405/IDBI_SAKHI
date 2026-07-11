
-- voice_calls
CREATE TABLE public.voice_calls (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  purpose text NOT NULL,
  status text NOT NULL DEFAULT 'scheduled',
  scheduled_at timestamptz NOT NULL DEFAULT now(),
  duration_seconds integer DEFAULT 0,
  sentiment text,
  summary text,
  recommendations text,
  next_followup date,
  language text NOT NULL DEFAULT 'en',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.voice_calls TO authenticated;
GRANT ALL ON public.voice_calls TO service_role;
ALTER TABLE public.voice_calls ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own voice_calls" ON public.voice_calls FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- customer_preferences
CREATE TABLE public.customer_preferences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  preferred_channel text NOT NULL DEFAULT 'call',
  best_contact_time text NOT NULL DEFAULT '10:00-12:00',
  response_rate numeric NOT NULL DEFAULT 0,
  engagement_score integer NOT NULL DEFAULT 50,
  updated_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.customer_preferences TO authenticated;
GRANT ALL ON public.customer_preferences TO service_role;
ALTER TABLE public.customer_preferences ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own customer_preferences" ON public.customer_preferences FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- policy_recommendations
CREATE TABLE public.policy_recommendations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  title text NOT NULL,
  category text NOT NULL,
  description text,
  premium numeric,
  cover_amount numeric,
  status text NOT NULL DEFAULT 'suggested',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.policy_recommendations TO authenticated;
GRANT ALL ON public.policy_recommendations TO service_role;
ALTER TABLE public.policy_recommendations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own policy_recommendations" ON public.policy_recommendations FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- fd_recommendations
CREATE TABLE public.fd_recommendations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  amount numeric NOT NULL,
  tenor_months integer NOT NULL,
  interest_rate numeric NOT NULL,
  expected_return numeric NOT NULL,
  status text NOT NULL DEFAULT 'suggested',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.fd_recommendations TO authenticated;
GRANT ALL ON public.fd_recommendations TO service_role;
ALTER TABLE public.fd_recommendations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own fd_recommendations" ON public.fd_recommendations FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- scheme_recommendations
CREATE TABLE public.scheme_recommendations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  scheme_name text NOT NULL,
  description text,
  eligibility text,
  benefit text,
  status text NOT NULL DEFAULT 'suggested',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.scheme_recommendations TO authenticated;
GRANT ALL ON public.scheme_recommendations TO service_role;
ALTER TABLE public.scheme_recommendations ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own scheme_recommendations" ON public.scheme_recommendations FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);

-- payment_reminders
CREATE TABLE public.payment_reminders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  type text NOT NULL,
  title text NOT NULL,
  amount numeric,
  due_date date NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  channel text NOT NULL DEFAULT 'notification',
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT, INSERT, UPDATE, DELETE ON public.payment_reminders TO authenticated;
GRANT ALL ON public.payment_reminders TO service_role;
ALTER TABLE public.payment_reminders ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own payment_reminders" ON public.payment_reminders FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
