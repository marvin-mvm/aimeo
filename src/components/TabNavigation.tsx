
import { useState, useEffect } from "react";
import { useSearchParams } from "react-router-dom";

export type TabType = 'search' | 'create' | 'profiles';

interface TabNavigationProps {
  initialTab?: TabType;
  onTabChange?: (tab: TabType) => void;
}

export const useTabNavigation = ({ initialTab = 'search', onTabChange }: TabNavigationProps = {}) => {
  const [searchParams, setSearchParams] = useSearchParams();
  const [activeTab, setActiveTab] = useState<TabType>(() => {
    const tabParam = searchParams.get('tab');
    if (tabParam === 'profiles' || tabParam === 'create') {
      return tabParam as TabType;
    }
    return initialTab;
  });

  // Update URL when tab changes
  useEffect(() => {
    if (activeTab !== 'search') {
      setSearchParams({ tab: activeTab });
    } else {
      setSearchParams({});
    }
  }, [activeTab, setSearchParams]);

  const handleTabChange = (tab: TabType) => {
    setActiveTab(tab);
    onTabChange?.(tab);
  };

  return {
    activeTab,
    handleTabChange
  };
};
