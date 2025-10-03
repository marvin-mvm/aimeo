import { useNavigate } from "react-router-dom";
import { ResponsiveLayout } from "@/components/responsive/ResponsiveLayout";
import { ResponsiveSection } from "@/components/responsive/ResponsiveLayout";
import { ResponsiveHeading, ResponsiveParagraph } from "@/components/responsive/ResponsiveText";
import { FloatingChatBox } from "@/components/FloatingChatBox";
import Header from "@/components/Header";
import { useUserProfile } from "@/hooks/useUserProfile";
import { useTabNavigation } from "@/components/TabNavigation";
import { SearchType } from "@/components/search/SearchTypeToggle";
import { useIsAdmin } from "@/hooks/useIsAdmin";
import { useEffect } from "react";

const AISearch = () => {
  const navigate = useNavigate();
  const { user, userProfile } = useUserProfile();
  const { activeTab, handleTabChange } = useTabNavigation();
  const { isAdmin } = useIsAdmin();

  // Redirect non-admin users to home page
  useEffect(() => {
    if (user && !isAdmin) {
      navigate("/");
    }
  }, [user, isAdmin, navigate]);

  const handleCreateProfileClick = () => {
    if (user) {
      navigate("/myprofile");
    } else {
      navigate("/auth");
    }
  };

  const handleStartChat = (message: string, searchType: SearchType = 'persona') => {
    // Navigate to search page with the message and search type as URL params
    const searchParams = new URLSearchParams();
    searchParams.set('message', message);
    searchParams.set('type', searchType);
    navigate(`/search?${searchParams.toString()}`);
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
          <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16">
            <div className="space-y-8 sm:space-y-12">
              {/* Hero section with floating chat box */}
              <ResponsiveSection className="text-center">
                <div className="space-y-6">
                  <ResponsiveHeading level={2} className="text-[hsl(var(--tt-primary-dark))] font-[800]">
                    Explore people{" "}
                    <span className="block sm:inline">
                      through{" "}
                    </span>
                    <span className="text-[hsl(var(--tt-accent))]">
                      AI-generated personas
                    </span>
                    <span className="text-[hsl(var(--tt-primary-dark))]">.</span>
                  </ResponsiveHeading>
                  
                  <ResponsiveParagraph size="xl" className="text-[hsl(var(--tt-muted-text))]">
                    Search{" "}
                    <span className="text-[hsl(var(--tt-primary))] font-semibold">verified professionals, listings</span>
                    {" "}and{" "}
                    <span className="text-[hsl(var(--tt-accent))] font-semibold">businesses</span>
                  </ResponsiveParagraph>
                </div>
                
                <div className="flex justify-center">
                  <div className="w-24 h-1 bg-[hsl(var(--tt-accent))] rounded-full"></div>
                </div>
              </ResponsiveSection>

              {/* Floating Chat Box */}
              <div className="max-w-4xl mx-auto">
                <FloatingChatBox onStartChat={handleStartChat} />
              </div>
            </div>
          </main>
        </ResponsiveLayout>
      </div>
    </div>
  );
};

export default AISearch;