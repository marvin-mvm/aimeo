import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface PersonalChatMessage {
  id: string;
  content: string;
  isUser: boolean;
  timestamp: Date;
  products?: any[];
  services?: any[];
  offers?: any[];
  asks?: any[];
}

export const usePersonalChat = (profileId: string | null, onCreditConsumed?: () => void) => {
  const [messages, setMessages] = useState<PersonalChatMessage[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const sendMessage = async (message: string) => {
    if (!profileId || !message.trim()) return;

    const userMessage: PersonalChatMessage = {
      id: `user-${Date.now()}`,
      content: message,
      isUser: true,
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setIsLoading(true);

    try {
      const { data, error } = await supabase.functions.invoke('personal-chatbot', {
        body: {
          message: message.trim(),
          profileId,
        },
      });

      if (error) {
        console.error('Error calling personal chatbot:', error);
        
        // Parse the actual error response with improved accuracy
        let errorMessage = "An error occurred while processing your message";
        let errorTitle = "Error";
        
        const status = error.context?.res?.status;
        
        // Check status code first (most reliable)
        if (status === 403) {
          errorTitle = "Chatbot Disabled";
          errorMessage = "This chatbot has been disabled by the profile owner.";
        } else if (status === 402) {
          errorTitle = "Chatbot Credits Have Run Out";
          errorMessage = "This chatbot is temporarily unavailable. Please try reaching out to the profile owner directly through their contact information.";
        } else if (status === 429) {
          errorTitle = "Rate Limit Exceeded";
          errorMessage = "Too many requests. Please wait a moment before sending another message.";
        } else if (status === 503) {
          errorTitle = "Service Temporarily Unavailable";
          errorMessage = "The chatbot service is temporarily unavailable. Please try again later.";
        } else if (status === 500) {
          errorTitle = "Server Error";
          errorMessage = "An internal server error occurred. Please try again.";
        } else if (error.message) {
          // Fallback to parsing error message if no status code
          const msg = error.message.toLowerCase();
          
          if (msg.includes("chatbot has been disabled") || msg.includes("disabled by")) {
            errorTitle = "Chatbot Disabled";
            errorMessage = "This chatbot has been disabled by the profile owner.";
          } else if (msg.includes("insufficient credits") || msg.includes("no more credits")) {
            errorTitle = "Chatbot Credits Have Run Out";
            errorMessage = "This chatbot is temporarily unavailable. Please try reaching out to the profile owner directly through their contact information.";
          } else if (msg.includes("rate limit")) {
            errorTitle = "Rate Limit Exceeded";
            errorMessage = "Too many requests. Please wait a moment before sending another message.";
          } else {
            errorTitle = "Chatbot Temporarily Unavailable";
            errorMessage = "This chatbot is temporarily unavailable. Please try reaching out to the profile owner directly through their contact information.";
          }
        }
        
        toast({
          title: errorTitle,
          description: errorMessage,
          variant: "destructive",
        });
        return;
      }

      const aiMessage: PersonalChatMessage = {
        id: `ai-${Date.now()}`,
        content: data.response,
        isUser: false,
        timestamp: new Date(),
        products: data.products,
        services: data.services,
        offers: data.offers,
        asks: data.asks,
      };

      setMessages(prev => [...prev, aiMessage]);
      
      // CRITICAL: Trigger credit refresh immediately after successful chatbot usage
      // This ensures the profile owner sees their updated credits instantly
      if (onCreditConsumed) {
        console.log('[PERSONAL CHAT] Triggering credit refresh after chatbot usage');
        onCreditConsumed();
      }
    } catch (error) {
      console.error('Error in personal chat:', error);
      toast({
        title: "Error",
        description: "An unexpected error occurred",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const clearMessages = () => {
    setMessages([]);
  };

  return {
    messages,
    isLoading,
    sendMessage,
    clearMessages,
  };
};