import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface ChatbotAllocation {
  id?: string;
  allocated_credits: number;
  allocation_consumed: number;
  consumed_credits: number;
  remaining_credits: number;
  reset_date: string;
  main_balance_after?: number;
  monthly_usage?: number; // Current month's total consumed credits (optional during loading)
}

export const useChatbotCredits = () => {
  const [allocation, setAllocation] = useState<ChatbotAllocation | null>(null);
  const [loading, setLoading] = useState(false);
  const [updating, setUpdating] = useState(false);
  const { toast } = useToast();

  const fetchAllocation = async () => {
    setLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('chatbot-credit-manager', {
        method: 'GET',
      });

      if (error) {
        console.error('Error fetching chatbot allocation:', error);
        toast({
          title: "Error",
          description: "Failed to fetch chatbot credit allocation",
          variant: "destructive",
        });
        return;
      }

      setAllocation(data);
    } catch (error) {
      console.error('Error in fetchAllocation:', error);
      toast({
        title: "Error",
        description: "An unexpected error occurred",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const updateAllocation = async (allocated_credits: number) => {
    setUpdating(true);
    try {
      const { data, error } = await supabase.functions.invoke('chatbot-credit-manager', {
        method: 'PUT',
        body: { allocated_credits },
      });

      if (error) {
        console.error('Error updating chatbot allocation:', error);
        toast({
          title: "Error",
          description: "Failed to update chatbot credit allocation",
          variant: "destructive",
        });
        return false;
      }

      setAllocation(data);
      toast({
        title: "Success",
        description: `Chatbot credits allocated: ${allocated_credits}`,
      });
      return true;
    } catch (error) {
      console.error('Error in updateAllocation:', error);
      toast({
        title: "Error",
        description: "An unexpected error occurred",
        variant: "destructive",
      });
      return false;
    } finally {
      setUpdating(false);
    }
  };

  const getResetDateFormatted = () => {
    if (!allocation?.reset_date) return '';
    return new Date(allocation.reset_date).toLocaleDateString();
  };

  const getDaysUntilReset = () => {
    if (!allocation?.reset_date) return 0;
    const resetDate = new Date(allocation.reset_date);
    const today = new Date();
    const diffTime = resetDate.getTime() - today.getTime();
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  };

  useEffect(() => {
    fetchAllocation();
  }, []);

  return {
    allocation,
    loading,
    updating,
    updateAllocation,
    refreshAllocation: fetchAllocation,
    getResetDateFormatted,
    getDaysUntilReset,
  };
};