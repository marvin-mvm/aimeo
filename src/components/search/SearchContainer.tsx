
import { useSearchMessages } from "./SearchMessages";
import { SearchLayout } from "./SearchLayout";
import { SearchType } from "./SearchTypeToggle";

interface SearchContainerProps {
  initialMessage?: string;
  initialSearchType?: SearchType;
  onMessageProcessed?: () => void;
  onTabChange?: (tab: 'search' | 'create' | 'profiles') => void;
}

export const SearchContainer = ({ 
  initialMessage, 
  initialSearchType,
  onMessageProcessed, 
  onTabChange 
}: SearchContainerProps) => {
  const { 
    messages, 
    input, 
    setInput, 
    isLoading, 
    currentSearchType,
    setCurrentSearchType,
    handleSendMessage 
  } = useSearchMessages({ initialMessage, initialSearchType, onMessageProcessed });

  return (
    <SearchLayout
      messages={messages}
      isLoading={isLoading}
      input={input}
      setInput={setInput}
      onSendMessage={() => handleSendMessage()}
      currentSearchType={currentSearchType}
      onSearchTypeChange={setCurrentSearchType}
    />
  );
};
