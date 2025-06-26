
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Message } from "@/types/chat";

interface SearchMessagesProps {
  initialMessage?: string;
  onMessageProcessed?: () => void;
}

export const useSearchMessages = ({ initialMessage, onMessageProcessed }: SearchMessagesProps = {}) => {
  const [messages, setMessages] = useState<Message[]>([
    {
      id: '1',
      type: 'ai',
      content: 'Hi! I\'m here to help you discover business personas. You can ask me things like, "Show me content creators who work with fashion brands," or "Find me an artist who specializes in flower preservation in Toronto."',
      timestamp: new Date()
    }
  ]);
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  // Handle initial message from chat box
  useEffect(() => {
    if (initialMessage && initialMessage.trim()) {
      setInput(initialMessage);
      // Auto-send the message after a short delay to allow UI to update
      setTimeout(() => {
        handleSendMessage(initialMessage);
        onMessageProcessed?.();
      }, 100);
    }
  }, [initialMessage]);

  const handleSendMessage = async (messageToSend?: string) => {
    const currentInput = messageToSend || input;
    if (!currentInput.trim()) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: currentInput,
      timestamp: new Date()
    };

    setMessages(prev => [...prev, userMessage]);
    setInput("");
    setIsLoading(true);

    try {
      console.log('Sending search request for:', currentInput);

      const { data, error } = await supabase.functions.invoke('ai-search', {
        body: { query: currentInput }
      });

      console.log('Search response:', { data, error });

      if (error) {
        throw error;
      }

      const matches = data?.matches || [];
      
      let responseContent = '';
      if (matches.length === 0) {
        responseContent = `I searched through all available profiles but couldn't find any that closely match "${currentInput}". This could mean:\n\n• No professionals with matching skills are currently in our database\n• Try using different keywords or broader terms\n• The search might be too specific\n\nTry searching for broader terms like "designer", "developer", "content creator", or "consultant".`;
      } else if (matches.length === 1) {
        responseContent = `I found 1 professional matching "${currentInput}". Here's the result:`;
      } else {
        responseContent = `I found ${matches.length} professionals matching "${currentInput}". Here are the results ranked by relevance and profile completeness:`;
      }

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'ai',
        content: responseContent,
        timestamp: new Date(),
        profiles: matches
      };

      setMessages(prev => [...prev, aiMessage]);

    } catch (error: any) {
      console.error('Error searching profiles:', error);
      
      let errorMessage = `Sorry, I encountered an error while searching for "${currentInput}". `;
      
      if (error.message?.includes('Failed to fetch') || error.message?.includes('CORS')) {
        errorMessage += 'This appears to be a network connectivity issue. Please check your internet connection and try again.';
      } else if (error.message?.includes('Edge Function')) {
        errorMessage += 'The search service is temporarily unavailable. Please try again in a moment.';
      } else {
        errorMessage += 'Please try again in a moment, or try a different search term.';
      }

      const errorAiMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'ai',
        content: errorMessage,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, errorAiMessage]);
      
      toast({
        title: "Search Error",
        description: "Failed to search profiles. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  return {
    messages,
    input,
    setInput,
    isLoading,
    handleSendMessage
  };
};
