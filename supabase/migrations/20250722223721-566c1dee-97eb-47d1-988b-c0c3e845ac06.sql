-- Create user_credits table to track credit balances and monthly resets
CREATE TABLE public.user_credits (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL UNIQUE REFERENCES auth.users(id) ON DELETE CASCADE,
  credits_remaining integer NOT NULL DEFAULT 10,
  total_credits integer NOT NULL DEFAULT 10,
  credits_reset_date date NOT NULL DEFAULT CURRENT_DATE,
  tier text NOT NULL DEFAULT 'free' CHECK (tier IN ('free', 'paid')),
  created_at timestamp with time zone NOT NULL DEFAULT now(),
  updated_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Create credit_transactions table to track credit usage
CREATE TABLE public.credit_transactions (
  id uuid NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  credits_used integer NOT NULL CHECK (credits_used > 0),
  action_type text NOT NULL CHECK (action_type IN ('ai_persona', 'ai_summary', 'search')),
  action_metadata jsonb,
  created_at timestamp with time zone NOT NULL DEFAULT now()
);

-- Enable RLS on both tables
ALTER TABLE public.user_credits ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.credit_transactions ENABLE ROW LEVEL SECURITY;

-- RLS policies for user_credits
CREATE POLICY "Users can view their own credits" 
ON public.user_credits 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can update their own credits" 
ON public.user_credits 
FOR UPDATE 
USING (auth.uid() = user_id);

-- RLS policies for credit_transactions
CREATE POLICY "Users can view their own transactions" 
ON public.credit_transactions 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can create their own transactions" 
ON public.credit_transactions 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

-- Function to initialize credits for new users
CREATE OR REPLACE FUNCTION public.initialize_user_credits()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $$
BEGIN
  INSERT INTO public.user_credits (user_id, credits_remaining, total_credits, credits_reset_date, tier)
  VALUES (
    NEW.id,
    10,
    10,
    CURRENT_DATE + INTERVAL '1 month',
    'free'
  );
  RETURN NEW;
END;
$$;

-- Function to reset monthly credits
CREATE OR REPLACE FUNCTION public.reset_monthly_credits()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $$
BEGIN
  UPDATE public.user_credits 
  SET 
    credits_remaining = total_credits,
    credits_reset_date = CURRENT_DATE + INTERVAL '1 month',
    updated_at = now()
  WHERE credits_reset_date <= CURRENT_DATE;
END;
$$;

-- Function to consume credits safely
CREATE OR REPLACE FUNCTION public.consume_credits(
  p_user_id uuid,
  p_credits_to_consume integer,
  p_action_type text,
  p_action_metadata jsonb DEFAULT NULL
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $$
DECLARE
  current_credits integer;
BEGIN
  -- Check if user has enough credits
  SELECT credits_remaining INTO current_credits
  FROM public.user_credits
  WHERE user_id = p_user_id;
  
  IF current_credits IS NULL OR current_credits < p_credits_to_consume THEN
    RETURN FALSE;
  END IF;
  
  -- Consume credits
  UPDATE public.user_credits
  SET 
    credits_remaining = credits_remaining - p_credits_to_consume,
    updated_at = now()
  WHERE user_id = p_user_id;
  
  -- Record transaction
  INSERT INTO public.credit_transactions (user_id, credits_used, action_type, action_metadata)
  VALUES (p_user_id, p_credits_to_consume, p_action_type, p_action_metadata);
  
  RETURN TRUE;
END;
$$;

-- Create trigger for new user credit initialization
CREATE TRIGGER on_auth_user_created_credits
  AFTER INSERT ON auth.users
  FOR EACH ROW 
  EXECUTE FUNCTION public.initialize_user_credits();

-- Create indexes for better performance
CREATE INDEX idx_user_credits_user_id ON public.user_credits(user_id);
CREATE INDEX idx_credit_transactions_user_id ON public.credit_transactions(user_id);
CREATE INDEX idx_credit_transactions_created_at ON public.credit_transactions(created_at);

-- Create function to update updated_at timestamp
CREATE OR REPLACE FUNCTION public.update_user_credits_updated_at()
RETURNS trigger
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- Create trigger for updating updated_at
CREATE TRIGGER update_user_credits_updated_at
  BEFORE UPDATE ON public.user_credits
  FOR EACH ROW
  EXECUTE FUNCTION public.update_user_credits_updated_at();