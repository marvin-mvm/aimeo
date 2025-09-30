
import { useState, useEffect, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Message } from "@/types/chat";
import { SearchType } from "./SearchTypeToggle";
import { useCredits } from "@/hooks/useCredits";
import { useConversationMessages } from "@/hooks/useConversationMessages";
import { useUserProfile } from "@/hooks/useUserProfile";
import { useGuestSearchLimit } from "@/hooks/useGuestSearchLimit";
import { GuestLimitReachedDialog } from "./GuestLimitReachedDialog";

interface SearchMessagesProps {
  initialMessage?: string;
  initialSearchType?: SearchType;
  onMessageProcessed?: () => void;
  conversationId?: string;
  onAutoCreateConversation?: (query: string, searchType: SearchType) => Promise<string | undefined>;
}

export const useSearchMessages = ({ initialMessage, initialSearchType, onMessageProcessed, conversationId, onAutoCreateConversation }: SearchMessagesProps = {}) => {
  const { toast } = useToast();
  const { consumeCredits, hasCredits, loading: creditsLoading, refreshCredits } = useCredits();
  const { user } = useUserProfile();
  const { hasReachedLimit, incrementSearchCount, getRemainingSearches } = useGuestSearchLimit();
  
  // State for guest limit dialog
  const [showGuestLimitDialog, setShowGuestLimitDialog] = useState(false);
  
  // Conversation message management
  const {
    messages: conversationMessages,
    loading: conversationLoading,
    saveMessage,
    clearMessages
  } = useConversationMessages(conversationId);

  // Local state for new conversations
  const [localMessages, setLocalMessages] = useState<Message[]>([
    {
      id: '1',
      type: 'ai',
      content: 'Hi! I\'m here to help you discover business personas and products. You can ask me things like, "Show me content creators who work with fashion brands," or "Find me web development services under $500."',
      timestamp: new Date()
    }
  ]);
  
  const [input, setInput] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [currentSearchType, setCurrentSearchType] = useState<SearchType>('persona');
  const [initialMessageProcessed, setInitialMessageProcessed] = useState(false);
  const [activeConversationId, setActiveConversationId] = useState<string | undefined>(conversationId);

  // Track conversation ID changes
  useEffect(() => {
    setActiveConversationId(conversationId);
  }, [conversationId]);

  // Use conversation messages if we have a conversation, otherwise use local messages
  const messages = activeConversationId ? conversationMessages : localMessages;

  const handleSendMessage = useCallback(async (messageToSend?: string, searchType?: SearchType) => {
    const currentInput = messageToSend || input;
    const searchTypeToUse = searchType || currentSearchType;
    
    console.log('handleSendMessage called with:', { currentInput, searchTypeToUse, creditsLoading, hasCredits: hasCredits(1) });
    
    if (!currentInput.trim()) {
      console.log('Empty input, returning early');
      return;
    }

    // Auto-create conversation if user is authenticated and no conversation exists
    let currentActiveConversationId = activeConversationId;
    if (!currentActiveConversationId && onAutoCreateConversation) {
      console.log('Auto-creating conversation for first message:', currentInput);
      currentActiveConversationId = await onAutoCreateConversation(currentInput, searchTypeToUse);
      if (currentActiveConversationId) {
        setActiveConversationId(currentActiveConversationId);
      }
    }

    if (user) {
      // Authenticated user - check credits
      if (creditsLoading) {
        console.log('Credits still loading, showing toast');
        toast({
          title: "Loading Credits",
          description: "Please wait while we check your credit balance...",
          variant: "default",
        });
        return;
      }
      
      if (!hasCredits(1)) {
        console.log('Insufficient credits, showing error toast');
        toast({
          title: "Insufficient Credits",
          description: "You need 1 credit to perform a search. Credits reset monthly.",
          variant: "destructive",
        });
        return;
      }
    } else {
      // Guest user - check daily limit
      if (hasReachedLimit()) {
        console.log('Guest user reached daily limit');
        setShowGuestLimitDialog(true);
        return;
      }
    }

    console.log('Credits check passed, proceeding with search');

    const userMessage: Message = {
      id: Date.now().toString(),
      type: 'user',
      content: currentInput,
      timestamp: new Date()
    };

    // Update messages based on whether we have a conversation or not
    if (currentActiveConversationId) {
      await saveMessage(currentActiveConversationId, currentInput, 'user', searchTypeToUse);
    } else {
      setLocalMessages(prev => [...prev, userMessage]);
    }
    
    setInput("");
    setIsLoading(true);

    if (user) {
      // Authenticated user - consume credits
      console.log('Attempting to consume credits...');
      const creditsConsumed = await consumeCredits({
        action_type: 'search',
        credits_to_consume: 1,
        action_metadata: { 
          query: currentInput, 
          search_type: searchTypeToUse 
        }
      });

      if (!creditsConsumed) {
        console.log('Failed to consume credits');
        setIsLoading(false);
        return;
      }
    } else {
      // Guest user - server-side validation will handle limits
      console.log('Guest user search - server will validate limits');
    }

    console.log('Credits consumed successfully, proceeding with search');

    // Add loading message with appropriate text based on search type
    const loadingMessage: Message = {
      id: (Date.now() + 0.5).toString(),
      type: 'ai',
      content: searchTypeToUse === 'products' 
        ? 'Searching products...' 
        : searchTypeToUse === 'services' 
        ? 'Searching services...'
        : 'Searching profiles...',
      timestamp: new Date(),
      isLoading: true
    };
    // Add loading message
    if (currentActiveConversationId) {
      await saveMessage(currentActiveConversationId, 'Searching...', 'assistant', searchTypeToUse, { isLoading: true });
    } else {
      setLocalMessages(prev => [...prev, loadingMessage]);
    }

    try {
      console.log('Sending search request for:', currentInput, 'Type:', searchTypeToUse);

      // Determine which search function to call based on searchType
      let response;
      if (searchTypeToUse === 'offers') {
        response = await supabase.functions.invoke('ai-search-offers', {
          body: { query: currentInput }
        });
      } else if (searchTypeToUse === 'asks') {
        response = await supabase.functions.invoke('ai-search-asks', {
          body: { query: currentInput }
        });
      } else if (searchTypeToUse === 'products') {
        response = await supabase.functions.invoke('ai-search-products', {
          body: { query: currentInput }
        });
      } else if (searchTypeToUse === 'services') {
        response = await supabase.functions.invoke('ai-search-services', {
          body: { query: currentInput }
        });
      } else {
        // Default to persona search
        response = await supabase.functions.invoke('ai-search-persona', {
          body: { query: currentInput }
        });
      }

      console.log('Search response:', response);

      if (response.error) {
        console.error('Edge function error:', response.error);
        throw response.error;
      }

      const data = response.data;
      
      // Handle server-side guest limit errors
      if (data?.isLimitExceeded) {
        console.log('Server-side guest limit exceeded');
        setShowGuestLimitDialog(true);
        throw new Error(data.message || 'Search limit exceeded');
      }

      const profiles = data?.matches || [];
      
      let responseContent = '';
      const searchTypeLabel = searchTypeToUse === 'persona' ? 'profiles' : searchTypeToUse;
      
      if (profiles.length === 0) {
        if (searchTypeToUse === 'products') {
          responseContent = `I searched through all available products but couldn't find any that closely match "${currentInput}". This could mean:\n\n• No products with matching descriptions are currently in our database\n• Try using different keywords or broader terms\n• The search might be too specific\n\nTry searching for broader terms like "web development", "design services", or "consulting".`;
        } else if (searchTypeToUse === 'services') {
          responseContent = `I searched through all available services but couldn't find any that closely match "${currentInput}". This could mean:\n\n• No services with matching descriptions are currently in our database\n• Try using different keywords or broader terms\n• The search might be too specific\n\nTry searching for broader terms like "web development", "design services", or "consulting".`;
        } else if (searchTypeToUse === 'offers') {
          responseContent = `I searched through all available offers but couldn't find any that closely match "${currentInput}". This could mean:\n\n• No professionals are currently offering services that match your search\n• Try using different keywords or broader terms\n• The search might be too specific\n\nTry searching for broader terms like "mentoring", "collaboration", or "help with".`;
        } else if (searchTypeToUse === 'asks') {
          responseContent = `I searched through all available asks but couldn't find any that closely match "${currentInput}". This could mean:\n\n• No professionals are currently asking for help that matches your search\n• Try using different keywords or broader terms\n• The search might be too specific\n\nTry searching for broader terms like "looking for", "need help with", or "seeking".`;
        } else {
          responseContent = `I searched through all available profiles but couldn't find any that closely match "${currentInput}". This could mean:\n\n• No professionals with matching skills are currently in our database\n• Try using different keywords or broader terms\n• The search might be too specific\n\nTry searching for broader terms like "designer", "developer", "content creator", or "consultant".`;
        }
      } else if (profiles.length === 1) {
        responseContent = `I found 1 ${searchTypeLabel === 'profiles' ? 'profile' : searchTypeLabel === 'services' ? 'service' : searchTypeLabel === 'products' ? 'product' : searchTypeLabel.slice(0, -1)} matching "${currentInput}". Here's the result:`;
      } else {
        responseContent = `I found ${profiles.length} ${searchTypeLabel} matching "${currentInput}". Here are the results:`;
      }

      const aiMessage: Message = {
        id: (Date.now() + 1).toString(),
        type: 'ai',
        content: responseContent,
        timestamp: new Date(),
        ...(searchTypeToUse === 'asks' ? { asks: profiles } : 
            searchTypeToUse === 'offers' ? { offers: profiles } :
            searchTypeToUse === 'services' ? { services: profiles } :
            searchTypeToUse === 'products' ? { products: profiles } :
            { profiles: profiles }),
        searchType: searchTypeToUse // Add search type to message for proper rendering
      };

      // Remove loading message and add the actual response
      // Save the AI response to conversation or local state
      if (currentActiveConversationId) {
        // Save the appropriate data type based on search type
        const messageData = searchTypeToUse === 'asks' ? { asks: profiles } : 
                           searchTypeToUse === 'offers' ? { offers: profiles } :
                           searchTypeToUse === 'services' ? { services: profiles } :
                           searchTypeToUse === 'products' ? { products: profiles } :
                           { profiles: profiles };
        await saveMessage(currentActiveConversationId, responseContent, 'assistant', searchTypeToUse, messageData);
      } else {
        setLocalMessages(prev => prev.filter(msg => !msg.isLoading).concat([aiMessage]));
      }
      
      // Refresh credits after successful search to ensure UI is updated
      setTimeout(() => {
        refreshCredits();
      }, 100);

    } catch (error: any) {
      console.error('Error searching:', error);
      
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

      // Remove loading message and add error message
      // Save error message to conversation or local state  
      if (currentActiveConversationId) {
        await saveMessage(currentActiveConversationId, errorMessage, 'assistant', searchTypeToUse);
      } else {
        setLocalMessages(prev => prev.filter(msg => !msg.isLoading).concat([errorAiMessage]));
      }
      
      toast({
        title: "Search Error",
        description: "Failed to search. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  }, [input, currentSearchType, creditsLoading, hasCredits, consumeCredits, refreshCredits, toast, activeConversationId, saveMessage, onAutoCreateConversation]);

  // Handle initial message from chat box
  useEffect(() => {
    if (initialMessage && initialMessage.trim() && !creditsLoading && !initialMessageProcessed) {
      console.log('useEffect: Initial message detected and credits loaded:', initialMessage);
      setInitialMessageProcessed(true);
      setInput(initialMessage);
      if (initialSearchType) {
        setCurrentSearchType(initialSearchType);
      }
      // Auto-send the message after a short delay to allow UI to update
      setTimeout(async () => {
        console.log('useEffect: Triggering handleSendMessage');
        await handleSendMessage(initialMessage, initialSearchType);
        // Only call onMessageProcessed after the search completes
        console.log('useEffect: Search completed, calling onMessageProcessed');
        onMessageProcessed?.();
      }, 100);
    }
  }, [initialMessage, initialSearchType, creditsLoading, initialMessageProcessed, handleSendMessage, onMessageProcessed]);

  return {
    messages,
    input,
    setInput,
    isLoading,
    searchType: currentSearchType,
    setSearchType: setCurrentSearchType,
    handleSendMessage,
    guestLimitDialog: (
      <GuestLimitReachedDialog 
        open={showGuestLimitDialog} 
        onOpenChange={setShowGuestLimitDialog} 
      />
    )
  };
};
