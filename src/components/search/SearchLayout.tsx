
import { useRef, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Message } from "@/types/chat";
import { MessageList } from "@/components/chat/MessageList";
import { ChatInput } from "@/components/chat/ChatInput";
import { ScrollIndicator } from "@/components/chat/ScrollIndicator";
import { SearchTypeToggle, SearchType } from "./SearchTypeToggle";
import { ResponsiveParagraph } from "@/components/responsive/ResponsiveText";
import { ConversationSidebar } from "@/components/conversation/ConversationSidebar";
import { GuestSearchIndicator } from "./GuestSearchIndicator";
import { useConversations } from "@/hooks/useConversations";
import { useConversationMessages } from "@/hooks/useConversationMessages";
import { useUserProfile } from "@/hooks/useUserProfile";
import { useIsMobile } from "@/hooks/use-mobile";

interface SearchLayoutProps {
  messages: Message[];
  isLoading: boolean;
  input: string;
  setInput: (input: string) => void;
  onSendMessage: () => void;
  currentSearchType: SearchType;
  onSearchTypeChange: (type: SearchType) => void;
  currentConversationId?: string;
  onConversationChange: (conversationId: string | undefined) => void;
}

export const SearchLayout = ({ 
  messages, 
  isLoading, 
  input, 
  setInput, 
  onSendMessage,
  currentSearchType,
  onSearchTypeChange,
  currentConversationId,
  onConversationChange
}: SearchLayoutProps) => {
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const chatInputRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();
  const { user } = useUserProfile();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const isMobile = useIsMobile();

  // Conversation management
  const {
    conversations,
    loading: conversationsLoading,
    createConversation,
    updateConversationTitle,
    deleteConversation,
  } = useConversations();

  const handleCreateConversation = async () => {
    if (!user) return;
    
    const title = `New Chat ${new Date().toLocaleString()}`;
    const conversationId = await createConversation(title, currentSearchType);
    if (conversationId) {
      onConversationChange(conversationId);
    }
  };

  const handleSelectConversation = (conversationId: string | undefined) => {
    onConversationChange(conversationId);
  };

  const handleToggleCollapsed = () => {
    setIsCollapsed(!isCollapsed);
  };

  // Helper function to get the correct margin based on mobile state and collapsed state
  const getSidebarMargin = () => {
    if (!user) return 'ml-0';
    if (isCollapsed) return isMobile ? 'ml-2' : 'ml-12'; // 8px on mobile, 48px on desktop when collapsed
    return isMobile ? 'ml-[33.333333%]' : 'ml-56'; // 1/3 width on mobile, 56 (14rem) on desktop
  };

  // Helper function to get the correct left position for fixed elements
  const getSidebarLeft = () => {
    if (!user) return 'left-0';
    if (isCollapsed) return isMobile ? 'left-2' : 'left-12'; // 8px on mobile, 48px on desktop when collapsed
    return isMobile ? 'left-[33.333333%]' : 'left-56'; // 1/3 width on mobile, 56 (14rem) on desktop
  };

  useEffect(() => {
    const logPosition = () => {
      if (chatInputRef.current) {
        const rect = chatInputRef.current.getBoundingClientRect();
        const viewportHeight = window.innerHeight;
        const distanceFromBottom = viewportHeight - rect.bottom;
        console.log('Chat input position debug:', {
          viewportHeight,
          rectBottom: rect.bottom,
          distanceFromBottom,
          rectHeight: rect.height
        });
      }
    };
    
    logPosition();
    window.addEventListener('resize', logPosition);
    return () => window.removeEventListener('resize', logPosition);
  }, []);

  const handleViewProfile = (identifier: string) => {
    navigate(`/profile/${identifier}`);
  };

  const scrollToBottom = () => {
    if (scrollAreaRef.current) {
      const viewport = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]') as HTMLElement;
      if (viewport) {
        viewport.scrollTo({
          top: viewport.scrollHeight,
          behavior: 'smooth'
        });
      }
    }
  };

  return (
    <div className="w-full h-screen bg-white flex relative">
      {/* Conversation Sidebar - now fixed */}
      {user && (
        <ConversationSidebar
          conversations={conversations}
          currentConversationId={currentConversationId}
          onSelectConversation={handleSelectConversation}
          onCreateConversation={handleCreateConversation}
          onUpdateTitle={updateConversationTitle}
          onDeleteConversation={deleteConversation}
          loading={conversationsLoading}
          isCollapsed={isCollapsed}
          onToggleCollapsed={handleToggleCollapsed}
        />
      )}
      
      {/* Main chat area - now positioned with margin to account for fixed sidebar */}
      <div className={`flex-1 flex flex-col relative transition-all duration-300 ${getSidebarMargin()}`}>
        {/* Messages area - constrained height to enable scrolling */}
        <div className="flex-1 min-h-0"> {/* min-h-0 allows flex child to shrink below content size */}
          <MessageList 
            ref={scrollAreaRef}
            messages={messages}
            isLoading={isLoading}
            onViewProfile={handleViewProfile}
          />
        </div>
        
        <ScrollIndicator 
          scrollAreaRef={scrollAreaRef}
          chatInputRef={chatInputRef}
          onScrollToBottom={scrollToBottom}
          messageCount={messages.length}
          user={user}
          isCollapsed={isCollapsed}
        />
      </div>
      
      {/* Fixed chat input at bottom */}
      <div 
        ref={chatInputRef}
        className={`fixed bottom-0 z-50 bg-white transition-all duration-300 ${getSidebarLeft()} right-0`}
      >
        <GuestSearchIndicator />
        <div className="p-4">
          <div className="max-w-4xl mx-auto px-4">
            <ChatInput 
              input={input}
              setInput={setInput}
              onSendMessage={onSendMessage}
              isLoading={isLoading}
              currentSearchType={currentSearchType}
              onSearchTypeChange={onSearchTypeChange}
            />
            
            {/* Disclaimer text */}
            <div className="text-center mt-2">
              <ResponsiveParagraph size="sm" className="text-xs text-gray-400">
                aimeo.ai can make mistakes. Check important info.
              </ResponsiveParagraph>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
