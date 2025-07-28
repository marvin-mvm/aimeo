import { useEffect, useRef } from 'react';
import { useChatbotCredits } from './useChatbotCredits';
import { useToast } from '@/hooks/use-toast';
import { Bot, AlertTriangle } from 'lucide-react';

export const useChatbotCreditNotifications = () => {
  const { allocation, loading } = useChatbotCredits();
  const { toast } = useToast();
  const notificationShownRef = useRef<{ [key: string]: boolean }>({});

  useEffect(() => {
    if (loading || !allocation) return;

    const remainingCredits = allocation.remaining_credits;
    const allocatedCredits = allocation.allocated_credits;
    const isLowCredits = remainingCredits <= 2 && remainingCredits > 0;
    const isOutOfCredits = remainingCredits === 0 && allocatedCredits > 0;

    // Show notification for out of credits
    if (isOutOfCredits && !notificationShownRef.current['outOfCredits']) {
      toast({
        title: "Chatbot Out of Credits",
        description: "Your personal chatbot is inactive. Allocate more credits to reactivate it.",
        variant: "destructive",
        duration: 10000,
        action: (
          <div className="flex items-center gap-2">
            <Bot className="h-4 w-4" />
            <AlertTriangle className="h-4 w-4" />
          </div>
        ),
      });
      notificationShownRef.current['outOfCredits'] = true;
      // Reset low credits notification when out of credits
      notificationShownRef.current['lowCredits'] = false;
    }

    // Show notification for low credits
    if (isLowCredits && !notificationShownRef.current['lowCredits'] && !isOutOfCredits) {
      toast({
        title: "Low Chatbot Credits",
        description: `You have ${remainingCredits} chatbot credit${remainingCredits === 1 ? '' : 's'} remaining. Consider allocating more.`,
        variant: "default",
        duration: 8000,
        action: (
          <div className="flex items-center gap-2">
            <Bot className="h-4 w-4" />
            <AlertTriangle className="h-4 w-4 text-amber-500" />
          </div>
        ),
      });
      notificationShownRef.current['lowCredits'] = true;
    }

    // Reset notifications when credits are sufficient
    if (remainingCredits > 2) {
      notificationShownRef.current['lowCredits'] = false;
      notificationShownRef.current['outOfCredits'] = false;
    }

  }, [allocation, loading, toast]);

  return { allocation, loading };
};