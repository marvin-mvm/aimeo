-- Create chatbot credit allocation table
CREATE TABLE public.chatbot_credit_allocation (
  id UUID NOT NULL DEFAULT gen_random_uuid() PRIMARY KEY,
  user_id UUID NOT NULL,
  allocated_credits INTEGER NOT NULL DEFAULT 0,
  consumed_credits INTEGER NOT NULL DEFAULT 0,
  reset_date DATE NOT NULL DEFAULT (CURRENT_DATE + INTERVAL '1 month'),
  created_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(),
  updated_at TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now()
);

-- Enable RLS
ALTER TABLE public.chatbot_credit_allocation ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Users can view their own chatbot allocation" 
ON public.chatbot_credit_allocation 
FOR SELECT 
USING (auth.uid() = user_id);

CREATE POLICY "Users can insert their own chatbot allocation" 
ON public.chatbot_credit_allocation 
FOR INSERT 
WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update their own chatbot allocation" 
ON public.chatbot_credit_allocation 
FOR UPDATE 
USING (auth.uid() = user_id);

CREATE POLICY "Users can delete their own chatbot allocation" 
ON public.chatbot_credit_allocation 
FOR DELETE 
USING (auth.uid() = user_id);

-- Create function to update timestamps
CREATE OR REPLACE FUNCTION public.update_chatbot_allocation_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger for automatic timestamp updates
CREATE TRIGGER update_chatbot_allocation_updated_at
BEFORE UPDATE ON public.chatbot_credit_allocation
FOR EACH ROW
EXECUTE FUNCTION public.update_chatbot_allocation_updated_at();

-- Function to get or create chatbot allocation
CREATE OR REPLACE FUNCTION public.get_or_create_chatbot_allocation(p_user_id UUID)
RETURNS TABLE(
  id UUID,
  allocated_credits INTEGER,
  consumed_credits INTEGER,
  remaining_credits INTEGER,
  reset_date DATE
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  allocation_record RECORD;
BEGIN
  -- Try to get existing allocation
  SELECT * INTO allocation_record
  FROM public.chatbot_credit_allocation
  WHERE user_id = p_user_id;
  
  -- If no allocation exists, create one
  IF NOT FOUND THEN
    INSERT INTO public.chatbot_credit_allocation (user_id, allocated_credits, consumed_credits, reset_date)
    VALUES (p_user_id, 0, 0, CURRENT_DATE + INTERVAL '1 month')
    RETURNING * INTO allocation_record;
  END IF;
  
  -- Check if reset is needed
  IF allocation_record.reset_date <= CURRENT_DATE THEN
    UPDATE public.chatbot_credit_allocation
    SET 
      consumed_credits = 0,
      reset_date = CURRENT_DATE + INTERVAL '1 month',
      updated_at = now()
    WHERE user_id = p_user_id
    RETURNING * INTO allocation_record;
  END IF;
  
  -- Return the allocation data
  RETURN QUERY
  SELECT 
    allocation_record.id,
    allocation_record.allocated_credits,
    allocation_record.consumed_credits,
    (allocation_record.allocated_credits - allocation_record.consumed_credits) as remaining_credits,
    allocation_record.reset_date;
END;
$$;

-- Function to consume chatbot credits
CREATE OR REPLACE FUNCTION public.consume_chatbot_credits(p_user_id UUID, p_credits_to_consume INTEGER)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  current_allocation RECORD;
  remaining_credits INTEGER;
BEGIN
  -- Get current allocation
  SELECT * INTO current_allocation
  FROM public.chatbot_credit_allocation
  WHERE user_id = p_user_id;
  
  -- If no allocation exists, return false
  IF NOT FOUND THEN
    RETURN FALSE;
  END IF;
  
  -- Check if reset is needed
  IF current_allocation.reset_date <= CURRENT_DATE THEN
    UPDATE public.chatbot_credit_allocation
    SET 
      consumed_credits = 0,
      reset_date = CURRENT_DATE + INTERVAL '1 month',
      updated_at = now()
    WHERE user_id = p_user_id;
    
    current_allocation.consumed_credits := 0;
  END IF;
  
  -- Calculate remaining credits
  remaining_credits := current_allocation.allocated_credits - current_allocation.consumed_credits;
  
  -- Check if enough credits available
  IF remaining_credits < p_credits_to_consume THEN
    RETURN FALSE;
  END IF;
  
  -- Consume credits
  UPDATE public.chatbot_credit_allocation
  SET 
    consumed_credits = consumed_credits + p_credits_to_consume,
    updated_at = now()
  WHERE user_id = p_user_id;
  
  RETURN TRUE;
END;
$$;