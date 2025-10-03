
import { useNavigate } from "react-router-dom";
import AnnouncementBar from "@/components/AnnouncementBar";
import Header from "@/components/Header";
import { MainContent } from "@/components/MainContent";
import { useTabNavigation, TabType } from "@/components/TabNavigation";
import { useUserProfile } from "@/hooks/useUserProfile";
import { ResponsiveLayout } from "@/components/responsive/ResponsiveLayout";
import { useState } from "react";
import { SearchType } from "@/components/search/SearchTypeToggle";
import { useCrawlerDetection } from "@/hooks/useCrawlerDetection";
import { SEOContent } from "@/components/SEOContent";
import { LandingFooter } from "@/components/landing/LandingFooter";

const Index = () => {
  const navigate = useNavigate();
  const { user, userProfile } = useUserProfile();
  const { activeTab, handleTabChange: handleTabNavigation } = useTabNavigation();
  const [showSearchInterface, setShowSearchInterface] = useState(false);
  const [initialMessage, setInitialMessage] = useState<string>("");
  const [initialSearchType, setInitialSearchType] = useState<SearchType>('persona');
  const { isCrawler, crawlerType } = useCrawlerDetection();

  const handleCreateProfileClick = () => {
    if (user) {
      // Redirect to MyProfile page for profile creation
      navigate("/myprofile");
    } else {
      navigate("/auth");
    }
  };

  const handleStartChat = (message: string, searchType: SearchType = 'persona') => {
    // Allow both authenticated and guest users to start chat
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
    } else {
      // For any other tab (profiles), hide the search interface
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
    <ResponsiveLayout>
      {/* Core SEO Content for all visitors */}
      <SEOContent crawlerType={crawlerType} />
      
      <AnnouncementBar />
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
      <LandingFooter />
    </ResponsiveLayout>
  );
};

export default Index;
