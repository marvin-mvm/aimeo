
import { useParams, useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { ArrowLeft, User } from "lucide-react";
import { ProfileShowcaseCard } from "@/components/profile/ProfileShowcaseCard";
import { ProfileLoginPrompt } from "@/components/profile/ProfileLoginPrompt";
import { useProfileView } from "@/hooks/useProfileView";
import { ResponsiveLayout } from "@/components/responsive/ResponsiveLayout";
import { ResponsiveContainer } from "@/components/responsive/ResponsiveContainer";
import { ResponsiveHeading, ResponsiveParagraph } from "@/components/responsive/ResponsiveText";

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

const ProfileView = () => {
  const { id: profileId } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const { profile, loading, user } = useProfileView(profileId);
  const { isCrawler } = useCrawlerDetection();
  const [crawlerHtmlContent, setCrawlerHtmlContent] = useState<string>('');
  const [selectedSection, setSelectedSection] = useState<string | null>(null);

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
    // Navigate back to Browse tab instead of default search
    navigate("/?tab=profiles");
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
            <div className="h-8 bg-gray-300 rounded w-1/4"></div>
            <div className="h-64 bg-gray-300 rounded"></div>
            <div className="h-32 bg-gray-300 rounded"></div>
          </div>
        </ResponsiveContainer>
      </ResponsiveLayout>
    );
  }

  if (!profile) {
    return (
      <ResponsiveLayout>
        <ResponsiveContainer className="py-8">
          <div className="text-center py-12">
            <User className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <ResponsiveHeading level={3} className="text-lg font-medium text-gray-600 mb-2">Profile not found</ResponsiveHeading>
            <ResponsiveParagraph size="sm" className="text-sm text-gray-500 mb-4">The profile you're looking for doesn't exist.</ResponsiveParagraph>
            <Button onClick={handleBackClick}>Go back to Browse</Button>
          </div>
        </ResponsiveContainer>
      </ResponsiveLayout>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-purple-50/30 to-blue-50/30">
      <ResponsiveLayout>
        <ResponsiveContainer className="py-8">
          <Button
            variant="ghost"
            onClick={handleBackClick}
            className="mb-8 flex items-center gap-2 hover:bg-white/60 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Browse
          </Button>

          <div className="space-y-12 max-w-6xl mx-auto">
            {/* AI Persona Card - Centered */}
            <div className="flex justify-center">
              <div className="w-full max-w-md">
                <ProfileShowcaseCard 
                  profile={{
                    name: profile.name,
                    surname: profile.surname || '',
                    age: 0, // Not available in profileView data
                    country: profile.country || '',
                    bio: profile.bio || '',
                    socialLinks: profile.social_links?.map(link => ({
                      id: link.id,
                      platform: 'unknown', // Platform not available in profileView data
                      url: link.url,
                      post_url: undefined,
                      verification_status: undefined,
                      verification_code: undefined,
                      verification_date: undefined
                    })) || [],
                    workPlatformLinks: [], // Not available in profileView data
                    links: [],
                    projects: profile.projects || [],
                    products: profile.products || [],
                    services: profile.services || [],
                    offers: profile.offers || [],
                    asks: profile.asks || [],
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
              />
            </div>

            {/* Conditional Content Based on Selected Section */}
            {selectedSection && (
              <div className="mt-16 animate-fade-in">
                {selectedSection === 'products' && profile.products && profile.products.length > 0 && (
                  <PublicProductsSection products={profile.products} />
                )}

                {selectedSection === 'services' && profile.services && profile.services.length > 0 && (
                  <PublicServicesSection services={profile.services} />
                )}

                {selectedSection === 'asks' && profile.asks && profile.asks.length > 0 && (
                  <PublicAsksSection asks={profile.asks} />
                )}

                {selectedSection === 'offers' && profile.offers && profile.offers.length > 0 && (
                  <PublicOffersSection offers={profile.offers} />
                )}

                {selectedSection === 'projects' && user && profile.projects && profile.projects.length > 0 && (
                  <PublicProjectsSection projects={profile.projects} />
                )}

                {selectedSection === 'links' && profile.social_links && profile.social_links.length > 0 && (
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
        </ResponsiveContainer>
      </ResponsiveLayout>
    </div>
  );
};

export default ProfileView;
