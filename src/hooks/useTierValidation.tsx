import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface TierValidationResult {
  isAllowed: boolean;
  reason: string;
  tier: string;
}

export const useTierValidation = () => {
  const [isValidating, setIsValidating] = useState(false);
  const { toast } = useToast();

  const validateTierAction = async (action: string, profileId?: string): Promise<TierValidationResult> => {
    setIsValidating(true);
    
    try {
      const { data, error } = await supabase.functions.invoke('tier-validation', {
        body: { action, profileId }
      });

      if (error) {
        console.error('Tier validation error:', error);
        return {
          isAllowed: false,
          reason: 'Validation failed',
          tier: 'free'
        };
      }

      if (!data.isAllowed) {
        toast({
          title: "Upgrade Required",
          description: data.reason,
          variant: "destructive"
        });
      }

      return data;
    } catch (error) {
      console.error('Tier validation error:', error);
      return {
        isAllowed: false,
        reason: 'Validation failed',
        tier: 'free'
      };
    } finally {
      setIsValidating(false);
    }
  };

  return {
    validateTierAction,
    isValidating
  };
};