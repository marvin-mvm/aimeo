
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Send, MessageCircle, Sparkles } from "lucide-react";
import { SearchTypeToggle, SearchType } from "@/components/search/SearchTypeToggle";
import { ResponsiveHeading, ResponsiveParagraph } from "@/components/responsive/ResponsiveText";

interface FloatingChatBoxProps {
  onStartChat: (message: string, searchType?: SearchType) => void;
}

export const FloatingChatBox = ({ onStartChat }: FloatingChatBoxProps) => {
  const [input, setInput] = useState("");
  const [isFocused, setIsFocused] = useState(false);
  const [searchType, setSearchType] = useState<SearchType>('persona');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim()) {
      onStartChat(input.trim(), searchType);
      setInput("");
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const getPlaceholderText = () => {
    switch (searchType) {
      case 'persona':
        return 'e.g. "Find me a YouTuber coder who is also active on X and has at least 5 years of experience in cybersecurity."';
      case 'products':
        return 'e.g. "Find me web development products" or "Show me digital marketing products"';
      case 'services':
        return 'e.g. "Find me web development services under $500" or "Show me design services"';  
      case 'offers':
        return 'e.g. "Kids party catering deals in NY"';
      case 'asks':
        return 'e.g. "Home renovation under a working budget"';
      default:
        return 'Enter your search query...';
    }
  };

  const getHeaderText = () => {
    switch (searchType) {
      case 'persona':
        return 'Ask aimeo AI to find the right persona for your business';
      case 'products':
        return 'Ask aimeo AI to find products for your needs';
      case 'services':
        return 'Ask aimeo AI to find services for your needs';  
      case 'offers':
        return 'Ask aimeo AI to find offers';
      case 'asks':
        return 'Ask aimeo AI to find asks';
      default:
        return 'Ask aimeo AI to find what you need';
    }
  };

  return (
    <div className={`
      relative bg-slate-800/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-slate-700/50
      transition-all duration-300 ease-out
      ${isFocused ? 'scale-[1.02] shadow-3xl' : 'hover:scale-[1.01]'}
    `}>
      {/* Gradient overlay for visual appeal */}
      <div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 via-purple-600/10 to-indigo-600/10 rounded-2xl" />
      
      <div className="relative p-4 sm:p-6">
        {/* Header */}
        <div className="flex items-center gap-3 mb-4">
          <div className="p-2 bg-blue-600/20 rounded-lg">
            <MessageCircle className="w-4 h-4 text-blue-400" />
          </div>
          <div className="flex-1">
            <ResponsiveHeading level={4} className="text-white font-semibold text-base sm:text-lg leading-tight">{getHeaderText()}</ResponsiveHeading>
            <ResponsiveParagraph size="sm" className="text-slate-400 text-xs sm:text-sm leading-relaxed">Discover talent through intelligent search</ResponsiveParagraph>
          </div>
          <Sparkles className="w-4 h-4 text-purple-400 animate-pulse" />
        </div>

        {/* Search Type Toggle */}
        <SearchTypeToggle 
          activeType={searchType} 
          onTypeChange={setSearchType} 
        />

        {/* Chat Input */}
        <form onSubmit={handleSubmit}>
          <div className="relative">
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyPress={handleKeyPress}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              placeholder={getPlaceholderText()}
              className="h-32 sm:h-40 text-base sm:text-lg px-6 sm:px-8 pr-16 sm:pr-20 resize-none
                       bg-slate-900/50 border border-slate-600/50 text-white placeholder:text-slate-400
                       focus:border-blue-500/40 focus:ring-0 focus:outline-none focus:shadow-[0_0_0_0.5px_rgba(59,130,246,0.3)]
                       transition-all duration-300 rounded-xl"
            />
            <Button
              type="submit"
              disabled={!input.trim()}
              size="icon"
              className="absolute right-3 top-1/2 -translate-y-1/2 h-10 w-10 sm:h-12 sm:w-12
                       bg-gradient-to-r from-blue-600 to-purple-600 
                       hover:from-blue-700 hover:to-purple-700
                       disabled:opacity-50 disabled:cursor-not-allowed
                       transition-all duration-300 rounded-lg
                       shadow-lg hover:shadow-xl"
            >
              <Send className="w-4 h-4 sm:w-5 sm:h-5" />
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
};
