import React from 'react';
import { useNavigate } from "react-router-dom";
import { FacebookPixelEvents } from "@/utils/facebookPixel";
import { useUserProfile } from "@/hooks/useUserProfile";
import { October3AnnouncementBar } from "@/components/october/October3AnnouncementBar";
import { October3PromoSection } from "@/components/october/October3PromoSection";
import { October1Hero } from "@/components/october/October1Hero";
import { October1BusinessValue } from "@/components/october/October1BusinessValue";
import { EcomLogoSlider } from "@/components/ecom/EcomLogoSlider";
import { October1AIIdentity } from "@/components/october/October1AIIdentity";
import { OctoberFeatures } from "@/components/october/OctoberFeatures";
import { OctoberHowItWorks } from "@/components/october/OctoberHowItWorks";
import { October1CTA } from "@/components/october/October1CTA";
import { EcomFAQ } from "@/components/ecom/EcomFAQ";
import { LandingFooter } from "@/components/landing/LandingFooter";

const October4Landing = () => {
  const navigate = useNavigate();
  const { user } = useUserProfile();

  const handleGetStarted = () => {
    if (user) {
      FacebookPixelEvents.initiateCheckout(0, 'USD');
      navigate('/myprofile');
    } else {
      FacebookPixelEvents.lead(0, 'USD', 'Sign Up Click');
      navigate('/auth');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950">
      <October3AnnouncementBar />
      <October3PromoSection />
      <main className="flex-1">
        <October1Hero onGetStarted={handleGetStarted} />
        <October1BusinessValue />
        <EcomLogoSlider />
        <October1AIIdentity />
        <OctoberFeatures />
        <OctoberHowItWorks />
        <October1CTA onGetStarted={handleGetStarted} />
        <EcomFAQ />
      </main>
      <LandingFooter />
    </div>
  );
};

export default October4Landing;
