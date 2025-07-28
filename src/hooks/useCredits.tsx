
import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

export interface UserCredits {
  credits_remaining: number;
  total_credits: number;
  credits_reset_date: string;
  tier: string;
  base_credits_remaining: number;
  base_credits_total: number;
  base_credits_reset_date: string;
  additional_credits_remaining: number;
  additional_credits_total: number;
  additional_credits_reset_date: string | null;
  subscription_status: string;
  paypal_subscription_id?: string;
}

export interface ConsumeCreditsOptions {
  action_type: 'ai_persona' | 'ai_summary' | 'search';
  credits_to_consume?: number;
  action_metadata?: any;
}

const CREDIT_FUNCTION_URL = `https://yzhxhvwrltcqzjhodwzv.supabase.co/functions/v1/credit-manager`;

export const useCredits = () => {
  const [credits, setCredits] = useState<UserCredits | null>(null);
  const [loading, setLoading] = useState(true);
  const [consuming, setConsuming] = useState(false);
  const [lastFetchTime, setLastFetchTime] = useState<number>(0);
  const { toast } = useToast();

  // Cache duration in milliseconds (30 seconds)
  const CACHE_DURATION = 30 * 1000;

  const fetchCredits = useCallback(async (retryCount = 0, forceRefresh = false) => {
    try {
      // Check cache first unless force refresh is requested
      const now = Date.now();
      if (!forceRefresh && credits && (now - lastFetchTime) < CACHE_DURATION) {
        console.log('Using cached credits data');
        setLoading(false);
        return;
      }

      console.log('Fetching credits - attempt:', retryCount + 1);
      const { data: session } = await supabase.auth.getSession();
      
      if (!session.session) {
        console.log('No session found, setting credits to null');
        setCredits(null);
        setLoading(false);
        return;
      }

      console.log('Making GET request to fetch credits');
      const response = await fetch(CREDIT_FUNCTION_URL, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${session.session.access_token}`,
          'apikey': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl6aHhodndybHRjcXpqaG9kd3p2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTAzNzM0MDMsImV4cCI6MjA2NTk0OTQwM30.gZ-kU6WSHQV6vRBE_xSJ7-a3y4fsHook4DRWrx2IOMY',
          'x-client-info': 'supabase-js-web/2.50.2'
        }
      });

      console.log('Credits fetch response status:', response.status);
      
      if (!response.ok) {
        if (response.status === 401 && retryCount < 2) {
          console.log('Auth error, refreshing session and retrying...');
          await supabase.auth.refreshSession();
          return fetchCredits(retryCount + 1);
        }
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      console.log('Credits fetch successful:', data);
      
      // Validate the response data
      if (data && typeof data.tier === 'string') {
        setCredits(data);
        setLastFetchTime(now);
      } else {
        console.error('Invalid credits data received:', data);
        throw new Error('Invalid credits data structure');
      }
    } catch (error) {
      console.error('Error fetching credits:', error);
      
      // Initialize credits for new users as fallback
      if (retryCount === 0) {
        console.log('Attempting to initialize credits for new user...');
        try {
          const { data: session } = await supabase.auth.getSession();
          if (session.session) {
            // Try to consume 0 credits to trigger initialization
            await consumeCredits({ action_type: 'search', credits_to_consume: 0 });
            return fetchCredits(1, true); // Retry once after initialization with force refresh
          }
        } catch (initError) {
          console.error('Failed to initialize credits:', initError);
        }
      }
      
      toast({
        title: "Error",
        description: "Failed to load credits information",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  }, [toast, credits, lastFetchTime]);

  const consumeCredits = useCallback(async (options: ConsumeCreditsOptions): Promise<boolean> => {
    if (consuming) return false;
    
    setConsuming(true);
    try {
      console.log('Consuming credits with options:', options);
      const { data: session } = await supabase.auth.getSession();
      
      if (!session.session) {
        toast({
          title: "Error",
          description: "You must be logged in to perform this action",
          variant: "destructive",
        });
        return false;
      }

      const requestBody = {
        action_type: options.action_type,
        credits_to_consume: options.credits_to_consume || 1,
        action_metadata: options.action_metadata || null
      };

      console.log('Making POST request to consume credits:', requestBody);
      
      const response = await fetch(CREDIT_FUNCTION_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session.session.access_token}`,
          'apikey': 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inl6aHhodndybHRjcXpqaG9kd3p2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3NTAzNzM0MDMsImV4cCI6MjA2NTk0OTQwM30.gZ-kU6WSHQV6vRBE_xSJ7-a3y4fsHook4DRWrx2IOMY',
          'x-client-info': 'supabase-js-web/2.50.2',
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(requestBody)
      });

      console.log('Credits consume response status:', response.status);
      
      if (!response.ok) {
        const errorText = await response.text();
        console.error('Credits consume error response:', errorText);
        throw new Error(`HTTP ${response.status}: ${errorText}`);
      }

      const data = await response.json();
      console.log('Credits consume response:', data);

      if (!data || !data.success) {
        const errorMessage = data?.error || 'Failed to consume credits';
        
        if (errorMessage.includes('Insufficient credits')) {
          toast({
            title: "Insufficient Credits",
            description: "You don't have enough credits for this action. Credits reset monthly.",
            variant: "destructive",
          });
        } else {
          toast({
            title: "Error",
            description: errorMessage,
            variant: "destructive",
          });
        }
        return false;
      }

      // Update local credits state
      setCredits({
        credits_remaining: data.credits_remaining,
        total_credits: data.total_credits,
        credits_reset_date: data.credits_reset_date,
        tier: data.tier,
        base_credits_remaining: data.base_credits_remaining || 0,
        base_credits_total: data.base_credits_total || 0,
        base_credits_reset_date: data.base_credits_reset_date || '',
        additional_credits_remaining: data.additional_credits_remaining || 0,
        additional_credits_total: data.additional_credits_total || 0,
        additional_credits_reset_date: data.additional_credits_reset_date || null,
        subscription_status: data.subscription_status || 'inactive',
        paypal_subscription_id: data.paypal_subscription_id
      });

      return true;
    } catch (error) {
      console.error('Error consuming credits:', error);
      toast({
        title: "Error",
        description: "Failed to consume credits",
        variant: "destructive",
      });
      return false;
    } finally {
      setConsuming(false);
    }
  }, [consuming, toast]);

  const hasCredits = useCallback((creditsNeeded: number = 1): boolean => {
    return credits ? credits.credits_remaining >= creditsNeeded : false;
  }, [credits]);

  const getResetDateFormatted = useCallback((): string => {
    if (!credits) return '';
    
    const resetDate = new Date(credits.credits_reset_date);
    return resetDate.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }, [credits]);

  // Additional helper functions for dual credit system
  const getBaseCreditsResetFormatted = useCallback((): string => {
    if (!credits) return '';
    
    const resetDate = new Date(credits.base_credits_reset_date);
    return resetDate.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }, [credits]);

  const getAdditionalCreditsResetFormatted = useCallback((): string => {
    if (!credits || !credits.additional_credits_reset_date) return '';
    
    const resetDate = new Date(credits.additional_credits_reset_date);
    return resetDate.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric'
    });
  }, [credits]);

  const hasSubscription = useCallback((): boolean => {
    return credits ? credits.subscription_status === 'active' : false;
  }, [credits]);

  const getTierDisplayName = useCallback((): string => {
    if (!credits) return 'Free';
    
    switch (credits.tier) {
      case 'starter':
        return 'Starter';
      default:
        return 'Free';
    }
  }, [credits]);

  useEffect(() => {
    fetchCredits();
  }, [fetchCredits]);

  // Set up real-time subscription for credits updates
  useEffect(() => {
    const setupRealtimeSubscription = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session?.user?.id) return;

      const channel = supabase
        .channel('user_credits_changes')
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'user_credits',
            filter: `user_id=eq.${session.user.id}`
          },
          (payload) => {
            console.log('Real-time credits update received:', payload);
            if (payload.new) {
              const updatedCredits = payload.new as any;
              setCredits({
                credits_remaining: updatedCredits.credits_remaining || 0,
                total_credits: updatedCredits.total_credits || 0,
                credits_reset_date: updatedCredits.credits_reset_date || '',
                tier: updatedCredits.tier || 'free',
                base_credits_remaining: updatedCredits.base_credits_remaining || 0,
                base_credits_total: updatedCredits.base_credits_total || 0,
                base_credits_reset_date: updatedCredits.base_credits_reset_date || '',
                additional_credits_remaining: updatedCredits.additional_credits_remaining || 0,
                additional_credits_total: updatedCredits.additional_credits_total || 0,
                additional_credits_reset_date: updatedCredits.additional_credits_reset_date || null,
                subscription_status: updatedCredits.subscription_status || 'inactive',
                paypal_subscription_id: updatedCredits.paypal_subscription_id
              });
              setLastFetchTime(Date.now());
            }
          }
        )
        .subscribe();

      return channel;
    };

    setupRealtimeSubscription();

    return () => {
      // Cleanup will be handled when credits state changes
    };
  }, []);

  const refreshCredits = useCallback(() => {
    return fetchCredits(0, true);
  }, [fetchCredits]);

  return {
    credits,
    loading,
    consuming,
    fetchCredits,
    consumeCredits,
    refreshCredits,
    hasCredits,
    getResetDateFormatted,
    getBaseCreditsResetFormatted,
    getAdditionalCreditsResetFormatted,
    hasSubscription,
    getTierDisplayName,
  };
};
