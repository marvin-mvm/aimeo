
import { SearchContainer } from "./search/SearchContainer";
import { SearchType } from "./search/SearchTypeToggle";

interface AISearchInterfaceProps {
  initialMessage?: string;
  initialSearchType?: SearchType;
  onMessageProcessed?: () => void;
  onTabChange?: (tab: 'search' | 'create' | 'profiles') => void;
}

export const AISearchInterface = ({ 
  initialMessage, 
  initialSearchType,
  onMessageProcessed, 
  onTabChange 
}: AISearchInterfaceProps) => {
  return (
    <SearchContainer
      initialMessage={initialMessage}
      initialSearchType={initialSearchType}
      onMessageProcessed={onMessageProcessed}
      onTabChange={onTabChange}
    />
  );
};
