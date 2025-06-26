
import { useRef } from "react";
import { useNavigate } from "react-router-dom";
import { Message } from "@/types/chat";
import { MessageList } from "@/components/chat/MessageList";
import { ChatInput } from "@/components/chat/ChatInput";
import { ScrollIndicator } from "@/components/chat/ScrollIndicator";

interface SearchLayoutProps {
  messages: Message[];
  isLoading: boolean;
  input: string;
  setInput: (input: string) => void;
  onSendMessage: () => void;
}

export const SearchLayout = ({ 
  messages, 
  isLoading, 
  input, 
  setInput, 
  onSendMessage 
}: SearchLayoutProps) => {
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const navigate = useNavigate();

  const handleViewProfile = (profileId: string) => {
    navigate(`/profile/${profileId}`);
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
      {/* Messages area - takes available space */}
      <MessageList 
        ref={scrollAreaRef}
        messages={messages}
        isLoading={isLoading}
        onViewProfile={handleViewProfile}
      />
      
      {/* Fixed floating chat input at bottom - ChatGPT style */}
      <div className="fixed bottom-0 left-0 right-0 z-50">
        <div className="max-w-3xl mx-auto p-4">
          <ChatInput 
            input={input}
            setInput={setInput}
            onSendMessage={onSendMessage}
            isLoading={isLoading}
          />
          
          {/* Disclaimer text like ChatGPT */}
          <div className="text-center mt-2">
            <p className="text-xs text-gray-400">
              aimeo.ai can make mistakes. Check important info.
            </p>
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
