
import { useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Message } from "@/types/chat";
import { MessageList } from "@/components/chat/MessageList";
import { ChatInput } from "@/components/chat/ChatInput";
import { ScrollIndicator } from "@/components/chat/ScrollIndicator";
import { SearchTypeToggle, SearchType } from "./SearchTypeToggle";
import { ResponsiveParagraph } from "@/components/responsive/ResponsiveText";

interface SearchLayoutProps {
  messages: Message[];
  isLoading: boolean;
  input: string;
  setInput: (input: string) => void;
  onSendMessage: () => void;
  currentSearchType: SearchType;
  onSearchTypeChange: (type: SearchType) => void;
}

export const SearchLayout = ({ 
  messages, 
  isLoading, 
  input, 
  setInput, 
  onSendMessage,
  currentSearchType,
  onSearchTypeChange
}: SearchLayoutProps) => {
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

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
    <div className="w-full h-screen bg-white flex flex-col relative">
      {/* Messages area - constrained height to enable scrolling */}
      <div className="flex-1 min-h-0"> {/* min-h-0 allows flex child to shrink below content size */}
        <MessageList 
          ref={scrollAreaRef}
          messages={messages}
          isLoading={isLoading}
          onViewProfile={handleViewProfile}
        />
      </div>
      
      {/* Fixed floating chat input at bottom - ChatGPT style */}
      <div className="fixed bottom-0 left-0 right-0 z-50">
        <div className="max-w-3xl mx-auto p-4">
          <ChatInput 
            input={input}
            setInput={setInput}
            onSendMessage={onSendMessage}
            isLoading={isLoading}
            currentSearchType={currentSearchType}
            onSearchTypeChange={onSearchTypeChange}
          />
          
          {/* Disclaimer text like ChatGPT */}
          <div className="text-center mt-2">
            <ResponsiveParagraph size="sm" className="text-xs text-gray-400">
              aimeo.ai can make mistakes. Check important info.
            </ResponsiveParagraph>
          </div>
        </div>
      </div>
      
      <ScrollIndicator 
        scrollAreaRef={scrollAreaRef}
        onScrollToBottom={scrollToBottom}
        messageCount={messages.length}
      />
    </div>
  );
};
