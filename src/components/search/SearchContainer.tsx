
import { useSearchMessages } from "./SearchMessages";
import { SearchLayout } from "./SearchLayout";

interface SearchContainerProps {
  initialMessage?: string;
  onMessageProcessed?: () => void;
  onTabChange?: (tab: 'search' | 'create' | 'profiles') => void;
}

export const SearchContainer = ({ 
  initialMessage, 
  onMessageProcessed, 
  onTabChange 
}: SearchContainerProps) => {
  const { 
    messages, 
    input, 
    setInput, 
    isLoading, 
    handleSendMessage 
  } = useSearchMessages({ initialMessage, onMessageProcessed });

  return (
    <SearchLayout
      messages={messages}
      isLoading={isLoading}
      input={input}
      setInput={setInput}
      onSendMessage={() => handleSendMessage()}
    />
  );
};
