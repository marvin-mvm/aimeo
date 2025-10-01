import React from 'react';
import { useNavigate } from "react-router-dom";
import { FacebookPixelEvents } from "@/utils/facebookPixel";
import { useUserProfile } from "@/hooks/useUserProfile";
import { October2Hero } from "@/components/october/October2Hero";
import { October2Value } from "@/components/october/October2Value";
import { October2Features } from "@/components/october/October2Features";
import { October2CTA } from "@/components/october/October2CTA";
import { EcomLogoSlider } from "@/components/ecom/EcomLogoSlider";
import { EcomFAQ } from "@/components/ecom/EcomFAQ";
import { LandingFooter } from "@/components/landing/LandingFooter";

const October2Landing = () => {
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
      <main className="flex-1">
        <October2Hero onGetStarted={handleGetStarted} />
        <EcomLogoSlider />
        <October2Value />
        <October2Features />
        <October2CTA onGetStarted={handleGetStarted} />
        <EcomFAQ />
      </main>
      <LandingFooter />
    </div>
  );
};

export default October2Landing;
