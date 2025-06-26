
import { SearchContainer } from "./search/SearchContainer";

interface AISearchInterfaceProps {
  initialMessage?: string;
  onMessageProcessed?: () => void;
  onTabChange?: (tab: 'search' | 'create' | 'profiles') => void;
}

export const AISearchInterface = ({ 
  initialMessage, 
  onMessageProcessed, 
  onTabChange 
}: AISearchInterfaceProps) => {
  return (
    <SearchContainer
      initialMessage={initialMessage}
      onMessageProcessed={onMessageProcessed}
      onTabChange={onTabChange}
    />
  );
};
