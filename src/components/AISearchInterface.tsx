
import { SearchContainer } from "./search/SearchContainer";
import { SearchType } from "./search/SearchTypeToggle";
import { TabType } from "./TabNavigation";

interface AISearchInterfaceProps {
  initialMessage?: string;
  initialSearchType?: SearchType;
  onMessageProcessed?: () => void;
  onTabChange?: (tab: TabType) => void;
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
