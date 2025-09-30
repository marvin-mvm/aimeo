
import { useState } from "react";
import { useSearchMessages } from "./SearchMessages";
import { SearchLayout } from "./SearchLayout";
import { SearchType } from "./SearchTypeToggle";
import { TabType } from "../TabNavigation";
import { useConversationMessages } from "@/hooks/useConversationMessages";
import { useConversations } from "@/hooks/useConversations";
import { useUserProfile } from "@/hooks/useUserProfile";

interface SearchContainerProps {
  initialMessage?: string;
  initialSearchType?: SearchType;
  onMessageProcessed?: () => void;
  onTabChange?: (tab: TabType) => void;
}

export const SearchContainer = ({ 
  initialMessage, 
  initialSearchType,
  onMessageProcessed, 
  onTabChange 
 }: SearchContainerProps) => {
  const [currentConversationId, setCurrentConversationId] = useState<string | undefined>();
  const { user } = useUserProfile();
  const { createConversation } = useConversations();

  // Helper function to create conversation title from query
  const createConversationTitle = (query: string): string => {
    const words = query.trim().split(/\s+/);
    const titleWords = words.slice(0, 5).join(' ');
    return titleWords.length > 40 ? titleWords.substring(0, 40) + '...' : titleWords;
  };

  // Auto-create conversation for authenticated users
  const handleAutoCreateConversation = async (query: string, searchType: SearchType) => {
    if (!user || currentConversationId) return; // Don't create if user not logged in or conversation already exists
    
    const title = createConversationTitle(query);
    const conversationId = await createConversation(title, searchType);
    if (conversationId) {
      setCurrentConversationId(conversationId);
    }
    return conversationId;
  };
  
  const { 
    messages, 
    input, 
    setInput, 
    isLoading, 
    searchType,
    setSearchType,
    handleSendMessage,
    guestLimitDialog
  } = useSearchMessages({ 
    initialMessage, 
    initialSearchType, 
    onMessageProcessed,
    conversationId: currentConversationId,
    onAutoCreateConversation: handleAutoCreateConversation
  });

  const handleConversationChange = (conversationId: string | undefined) => {
    setCurrentConversationId(conversationId);
  };

  return (
    <>
      <SearchLayout
        messages={messages}
        isLoading={isLoading}
        input={input}
        setInput={setInput}
        onSendMessage={() => handleSendMessage()}
        currentSearchType={searchType}
        onSearchTypeChange={setSearchType}
        currentConversationId={currentConversationId}
        onConversationChange={handleConversationChange}
      />
      {guestLimitDialog}
    </>
  );
};
