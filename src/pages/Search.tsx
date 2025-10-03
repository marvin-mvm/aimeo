import { useNavigate, useSearchParams } from "react-router-dom";
import AnnouncementBar from "@/components/AnnouncementBar";
import Header from "@/components/Header";
import { MainContent } from "@/components/MainContent";
import { useTabNavigation, TabType } from "@/components/TabNavigation";
import { useUserProfile } from "@/hooks/useUserProfile";
import { ResponsiveLayout } from "@/components/responsive/ResponsiveLayout";
import { useState, useEffect } from "react";
import { SearchType } from "@/components/search/SearchTypeToggle";
import { useIsAdmin } from "@/hooks/useIsAdmin";

const Search = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, userProfile } = useUserProfile();
  const { activeTab, handleTabChange: handleTabNavigation } = useTabNavigation();
  const [showSearchInterface, setShowSearchInterface] = useState(true);
  const [initialMessage, setInitialMessage] = useState<string>("");
  const [initialSearchType, setInitialSearchType] = useState<SearchType>('persona');
  const { isAdmin } = useIsAdmin();

  // Redirect non-admin users to home page
  useEffect(() => {
    if (user && !isAdmin) {
      navigate("/");
    }
  }, [user, isAdmin, navigate]);

  // Check for URL parameters on component mount
  useEffect(() => {
    const messageParam = searchParams.get('message');
    const typeParam = searchParams.get('type') as SearchType;
    
    if (messageParam) {
      setInitialMessage(messageParam);
      setShowSearchInterface(true);
      
      if (typeParam && ['persona', 'products', 'services', 'offers', 'asks'].includes(typeParam)) {
        setInitialSearchType(typeParam);
      }
      
      // Clear URL params after setting state
      setSearchParams({});
    }
  }, [searchParams, setSearchParams]);

  const handleCreateProfileClick = () => {
    if (user) {
      // Redirect to MyProfile page for profile creation
      navigate("/myprofile");
    } else {
      navigate("/auth");
    }
  };

  const handleStartChat = (message: string, searchType: SearchType = 'persona') => {
    // Set the initial message and search type, then switch to search interface
    setInitialMessage(message);
    setInitialSearchType(searchType);
    setShowSearchInterface(true);
  };

  const handleTabChange = (tab: TabType) => {
    console.log('Tab change requested:', tab, 'Current showSearchInterface:', showSearchInterface);
    
    if (tab === 'search') {
      // Reset to hero view when going back to search
      setShowSearchInterface(false);
      setInitialMessage("");
      setInitialSearchType('persona');
    } else if (tab === 'profile') {
      // Profile tab should handle navigation via button click, not tab change
      // The navigation is handled in ResponsiveHeader.handleNavClick
      return;
    } else {
      // For any other tab, hide the search interface
      setShowSearchInterface(false);
      setInitialMessage("");
      setInitialSearchType('persona');
    }
    
    handleTabNavigation(tab);
  };

  const handleMessageProcessed = () => {
    setInitialMessage("");
    setInitialSearchType('persona');
  };

  return (
    <div className="min-h-screen w-full bg-[hsl(var(--tt-background))]">
      <div className="min-height-screen">
        <ResponsiveLayout className="bg-transparent">
          <Header
            user={user}
            userProfile={userProfile}
            activeTab={activeTab}
            onTabChange={handleTabChange}
            onCreateProfileClick={handleCreateProfileClick}
          />
          <MainContent
            activeTab={activeTab}
            user={user}
            onCreateProfileClick={handleCreateProfileClick}
            onTabChange={handleTabChange}
            onStartChat={handleStartChat}
            showSearchInterface={showSearchInterface}
            initialMessage={initialMessage}
            initialSearchType={initialSearchType}
            onMessageProcessed={handleMessageProcessed}
          />
        </ResponsiveLayout>
      </div>
    </div>
  );
};

export default Search;