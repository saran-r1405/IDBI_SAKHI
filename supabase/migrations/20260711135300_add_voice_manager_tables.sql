-- Create customer_preferences table
CREATE TABLE IF NOT EXISTS public.customer_preferences (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID NOT NULL, -- Assuming linking to auth.users or profiles
    preferred_channel VARCHAR(50) DEFAULT 'App',
    best_contact_time VARCHAR(100),
    language_preference VARCHAR(50) DEFAULT 'English',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create customer_engagement table
CREATE TABLE IF NOT EXISTS public.customer_engagement (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID NOT NULL,
    engagement_score INTEGER DEFAULT 0 CHECK (engagement_score >= 0 AND engagement_score <= 100),
    response_rate NUMERIC(5,2) DEFAULT 0.0,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create voice_calls table
CREATE TABLE IF NOT EXISTS public.voice_calls (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID NOT NULL,
    call_purpose VARCHAR(255) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'Scheduled',
    scheduled_at TIMESTAMP WITH TIME ZONE,
    started_at TIMESTAMP WITH TIME ZONE,
    ended_at TIMESTAMP WITH TIME ZONE,
    duration_seconds INTEGER,
    provider VARCHAR(50), -- Exotel, Twilio, etc.
    call_sid VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create call_history table
CREATE TABLE IF NOT EXISTS public.call_history (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    call_id UUID NOT NULL REFERENCES public.voice_calls(id) ON DELETE CASCADE,
    customer_name VARCHAR(255),
    purpose VARCHAR(255),
    recommendations_given TEXT,
    customer_response TEXT,
    sentiment VARCHAR(50),
    next_follow_up_date TIMESTAMP WITH TIME ZONE,
    summary TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create policy_recommendations table
CREATE TABLE IF NOT EXISTS public.policy_recommendations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID NOT NULL,
    policy_name VARCHAR(255) NOT NULL,
    policy_type VARCHAR(100),
    recommended_coverage NUMERIC,
    status VARCHAR(50) DEFAULT 'Pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create fd_recommendations table
CREATE TABLE IF NOT EXISTS public.fd_recommendations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID NOT NULL,
    recommended_amount NUMERIC NOT NULL,
    tenure_months INTEGER NOT NULL,
    interest_rate NUMERIC(5,2),
    status VARCHAR(50) DEFAULT 'Pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create scheme_recommendations table
CREATE TABLE IF NOT EXISTS public.scheme_recommendations (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID NOT NULL,
    scheme_name VARCHAR(255) NOT NULL,
    eligibility_criteria TEXT,
    status VARCHAR(50) DEFAULT 'Pending',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Create payment_reminders table
CREATE TABLE IF NOT EXISTS public.payment_reminders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID NOT NULL,
    reminder_type VARCHAR(100) NOT NULL, -- EMI, Credit Card, FD Maturity
    amount NUMERIC,
    due_date TIMESTAMP WITH TIME ZONE NOT NULL,
    status VARCHAR(50) DEFAULT 'Pending',
    notification_sent BOOLEAN DEFAULT FALSE,
    call_scheduled BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE public.customer_preferences ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customer_engagement ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.voice_calls ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.call_history ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.policy_recommendations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.fd_recommendations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.scheme_recommendations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment_reminders ENABLE ROW LEVEL SECURITY;

-- Add basic policies (can be refined later)
CREATE POLICY "Users can view their own preferences" ON public.customer_preferences FOR SELECT USING (auth.uid() = customer_id);
CREATE POLICY "Users can update their own preferences" ON public.customer_preferences FOR UPDATE USING (auth.uid() = customer_id);

CREATE POLICY "Users can view their own engagement" ON public.customer_engagement FOR SELECT USING (auth.uid() = customer_id);

CREATE POLICY "Users can view their own calls" ON public.voice_calls FOR SELECT USING (auth.uid() = customer_id);

-- Call history could be joined with voice calls to verify ownership
-- CREATE POLICY "Users can view their own call history" ON public.call_history FOR SELECT USING (EXISTS (SELECT 1 FROM voice_calls WHERE voice_calls.id = call_id AND voice_calls.customer_id = auth.uid()));

CREATE POLICY "Users can view their own policy recommendations" ON public.policy_recommendations FOR SELECT USING (auth.uid() = customer_id);
CREATE POLICY "Users can view their own fd recommendations" ON public.fd_recommendations FOR SELECT USING (auth.uid() = customer_id);
CREATE POLICY "Users can view their own scheme recommendations" ON public.scheme_recommendations FOR SELECT USING (auth.uid() = customer_id);
CREATE POLICY "Users can view their own payment reminders" ON public.payment_reminders FOR SELECT USING (auth.uid() = customer_id);
