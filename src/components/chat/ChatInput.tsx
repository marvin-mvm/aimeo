
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Send } from "lucide-react";
import { SearchTypeToggle, SearchType } from "@/components/search/SearchTypeToggle";

interface ChatInputProps {
  input: string;
  setInput: (input: string) => void;
  onSendMessage: () => void;
  isLoading: boolean;
  currentSearchType: SearchType;
  onSearchTypeChange: (type: SearchType) => void;
}

export const ChatInput = ({ 
  input, 
  setInput, 
  onSendMessage, 
  isLoading, 
  currentSearchType, 
  onSearchTypeChange 
}: ChatInputProps) => {
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSendMessage();
    }
  };

  return (
    <div className="relative">
      <div className="relative" style={{
        backgroundColor: 'hsl(var(--tt-primary-dark))',
        color: 'hsl(var(--tt-button-text))',
        borderRadius: '20px',
        padding: '0.5rem'
      }}>
        <Textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Message aimeo.ai"
          className="min-h-[80px] max-h-[200px] text-base pr-12 resize-none
                   bg-transparent border-0 text-white placeholder:text-gray-400
                   focus:outline-none focus:ring-0 focus-visible:ring-0 focus-visible:ring-offset-0
                   scrollbar-thin scrollbar-thumb-gray-600 scrollbar-track-transparent"
          disabled={isLoading}
        />
        <Button
          onClick={onSendMessage}
          disabled={!input.trim() || isLoading}
          size="icon"
          variant="theme"
          className="absolute right-2 top-2 h-8 w-8
                   disabled:opacity-50 disabled:cursor-not-allowed
                   transition-all duration-200 rounded-lg"
        >
          <Send className="w-4 h-4" />
        </Button>
        
        {/* Search Type Toggle inside the chat input */}
        <div className="pt-2">
          <SearchTypeToggle
            activeType={currentSearchType} 
            onTypeChange={onSearchTypeChange} 
          />
        </div>
      </div>
    </div>
  );
};
