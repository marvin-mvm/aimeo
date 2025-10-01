import React from 'react';
import { useNavigate } from "react-router-dom";
import { FacebookPixelEvents } from "@/utils/facebookPixel";
import { useUserProfile } from "@/hooks/useUserProfile";
import { October1Hero } from "@/components/october/October1Hero";
import { October1BusinessValue } from "@/components/october/October1BusinessValue";
import { EcomLogoSlider } from "@/components/ecom/EcomLogoSlider";
import { October1AIIdentity } from "@/components/october/October1AIIdentity";
import { OctoberFeatures } from "@/components/october/OctoberFeatures";
import { OctoberHowItWorks } from "@/components/october/OctoberHowItWorks";
import { October1CTA } from "@/components/october/October1CTA";
import { EcomFAQ } from "@/components/ecom/EcomFAQ";
import { LandingFooter } from "@/components/landing/LandingFooter";

const October1Landing = () => {
  const navigate = useNavigate();
  const { user } = useUserProfile();
  
  const handleGetStarted = () => {
    FacebookPixelEvents.lead(undefined, 'USD', 'Account Creation');
    if (user) {
      navigate('/myprofile');
    } else {
      navigate('/auth');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950">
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

export default October1Landing;
