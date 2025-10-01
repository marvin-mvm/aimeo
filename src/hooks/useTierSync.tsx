import { useCallback, useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useCredits } from './useCredits';
import { useToast } from './use-toast';
import { tierLogger } from '@/utils/tierLogger';

interface TierSyncResult {
  tier: string;
  subscription_status: string;
  synced: boolean;
  message?: string;
}

export const useTierSync = () => {
  const { refreshCredits } = useCredits();
  const { toast } = useToast();
  const [syncing, setSyncing] = useState(false);

  const syncTier = useCallback(async (reason?: string): Promise<TierSyncResult | null> => {
    if (syncing) {
      console.log('Sync already in progress, skipping...');
      return null;
    }

    setSyncing(true);
    tierLogger.trackSyncAttempt(reason || 'manual_sync');

    try {
      const { data, error } = await supabase.functions.invoke('tier-sync', {
        method: 'POST'
      });
      
      if (error) {
        console.error('Tier sync error:', error);
        tierLogger.trackSyncFailure(error.message || 'Unknown error');
        
        toast({
          title: "Sync Warning",
          description: "Unable to verify tier status. Please refresh the page.",
          variant: "destructive",
        });
        return null;
      }

      if (data?.synced) {
        console.log('Tier synced:', data.message);
        tierLogger.trackSyncSuccess(data);
        
        // Refresh credits to get updated tier information
        await refreshCredits();
        
        toast({
          title: "Tier Updated",
          description: data.message,
          variant: "default",
        });
      } else if (data?.message) {
        console.log('Tier sync check:', data.message);
      }

      return data;
    } catch (error) {
      console.error('Tier sync failed:', error);
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      tierLogger.trackSyncFailure(errorMessage);
      
      // Enhanced error recovery: retry once after delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      try {
        console.log('Retrying tier sync...');
        const { data: retryData, error: retryError } = await supabase.functions.invoke('tier-sync', {
          method: 'POST'
        });
        
        if (!retryError && retryData?.synced) {
          tierLogger.trackSyncSuccess(retryData);
          await refreshCredits();
          return retryData;
        }
      } catch (retryError) {
        console.error('Retry failed:', retryError);
      }
      
      toast({
        title: "Sync Error",
        description: "Failed to check tier status. Please try again.",
        variant: "destructive",
      });
      return null;
    } finally {
      setSyncing(false);
    }
  }, [refreshCredits, toast, syncing]);

  return { syncTier, syncing };
};