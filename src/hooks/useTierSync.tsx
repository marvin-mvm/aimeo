import { useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useCredits } from './useCredits';
import { useToast } from './use-toast';

interface TierSyncResult {
  tier: string;
  subscription_status: string;
  synced: boolean;
  message?: string;
}

export const useTierSync = () => {
  const { refreshCredits } = useCredits();
  const { toast } = useToast();

  const syncTier = useCallback(async (): Promise<TierSyncResult | null> => {
    try {
      const { data, error } = await supabase.functions.invoke('tier-sync');
      
      if (error) {
        console.error('Tier sync error:', error);
        toast({
          title: "Sync Warning",
          description: "Unable to verify tier status. Please refresh the page.",
          variant: "destructive",
        });
        return null;
      }

      if (data.synced) {
        console.log('Tier synced:', data.message);
        // Refresh credits to get updated tier information
        await refreshCredits();
        
        toast({
          title: "Tier Updated",
          description: data.message,
          variant: "default",
        });
      }

      return data;
    } catch (error) {
      console.error('Tier sync failed:', error);
      return null;
    }
  }, [refreshCredits, toast]);

  return { syncTier };
};