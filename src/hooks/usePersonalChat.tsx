import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

export interface PersonalChatMessage {
  id: string;
  content: string;
  isUser: boolean;
  timestamp: Date;
}

export const usePersonalChat = (profileId: string | null) => {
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
        
        // Parse the actual error response
        let errorMessage = "The user has no more credits to run their AI chatbot at the moment";
        let errorTitle = "Chatbot Unavailable";
        
        if (error.context?.res?.status === 503) {
          errorTitle = "Chatbot Temporarily Unavailable";
          errorMessage = "The user has no more credits to run their AI chatbot at the moment";
        } else if (error.context?.res?.status === 402) {
          errorTitle = "Chatbot Credits Needed";
          errorMessage = "The user has no more credits to run their AI chatbot at the moment";
        } else if (error.context?.res?.status === 429) {
          errorTitle = "Rate Limit Exceeded";
          errorMessage = "Too many requests. Please wait before sending another message.";
        } else if (error.context?.res?.status === 403) {
          errorTitle = "Chatbot Disabled";
          errorMessage = "This chatbot has been disabled by the profile owner.";
        } else if (error.message && error.message.includes("Insufficient credits")) {
          errorTitle = "Chatbot Unavailable";
          errorMessage = "The user has no more credits to run their AI chatbot at the moment";
        } else if (error.message && error.message.includes("Edge Function returned a non-2xx status code")) {
          errorTitle = "Chatbot Unavailable";
          errorMessage = "The user has no more credits to run their AI chatbot at the moment";
        } else if (error.message) {
          errorMessage = error.message;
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
      };

      setMessages(prev => [...prev, aiMessage]);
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