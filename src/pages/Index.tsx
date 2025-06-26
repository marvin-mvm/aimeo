
import { useNavigate } from "react-router-dom";
import AnnouncementBar from "@/components/AnnouncementBar";
import Header from "@/components/Header";
import { MainContent } from "@/components/MainContent";
import { useTabNavigation, TabType } from "@/components/TabNavigation";
import { useUserProfile } from "@/hooks/useUserProfile";
import { ResponsiveLayout } from "@/components/responsive/ResponsiveLayout";
import { useState } from "react";

const Index = () => {
  const navigate = useNavigate();
  const { user, userProfile } = useUserProfile();
  const { activeTab, handleTabChange: handleTabNavigation } = useTabNavigation();
  const [showSearchInterface, setShowSearchInterface] = useState(false);
  const [initialMessage, setInitialMessage] = useState<string>("");

  const handleCreateProfileClick = () => {
    if (user) {
      // Reset search interface state before switching to create tab
      setShowSearchInterface(false);
      setInitialMessage("");
      handleTabNavigation('create');
    } else {
      navigate("/auth");
    }
  };

  const handleStartChat = (message: string) => {
    // Set the initial message and switch to search interface
    setInitialMessage(message);
    setShowSearchInterface(true);
  };

  const handleTabChange = (tab: TabType) => {
    console.log('Tab change requested:', tab, 'Current showSearchInterface:', showSearchInterface);
    
    if (tab === 'search') {
      // Reset to hero view when going back to search
      setShowSearchInterface(false);
      setInitialMessage("");
    } else {
      // For any other tab (create, profiles), hide the search interface
      setShowSearchInterface(false);
      setInitialMessage("");
    }
    
    handleTabNavigation(tab);
  };

  return (
    <ResponsiveLayout>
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
        onMessageProcessed={() => setInitialMessage("")}
      />
    </ResponsiveLayout>
  );
};

export default Index;
