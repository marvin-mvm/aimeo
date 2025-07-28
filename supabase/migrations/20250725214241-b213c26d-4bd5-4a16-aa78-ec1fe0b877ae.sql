-- Fix security warnings by adding SECURITY DEFINER and search_path to the new functions

-- Update the conversations updated_at function
CREATE OR REPLACE FUNCTION public.update_conversations_updated_at()
RETURNS TRIGGER 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- Update the conversation timestamp update function
CREATE OR REPLACE FUNCTION public.update_conversation_on_message()
RETURNS TRIGGER 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $$
BEGIN
  UPDATE public.conversations 
  SET updated_at = now() 
  WHERE id = NEW.conversation_id;
  RETURN NEW;
END;
$$;

-- Update the conversation limit enforcement function
CREATE OR REPLACE FUNCTION public.enforce_conversation_limit()
RETURNS TRIGGER 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO ''
AS $$
DECLARE
  conversation_count integer;
BEGIN
  -- Count active conversations for the user
  SELECT COUNT(*) INTO conversation_count
  FROM public.conversations
  WHERE user_id = NEW.user_id AND is_active = true;
  
  -- If user already has 15 conversations, prevent creation
  IF conversation_count >= 15 THEN
    RAISE EXCEPTION 'Maximum of 15 conversations allowed per user';
  END IF;
  
  RETURN NEW;
END;
$$;