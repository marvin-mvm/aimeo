
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Send } from "lucide-react";

interface ChatInputProps {
  input: string;
  setInput: (input: string) => void;
  onSendMessage: () => void;
  isLoading: boolean;
}

export const ChatInput = ({ input, setInput, onSendMessage, isLoading }: ChatInputProps) => {
  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      onSendMessage();
    }
  };

  return (
    <div className="relative">
      <div className="relative bg-gray-700 rounded-2xl border border-gray-600 shadow-lg focus-within:border-gray-500 focus-within:shadow-[0_0_0_0.5px_rgba(255,255,255,0.1)] transition-all duration-200">
        <Textarea
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyPress={handleKeyPress}
          placeholder="Message aimeo.ai"
          className="min-h-[60px] max-h-[200px] text-base px-4 py-4 pr-12 resize-none
                   bg-transparent border-0 text-white placeholder:text-gray-400
                   focus:outline-none focus:ring-0 focus-visible:ring-0 focus-visible:ring-offset-0
                   scrollbar-thin scrollbar-thumb-gray-600 scrollbar-track-transparent"
          disabled={isLoading}
        />
        <Button
          onClick={onSendMessage}
          disabled={!input.trim() || isLoading}
          size="icon"
          className="absolute right-2 bottom-2 h-8 w-8
                   bg-white text-black hover:bg-gray-200
                   disabled:opacity-50 disabled:cursor-not-allowed
                   transition-all duration-200 rounded-lg
                   disabled:bg-gray-600 disabled:text-gray-400"
        >
          <Send className="w-4 h-4" />
        </Button>
      </div>
    </div>
  );
};
