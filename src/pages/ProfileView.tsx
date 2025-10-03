
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft, User } from "lucide-react";
import { useCredits } from "@/hooks/useCredits";
import { useUserProfile } from "@/hooks/useUserProfile";
import { ProfileShowcaseCard } from "@/components/profile/ProfileShowcaseCard";
import { ProfileLoginPrompt } from "@/components/profile/ProfileLoginPrompt";
import { useProfileView } from "@/hooks/useProfileView";
import { ResponsiveLayout } from "@/components/responsive/ResponsiveLayout";
import { ResponsiveContainer } from "@/components/responsive/ResponsiveContainer";
import { ResponsiveHeading, ResponsiveParagraph } from "@/components/responsive/ResponsiveText";
import Header from "@/components/Header";
import { TabType } from "@/components/TabNavigation";
import { PersonalChatbot } from "@/components/profile/PersonalChatbot";


import { PublicProductsSection } from "@/components/profile/public/PublicProductsSection";
import { PublicServicesSection } from "@/components/profile/public/PublicServicesSection";
import { PublicOffersSection } from "@/components/profile/public/PublicOffersSection";
import { PublicAsksSection } from "@/components/profile/public/PublicAsksSection";
import { PublicProjectsSection } from "@/components/profile/public/PublicProjectsSection";
import { PublicSocialLinksSection } from "@/components/profile/public/PublicSocialLinksSection";
import { ProfileStatsGrid } from "@/components/profile/ProfileStatsGrid";
import { useCrawlerDetection } from "@/hooks/useCrawlerDetection";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import { useMenuVisibility } from "@/hooks/useMenuVisibility";
import { ProfileSetupInstructions } from "@/components/profile/ProfileSetupInstructions";

const ProfileView = () => {
  const { id: profileId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { profile, loading, user } = useProfileView(profileId);
  const { credits, loading: creditsLoading, refreshCredits } = useCredits();
  const { isVisible } = useMenuVisibility(profile?.user_id);
  const { userProfile } = useUserProfile();
  const [isChatbotEnabled, setIsChatbotEnabled] = useState<boolean | null>(null);
  
  const handleCreateProfileClick = () => {
    if (user) {
      navigate('/myprofile');
    } else {
      navigate('/auth');
    }
  };

  const handleTabChange = (tab: TabType) => {
    if (tab === 'search') {
      navigate('/ai-search');
    }
  };
  const { isCrawler } = useCrawlerDetection();
  const [crawlerHtmlContent, setCrawlerHtmlContent] = useState<string>('');
  const [selectedSection, setSelectedSection] = useState<string | null>(null);

  // Fetch chatbot enabled status
  useEffect(() => {
    const fetchChatbotStatus = async () => {
      if (!(profile as any)?.id) return;
      
      try {
        const { data, error } = await supabase.rpc('get_or_create_chatbot_settings', {
          profile_uuid: (profile as any).id
        });
        
        if (error) {
          console.error('Error fetching chatbot status:', error);
          setIsChatbotEnabled(true);
          return;
        }
        
        const settings = Array.isArray(data) ? data[0] : data;
        setIsChatbotEnabled(settings?.enabled ?? true);
      } catch (error) {
        console.error('Error in fetchChatbotStatus:', error);
        setIsChatbotEnabled(true);
      }
    };
    
    fetchChatbotStatus();
  }, [(profile as any)?.id]);

  // Fetch crawler-optimized HTML content
  useEffect(() => {
    const fetchCrawlerContent = async () => {
      if (!isCrawler || !profileId) return;
      
      try {
        const { data, error } = await supabase.functions.invoke('generate-ai-summary', {
          body: { 
            profile_id: profileId,
            format: 'html',
            crawler_optimized: true 
          }
        });
        
        if (error) {
          console.error('Error fetching crawler content:', error);
          return;
        }
        
        if (data) {
          // For crawlers, immediately replace document with raw HTML
          const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${data.title || 'Professional Profile - Aimeo'}</title>
  <meta name="description" content="${data.description || 'Professional profile and services'}">
</head>
<body>
${data.content || data}
</body>
</html>`;
          
          document.open();
          document.write(html);
          document.close();
        }
      } catch (err) {
        console.error('Error fetching crawler content:', err);
      }
    };

    fetchCrawlerContent();
  }, [isCrawler, profileId]);

  // For crawlers, don't render any React components
  if (isCrawler) {
    return null;
  }

  const handleBackClick = () => {
    // Navigate back to Search page
    navigate("/search");
  };

  const handleLoginClick = () => {
    navigate("/auth");
  };

  const handleSectionClick = (section: string) => {
    setSelectedSection(selectedSection === section ? null : section);
  };

  if (loading) {
    return (
      <ResponsiveLayout>
        <ResponsiveContainer className="py-8">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-[hsl(var(--tt-border))] rounded w-1/4"></div>
            <div className="h-64 bg-[hsl(var(--tt-border))] rounded"></div>
            <div className="h-32 bg-[hsl(var(--tt-border))] rounded"></div>
          </div>
        </ResponsiveContainer>
      </ResponsiveLayout>
    );
  }

  // Determine what to show based on profile state and user authentication
  const isOwnProfile = user?.id === profile?.user_id;
  const isProfilePrivate = profile?.is_public === false;

  if (!profile) {
    return (
      <div className="min-h-screen bg-[hsl(var(--tt-background))]">
        <Header
          user={user}
          userProfile={userProfile}
          activeTab="search"
          onTabChange={handleTabChange}
          onCreateProfileClick={handleCreateProfileClick}
        />
        <ResponsiveLayout>
          <ResponsiveContainer className="py-8">
            <div className="text-center py-12 max-w-2xl mx-auto">
              <User className="w-16 h-16 text-[hsl(var(--tt-muted-text))] mx-auto mb-6" />
              <ResponsiveHeading level={2} className="text-2xl font-semibold text-[hsl(var(--tt-primary-dark))] mb-4">
                Profile Not Available
              </ResponsiveHeading>
              <div className="bg-[hsl(var(--tt-background))]/80 border border-[hsl(var(--tt-border))] rounded-lg p-6 mb-6">
                <ResponsiveParagraph size="base" className="text-[hsl(var(--tt-muted-text))]">
                  This profile is either private or doesn't exist yet.
                </ResponsiveParagraph>
              </div>
              <div className="flex justify-center gap-4">
                <Button onClick={() => navigate('/search')} variant="outline">
                  Back to Search
                </Button>
                {!user && (
                  <Button onClick={() => navigate('/auth')}>
                    Sign In
                  </Button>
                )}
              </div>
            </div>
          </ResponsiveContainer>
        </ResponsiveLayout>
      </div>
    );
  }

  // If profile is private and user is viewing their own profile, show setup instructions
  if (isProfilePrivate && isOwnProfile) {
    return (
      <div className="min-h-screen bg-[hsl(var(--tt-background))]">
        <Header
          user={user}
          userProfile={userProfile}
          activeTab="search"
          onTabChange={handleTabChange}
          onCreateProfileClick={handleCreateProfileClick}
        />
        <ResponsiveLayout>
          <ResponsiveContainer className="py-8">
            <ProfileSetupInstructions />
          </ResponsiveContainer>
        </ResponsiveLayout>
      </div>
    );
  }

  // If profile is private and user is NOT the owner, show "Profile Not Available"
  if (isProfilePrivate && !isOwnProfile) {
    return (
      <div className="min-h-screen bg-[hsl(var(--tt-background))]">
        <Header
          user={user}
          userProfile={userProfile}
          activeTab="search"
          onTabChange={handleTabChange}
          onCreateProfileClick={handleCreateProfileClick}
        />
        <ResponsiveLayout>
          <ResponsiveContainer className="py-8">
            <div className="text-center py-12 max-w-2xl mx-auto">
              <User className="w-16 h-16 text-[hsl(var(--tt-muted-text))] mx-auto mb-6" />
              <ResponsiveHeading level={2} className="text-2xl font-semibold text-[hsl(var(--tt-primary-dark))] mb-4">
                Profile Not Available
              </ResponsiveHeading>
              <div className="bg-[hsl(var(--tt-background))]/80 border border-[hsl(var(--tt-border))] rounded-lg p-6 mb-6">
                <ResponsiveParagraph size="base" className="text-[hsl(var(--tt-muted-text))]">
                  This profile is either private or doesn't exist yet.
                </ResponsiveParagraph>
              </div>
              <div className="flex justify-center gap-4">
                <Button onClick={() => navigate('/search')} variant="outline">
                  Back to Search
                </Button>
                {!user && (
                  <Button onClick={() => navigate('/auth')}>
                    Sign In
                  </Button>
                )}
              </div>
            </div>
          </ResponsiveContainer>
        </ResponsiveLayout>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[hsl(var(--tt-background))]">
      <Header
        user={user}
        userProfile={userProfile}
        activeTab="search"
        onTabChange={handleTabChange}
        onCreateProfileClick={handleCreateProfileClick}
      />
      <ResponsiveLayout>
        <ResponsiveContainer className="py-8">
          <div className="transform scale-90 origin-top">
            <div className="flex items-center justify-between mb-8">
              <Button
                variant="ghost"
                onClick={handleBackClick}
                className="flex items-center gap-2 hover:bg-[hsl(var(--tt-background))]/60 hover:text-indigo-700 transition-colors"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to Search
              </Button>
            </div>

            <div className="space-y-12 max-w-6xl mx-auto px-4 sm:px-6">
              {/* AI Persona Card and Personal Chatbot - Responsive Dynamic Layout */}
              <div className={`transition-all duration-500 ease-in-out ${
                isChatbotEnabled === false 
                  ? 'flex flex-col items-center gap-8' 
                  : 'flex flex-col lg:grid lg:grid-cols-2 gap-8 items-start'
              }`}>
                {/* AI Persona Card */}
                <div className={`w-full transition-all duration-500 ease-in-out ${
                  isChatbotEnabled === false 
                    ? 'max-w-md mx-auto' 
                    : 'max-w-md mx-auto lg:mx-0 lg:ml-auto'
                }`}>
                  <ProfileShowcaseCard 
                    profile={{
                      name: profile.name,
                      surname: profile.surname || '',
                      age: 0, // Not available in profileView data
                      country: profile.country || '',
                      bio: profile.bio || '',
                      socialLinks: profile.social_links?.map(link => ({
                        id: link.id,
                        platform: link.platform || 'unknown',
                        url: link.url,
                        post_url: undefined,
                        verification_status: undefined,
                        verification_code: undefined,
                        verification_date: undefined
                      })) || [],
                      workPlatformLinks: [], // Not available in profileView data
                      links: profile.links?.map(link => ({
                        id: link.id,
                        url: link.url,
                        title: link.title,
                        description: link.description,
                        scraped_at: '2024-01-01' // Mark as scraped to show in source links
                      })) || [],
                      projects: profile.projects || [],
                      products: profile.products || [],
                      services: profile.services || [],
                      offers: profile.offers || [],
                      asks: profile.asks || [],
                      avatar_url: '',
                      workDescription: profile.bio || '',
                      aiSummary: profile.ai_summary || ''
                    }}
                    mockStats={{
                      totalProducts: profile.products?.length || 0,
                      totalOffers: profile.offers?.length || 0,
                      totalAsks: profile.asks?.length || 0,
                      totalProjects: profile.projects?.length || 0
                    }}
                  />
                </div>

                {/* Personal Chatbot - Only render if enabled */}
                {isChatbotEnabled && (
                  <div className="w-full max-w-md mx-auto lg:mx-0 lg:mr-auto transition-all duration-500 ease-in-out">
                    <div className="h-[500px]">
                      <PersonalChatbot 
                        profileId={(profile as any)?.id}
                        profileName={`${profile.name} ${profile.surname || ''}`.trim()}
                        onCreditConsumed={
                          // Only refresh credits if the logged-in user is the profile owner
                          user?.id === (profile as any)?.user_id ? refreshCredits : undefined
                        }
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Stats Grid - Same width as persona card */}
              <div className="flex justify-center">
                <ProfileStatsGrid 
                  stats={{
                    totalProducts: profile.products?.length || 0,
                    totalServices: profile.services?.length || 0,
                    totalOffers: profile.offers?.length || 0,
                    totalAsks: profile.asks?.length || 0,
                    totalProjects: profile.projects?.length || 0,
                    totalLinks: profile.social_links?.length || 0
                  }}
                  selectedSection={selectedSection}
                  onSectionClick={handleSectionClick}
                  profileUserId={profile?.user_id}
                />
              </div>

              {/* Conditional Content Based on Selected Section */}
              {selectedSection && (
                <div className="mt-16 animate-fade-in">
                  {selectedSection === 'products' && isVisible('products') && profile.products && profile.products.length > 0 && (
                    <PublicProductsSection products={profile.products} />
                  )}

                  {selectedSection === 'services' && isVisible('services') && profile.services && profile.services.length > 0 && (
                    <PublicServicesSection services={profile.services} />
                  )}

                  {selectedSection === 'asks' && isVisible('asks') && profile.asks && profile.asks.length > 0 && (
                    <PublicAsksSection asks={profile.asks} />
                  )}

                  {selectedSection === 'offers' && isVisible('offers') && profile.offers && profile.offers.length > 0 && (
                    <PublicOffersSection offers={profile.offers} />
                  )}

                  {selectedSection === 'projects' && isVisible('projects') && user && profile.projects && profile.projects.length > 0 && (
                    <PublicProjectsSection projects={profile.projects} />
                  )}

                  {selectedSection === 'socials' && isVisible('socials') && profile.social_links && profile.social_links.length > 0 && (
                    <PublicSocialLinksSection socialLinks={profile.social_links} />
                  )}
                </div>
              )}


              {/* Login Prompt for Non-Logged In Users */}
              {!user && (
                <div className="mt-16">
                  <ProfileLoginPrompt onLoginClick={handleLoginClick} />
                </div>
              )}

            </div>
          </div>
        </ResponsiveContainer>
      </ResponsiveLayout>
    </div>
  );
};

export default ProfileView;
