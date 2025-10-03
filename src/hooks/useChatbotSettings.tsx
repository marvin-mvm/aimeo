import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { useUserProfile } from '@/hooks/useUserProfile';

interface ChatbotSettings {
  id: string;
  profile_id: string;
  user_id: string;
  enabled: boolean;
  rate_limit_per_hour: number;
  credit_protection_enabled: boolean;
  credit_protection_threshold: number;
  created_at: string;
  updated_at: string;
}

interface ChatbotUsageStats {
  total_requests: number;
  requests_today: number;
  avg_requests_per_day: number;
  rate_limited_requests: number;
}

export const useChatbotSettings = (profileId: string | null) => {
  const [settings, setSettings] = useState<ChatbotSettings | null>(null);
  const [usage, setUsage] = useState<ChatbotUsageStats | null>(null);
  const [loading, setLoading] = useState(false);
  const [updating, setUpdating] = useState(false);
  const { toast } = useToast();
  const { user } = useUserProfile();

  const fetchSettings = async () => {
    if (!profileId || !user) {
      console.log('No profileId or user provided to useChatbotSettings', { profileId, user: !!user });
      setLoading(false);
      return;
    }

    setLoading(true);
    try {
      console.log('Fetching chatbot settings for user:', user.id);
      
      // First check if settings exist for this user
      const { data: existingSettings, error: fetchError } = await supabase
        .from('chatbot_settings')
        .select('*')
        .eq('user_id', user.id)
        .maybeSingle();

      if (fetchError) {
        console.error('Error fetching existing settings:', fetchError);
        // Don't throw - just log and continue
        setLoading(false);
        return;
      }

      if (existingSettings) {
        console.log('Found existing chatbot settings:', existingSettings);
        setSettings(existingSettings);
      } else {
        // Try to create default settings for this user
        console.log('Creating default chatbot settings for user:', user.id);
        const { data: newSettings, error: createError } = await supabase
          .from('chatbot_settings')
          .insert({
            profile_id: profileId,
            user_id: user.id
          })
          .select()
          .maybeSingle();

        if (createError) {
          console.error('Error creating settings:', createError);
          // Settings creation failed - this is okay for new users
          // They can continue using the app without chatbot settings
          setLoading(false);
          return;
        }

        if (newSettings) {
          console.log('Created new chatbot settings:', newSettings);
          setSettings(newSettings);
        }
      }
    } catch (error) {
      console.error('Error in fetchSettings:', error);
      // Silently fail for new users without showing error toast
    } finally {
      setLoading(false);
    }
  };

  const fetchUsageStats = async () => {
    if (!profileId || !user) return;

    try {
      const { data, error } = await supabase
        .from('chatbot_usage')
        .select('*')
        .eq('profile_id', profileId);

      if (error) throw error;

      const total_requests = data.length;
      const today = new Date().toISOString().split('T')[0];
      const requests_today = data.filter(record => 
        record.created_at.startsWith(today)
      ).length;
      
      const rate_limited_requests = data.filter(record => 
        record.rate_limited
      ).length;

      // Calculate average requests per day over last 30 days
      const thirtyDaysAgo = new Date();
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
      const recentRequests = data.filter(record => 
        new Date(record.created_at) >= thirtyDaysAgo
      );
      const avg_requests_per_day = Math.round(recentRequests.length / 30);

      setUsage({
        total_requests,
        requests_today,
        avg_requests_per_day,
        rate_limited_requests
      });
    } catch (error) {
      console.error('Error fetching usage stats:', error);
    }
  };

  const updateSettings = async (updates: Partial<ChatbotSettings>) => {
    if (!settings) return false;

    setUpdating(true);
    try {
      const { error } = await supabase
        .from('chatbot_settings')
        .update(updates)
        .eq('id', settings.id);

      if (error) throw error;

      setSettings({ ...settings, ...updates });
      toast({
        title: "Success",
        description: "Chatbot settings updated successfully",
      });
      return true;
    } catch (error) {
      console.error('Error updating chatbot settings:', error);
      toast({
        title: "Error",
        description: "Failed to update chatbot settings",
        variant: "destructive",
      });
      return false;
    } finally {
      setUpdating(false);
    }
  };

  useEffect(() => {
    if (profileId && user) {
      fetchSettings();
      fetchUsageStats();
    }
  }, [profileId, user]);

  return {
    settings,
    usage,
    loading,
    updating,
    updateSettings,
    refreshSettings: fetchSettings,
    refreshUsage: fetchUsageStats,
  };
};