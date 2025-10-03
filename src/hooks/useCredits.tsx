
import { useState, useEffect, useCallback, useRef } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { tierLogger } from "@/utils/tierLogger";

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
  /**
   * Number of credits to consume. Must be a positive integer.
   * Defaults to 1 if not specified.
   * CRITICAL: Use undefined (not 0) if you want the default value.
   * Passing 0 will block the operation as a safety measure.
   */
  credits_to_consume?: number;
  action_metadata?: any;
}

const CREDIT_FUNCTION_URL = `${import.meta.env.VITE_SUPABASE_URL}/functions/v1/credit-manager`;

// Global state for request deduplication across all hook instances
let pendingFetchPromise: Promise<void> | null = null;
let globalCreditsCache: UserCredits | null = null;
let globalLastFetchTime: number = 0;

export const useCredits = () => {
  const [credits, setCredits] = useState<UserCredits | null>(globalCreditsCache);
  const [loading, setLoading] = useState(true);
  const [consuming, setConsuming] = useState(false);
  const [lastFetchTime, setLastFetchTime] = useState<number>(globalLastFetchTime);
  const { toast } = useToast();
  
  // Use ref to track credits without causing re-renders
  const creditsRef = useRef<UserCredits | null>(null);
  
  // Update ref whenever credits changes
  useEffect(() => {
    creditsRef.current = credits;
  }, [credits]);

  // Cache duration in milliseconds (5 seconds for faster updates)
  const CACHE_DURATION = 5 * 1000;

  // Cross-tab synchronization using BroadcastChannel
  const broadcastChannel = typeof BroadcastChannel !== 'undefined' 
    ? new BroadcastChannel('tier_updates') 
    : null;

  const fetchCredits = useCallback(async (retryCount = 0, forceRefresh = false) => {
    try {
      // Check global cache first unless force refresh is requested
      const now = Date.now();
      if (!forceRefresh && globalCreditsCache && (now - globalLastFetchTime) < CACHE_DURATION) {
        console.log('Using cached credits data (global)');
        setCredits(globalCreditsCache);
        setLastFetchTime(globalLastFetchTime);
        setLoading(false);
        return;
      }

      // REQUEST DEDUPLICATION: If a fetch is already in progress, wait for it
      if (pendingFetchPromise && !forceRefresh) {
        console.log('Fetch already in progress, waiting for it to complete...');
        await pendingFetchPromise;
        // After waiting, update local state with global cache
        if (globalCreditsCache) {
          setCredits(globalCreditsCache);
          setLastFetchTime(globalLastFetchTime);
        }
        setLoading(false);
        return;
      }

      console.log('Fetching credits - attempt:', retryCount + 1);
      
      // Create a promise for this fetch to enable deduplication
      const fetchPromise = (async () => {
        const { data: session } = await supabase.auth.getSession();
        
        if (!session.session) {
          console.log('No session found, setting credits to null');
          globalCreditsCache = null;
          setCredits(null);
          setLoading(false);
          return;
        }

        console.log('Making GET request to fetch credits');
        const response = await fetch(CREDIT_FUNCTION_URL, {
        method: 'GET',
        headers: {
          'Authorization': `Bearer ${session.session.access_token}`,
          'apikey': import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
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
          const oldTier = globalCreditsCache?.tier;
          
          // Log tier changes
          if (oldTier && oldTier !== data.tier) {
            tierLogger.trackTierChange(oldTier, data.tier, data.subscription_status);
          }
          
          // Update global cache
          globalCreditsCache = data;
          globalLastFetchTime = now;
          
          setCredits(data);
          setLastFetchTime(now);

          // Broadcast to other tabs
          if (broadcastChannel) {
            broadcastChannel.postMessage({
              type: 'tier_update',
              data: data,
              timestamp: now
            });
          }
        } else {
          console.error('Invalid credits data received:', data);
          throw new Error('Invalid credits data structure');
        }
      })();

      // Store the promise for deduplication
      pendingFetchPromise = fetchPromise;
      
      // Wait for the fetch to complete
      await fetchPromise;
    } catch (error) {
      console.error('Error fetching credits:', error);
      
      // Enhanced error recovery with session refresh only
      if (retryCount === 0) {
        // Second fallback: try refreshing session
        console.log('Attempting session refresh...');
        try {
          await supabase.auth.refreshSession();
          return fetchCredits(2, true);
        } catch (refreshError) {
          console.error('Failed to refresh session:', refreshError);
        }
      }
      
      // Only show toast on final failure
      if (retryCount >= 2) {
        toast({
          title: "Error",
          description: "Failed to load credits information. Please refresh the page.",
          variant: "destructive",
        });
      }
    } finally {
      setLoading(false);
    }
  }, [toast, lastFetchTime, broadcastChannel]); // Removed 'credits' dependency to prevent infinite loop

  /**
   * Consumes user credits for a specific action.
   * 
   * CRITICAL SAFEGUARDS IMPLEMENTED (Jan 2025):
   * 1. Nullish coalescing (??) to properly handle 0 vs undefined
   * 2. Blocks consumption of 0 credits (must be >= 1)
   * 3. Validates positive integers only
   * 4. Prevents concurrent consumption with flag check
   * 5. Comprehensive audit logging with timestamps
   * 
   * Previous Bug: Using || operator converted 0 to 1, causing
   * unintended credit consumption in retry logic. Fixed by using ??
   * and removing dangerous retry patterns.
   * 
   * @param options - Credit consumption options
   * @returns Promise<boolean> - true if successful, false otherwise
   */
  const consumeCredits = useCallback(async (options: ConsumeCreditsOptions): Promise<boolean> => {
    // CRITICAL SAFEGUARD: Prevent concurrent consumption
    if (consuming) {
      console.warn('Credit consumption already in progress, blocking concurrent request');
      return false;
    }
    
    setConsuming(true);
    try {
      console.log('Consuming credits with options:', options);
      
      // CRITICAL SAFEGUARD: Validate credits_to_consume
      const creditsToConsume = options.credits_to_consume ?? 1; // Use nullish coalescing to handle 0 properly
      
      if (creditsToConsume < 0) {
        console.error('CRITICAL: Attempted to consume negative credits:', creditsToConsume);
        throw new Error('Invalid credit amount: cannot consume negative credits');
      }
      
      if (creditsToConsume === 0) {
        console.warn('SAFEGUARD: Blocking attempt to consume 0 credits');
        return false; // Don't make API call for 0 credits
      }
      
      if (!Number.isInteger(creditsToConsume)) {
        console.error('CRITICAL: Attempted to consume non-integer credits:', creditsToConsume);
        throw new Error('Invalid credit amount: must be a positive integer');
      }
      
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
        credits_to_consume: creditsToConsume, // Use validated value
        action_metadata: options.action_metadata || null
      };

      // SAFEGUARD: Log with timestamp for audit trail
      console.log('[CREDIT CONSUMPTION]', {
        timestamp: new Date().toISOString(),
        userId: session.session.user.id,
        requestBody,
        currentCredits: credits?.credits_remaining
      });
      
      const response = await fetch(CREDIT_FUNCTION_URL, {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${session.session.access_token}`,
          'apikey': import.meta.env.VITE_SUPABASE_PUBLISHABLE_KEY,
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
      const oldCredits = credits?.credits_remaining || 0;
      const newCreditsData = {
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
      };

      // Update global cache
      globalCreditsCache = newCreditsData;
      globalLastFetchTime = Date.now();
      
      setCredits(newCreditsData);

      // Log credit update
      tierLogger.trackCreditUpdate(oldCredits, data.credits_remaining, data.tier);

      // Broadcast to other tabs
      if (broadcastChannel) {
        broadcastChannel.postMessage({
          type: 'credit_update',
          data: newCreditsData,
          timestamp: Date.now()
        });
      }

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
    // Only run on mount - fetchCredits is now stable
    fetchCredits();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []); // Empty dependency array - only run on mount

  // Force refresh credits on auth state change
  useEffect(() => {
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') {
        console.log('Auth state changed, forcing credit refresh:', event);
        // Use sessionStorage to detect fresh logins and force refresh
        if (event === 'SIGNED_IN') {
          sessionStorage.setItem('freshLogin', 'true');
        }
        fetchCredits(0, true);
      }
    });

    return () => {
      subscription.unsubscribe();
    };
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
              const oldTier = creditsRef.current?.tier; // Use ref to get old tier
              const newCreditsData = {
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
              };
              
              // Update global cache
              globalCreditsCache = newCreditsData;
              globalLastFetchTime = Date.now();
              
              setCredits(newCreditsData);
              setLastFetchTime(globalLastFetchTime);

              // Log tier change
              if (oldTier && oldTier !== updatedCredits.tier) {
                tierLogger.trackTierChange(oldTier, updatedCredits.tier, updatedCredits.subscription_status);
              }

              // Broadcast to other tabs
              if (broadcastChannel) {
                broadcastChannel.postMessage({
                  type: 'realtime_update',
                  data: newCreditsData,
                  timestamp: Date.now()
                });
              }
            }
          }
        )
        .subscribe();

      return channel;
    };

    setupRealtimeSubscription();

    return () => {
      // Cleanup will be handled when component unmounts
    };
  }, [broadcastChannel]); // Removed 'credits' dependency to prevent subscription churn

  // Cross-tab synchronization listener
  useEffect(() => {
    if (!broadcastChannel) return;

    const handleMessage = (event: MessageEvent) => {
      console.log('Received cross-tab message:', event.data);
      
      if (event.data.type === 'tier_update' || event.data.type === 'credit_update' || event.data.type === 'realtime_update') {
        // Update global cache and local state from other tabs
        globalCreditsCache = event.data.data;
        globalLastFetchTime = event.data.timestamp;
        setCredits(event.data.data);
        setLastFetchTime(event.data.timestamp);
      }
    };

    broadcastChannel.addEventListener('message', handleMessage);

    return () => {
      broadcastChannel.removeEventListener('message', handleMessage);
    };
  }, [broadcastChannel]);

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
