import React from 'react';
import { ResponsiveLayout } from "@/components/responsive/ResponsiveLayout";
import { useNavigate } from "react-router-dom";
import { FacebookPixelEvents } from "@/utils/facebookPixel";
import { ResponsiveHeader } from "@/components/responsive/ResponsiveHeader";
import { useUserProfile } from "@/hooks/useUserProfile";
import { TabType } from "@/components/TabNavigation";
import { EcomHero } from "@/components/ecom/EcomHero";
import { EcomLogoSlider } from "@/components/ecom/EcomLogoSlider";
import { EcomAbout } from "@/components/ecom/EcomAbout";
import { EcomHowItWorks } from "@/components/ecom/EcomHowItWorks";
import { EcomAudience } from "@/components/ecom/EcomAudience";
import { EcomFeatures } from "@/components/ecom/EcomFeatures";
import { EcomCTA } from "@/components/ecom/EcomCTA";
import { EcomFAQ } from "@/components/ecom/EcomFAQ";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { useCrawlerDetection } from "@/hooks/useCrawlerDetection";
import { SEOContent } from "@/components/SEOContent";

const EcomLanding = () => {
  const navigate = useNavigate();
  const { isCrawler, crawlerType } = useCrawlerDetection();
  const { user, userProfile } = useUserProfile();
  
  const handlePreviewApp = () => {
    navigate('/ai-search');
  };
  
  const handleJoinWaitlist = () => {
    // Track Facebook Pixel Lead event
    FacebookPixelEvents.lead(undefined, 'USD', 'Waitlist Signup');
    window.open('https://tally.so/r/waXqGy', '_blank');
  };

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

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-indigo-50/30">
      {/* SEO Content for AI Crawlers */}
      {isCrawler && <SEOContent crawlerType={crawlerType} />}
      
      <ResponsiveHeader
        user={user}
        userProfile={userProfile}
        activeTab="search"
        onTabChange={handleTabChange}
        onCreateProfileClick={handleCreateProfileClick}
      />
      <ResponsiveLayout>
      <main className="flex-1">
        <EcomHero onJoinWaitlist={handleJoinWaitlist} />
        <EcomLogoSlider />
        <EcomAbout />
        <EcomHowItWorks />
        <EcomAudience />
        <EcomFeatures />
        <EcomCTA onJoinWaitlist={handleJoinWaitlist} />
        <EcomFAQ />
      </main>
      <LandingFooter />
      </ResponsiveLayout>
    </div>
  );
};

export default EcomLanding;