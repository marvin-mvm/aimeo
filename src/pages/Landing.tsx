import React from 'react';
import { ResponsiveLayout } from "@/components/responsive/ResponsiveLayout";
import { useNavigate } from "react-router-dom";
import { LandingHeader } from "@/components/landing/LandingHeader";
import { LandingHero } from "@/components/landing/LandingHero";
import { LandingFeatures } from "@/components/landing/LandingFeatures";
import { LandingVideo } from "@/components/landing/LandingVideo";
import { LandingFAQ } from "@/components/landing/LandingFAQ";
import { LandingFooter } from "@/components/landing/LandingFooter";
import { useCrawlerDetection } from "@/hooks/useCrawlerDetection";
import { SEOContent } from "@/components/SEOContent";
const Landing = () => {
  const navigate = useNavigate();
  const { isCrawler, crawlerType } = useCrawlerDetection();
  
  const handlePreviewApp = () => {
    navigate('/ai-search');
  };
  
  const handleJoinWaitlist = () => {
    window.open('https://tally.so/r/waXqGy', '_blank');
  };

  return (
    <ResponsiveLayout>
      {/* Core SEO Content for all visitors */}
      <SEOContent crawlerType={crawlerType} />
      
      <LandingHeader
        onPreviewApp={handlePreviewApp}
        onJoinWaitlist={handleJoinWaitlist}
      />
      <main className="flex-1 py-0">
        <LandingHero 
          onJoinWaitlist={handleJoinWaitlist}
          onPreviewApp={handlePreviewApp}
        />
        <LandingFeatures />
        <LandingVideo />
        <LandingFAQ />
      </main>
      <LandingFooter />
    </ResponsiveLayout>
  );
};
export default Landing;