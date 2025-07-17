import { Tabs, TabsContent } from "@/components/ui/tabs";
import { ProfileCreation } from "@/components/ProfileCreation";
import { AISearchInterface } from "@/components/AISearchInterface";
import { UserProfiles } from "@/components/UserProfiles";
import { FloatingChatBox } from "@/components/FloatingChatBox";
import { User } from "@supabase/supabase-js";
import { TabType } from "./TabNavigation";
import { ResponsiveSection } from "./responsive/ResponsiveLayout";
import { ResponsiveHeading, ResponsiveParagraph } from "./responsive/ResponsiveText";
import { SearchType } from "./search/SearchTypeToggle";
interface MainContentProps {
  activeTab: TabType;
  user: User | null;
  onCreateProfileClick: () => void;
  onTabChange: (tab: TabType) => void;
  onStartChat: (message: string, searchType?: SearchType) => void;
  showSearchInterface: boolean;
  initialMessage: string;
  initialSearchType: SearchType;
  onMessageProcessed: () => void;
}
export const MainContent = ({
  activeTab,
  user,
  onCreateProfileClick,
  onTabChange,
  onStartChat,
  showSearchInterface,
  initialMessage,
  initialSearchType,
  onMessageProcessed
}: MainContentProps) => {
  return <>
      {!showSearchInterface && <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 lg:py-16">
          <Tabs value={activeTab} onValueChange={value => onTabChange(value as TabType)} className="space-y-8">
            <div className="flex justify-center mb-6">
              <div className="inline-flex h-10 items-center justify-center rounded-md bg-muted p-1 text-muted-foreground">
                <button
                  className={`inline-flex items-center justify-center whitespace-nowrap rounded-sm px-3 py-1.5 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 ${
                    activeTab === 'search' ? 'bg-background text-foreground shadow-sm' : ''
                  }`}
                  onClick={() => onTabChange('search')}
                >
                  AI Search
                </button>
                <button
                  className={`inline-flex items-center justify-center whitespace-nowrap rounded-sm px-3 py-1.5 text-sm font-medium ring-offset-background transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 ${
                    activeTab === 'profiles' ? 'bg-background text-foreground shadow-sm' : ''
                  }`}
                  onClick={() => onTabChange('profiles')}
                >
                  Browse Profiles
                </button>
              </div>
            </div>
            <TabsContent value="search" className="space-y-8 sm:space-y-12">
              {/* Hero section with floating chat box */}
              <ResponsiveSection className="text-center">
                <div className="space-y-6">
                  <ResponsiveHeading level={2} gradient>
                    Explore people{" "}
                    <span className="block sm:inline">
                      through{" "}
                    </span>
                    <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 bg-clip-text text-transparent">
                      AI-generated personas
                    </span>
                    <span className="text-slate-800">.</span>
                  </ResponsiveHeading>
                  
                  <ResponsiveParagraph size="xl">
                    Search{" "}
                    <span className="text-blue-700 font-semibold">verified professionals, listings</span>
                    {" "}and{" "}
                    <span className="text-purple-700 font-semibold">businesses</span>
                  </ResponsiveParagraph>
                </div>
                
                <div className="flex justify-center">
                  <div className="w-24 h-1 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full"></div>
                </div>
              </ResponsiveSection>

              {/* Floating Chat Box */}
              <div className="max-w-4xl mx-auto">
                <FloatingChatBox onStartChat={onStartChat} />
              </div>
            </TabsContent>


            <TabsContent value="profiles" className="space-y-8">
              <ResponsiveSection className="text-center">
                <ResponsiveHeading level={2} gradient>
                  Featured Profiles
                </ResponsiveHeading>
                <ResponsiveParagraph size="xl">
                  Browse{" "}
                  <span className="text-blue-700 font-semibold">verified professional profiles</span>
                  {" "}from our community
                </ResponsiveParagraph>
                <div className="flex justify-center">
                  <div className="w-16 h-1 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full"></div>
                </div>
              </ResponsiveSection>
              <UserProfiles user={user} onGetStarted={onCreateProfileClick} />
            </TabsContent>
          </Tabs>
        </main>}
      
      {showSearchInterface &&
    // AI Search Interface - True full width, no container constraints
    <main className="w-full">
          <AISearchInterface initialMessage={initialMessage} initialSearchType={initialSearchType} onMessageProcessed={onMessageProcessed} onTabChange={onTabChange} />
        </main>}
    </>;
};