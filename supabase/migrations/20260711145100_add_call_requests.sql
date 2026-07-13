-- Create call_requests table
CREATE TABLE IF NOT EXISTS public.call_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    customer_id UUID NOT NULL,
    phone_number VARCHAR(20) NOT NULL,
    purpose VARCHAR(255) NOT NULL,
    status VARCHAR(50) NOT NULL DEFAULT 'Pending',
    requested_time TIMESTAMP WITH TIME ZONE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable RLS
ALTER TABLE public.call_requests ENABLE ROW LEVEL SECURITY;

-- Add basic policies
CREATE POLICY "Users can view their own call requests" ON public.call_requests FOR SELECT USING (auth.uid() = customer_id);
CREATE POLICY "Users can insert their own call requests" ON public.call_requests FOR INSERT WITH CHECK (auth.uid() = customer_id);
CREATE POLICY "Users can update their own call requests" ON public.call_requests FOR UPDATE USING (auth.uid() = customer_id);
