import React from 'react';
import { useNavigate } from "react-router-dom";
import { FacebookPixelEvents } from "@/utils/facebookPixel";
import { useUserProfile } from "@/hooks/useUserProfile";
import { OctoberHero } from "@/components/october/OctoberHero";
import { OctoberProblem } from "@/components/october/OctoberProblem";
import { OctoberFeatures } from "@/components/october/OctoberFeatures";
import { OctoberHowItWorks } from "@/components/october/OctoberHowItWorks";
import { OctoberCTA } from "@/components/october/OctoberCTA";
import { EcomLogoSlider } from "@/components/ecom/EcomLogoSlider";
import { EcomFAQ } from "@/components/ecom/EcomFAQ";
import { LandingFooter } from "@/components/landing/LandingFooter";

const OctoberLanding = () => {
  const navigate = useNavigate();
  const { user } = useUserProfile();
  
  const handleJoinWaitlist = () => {
    FacebookPixelEvents.lead(undefined, 'USD', 'Waitlist Signup');
    window.open('https://tally.so/r/waXqGy', '_blank');
  };

  const handleGetStarted = () => {
    if (user) {
      navigate('/myprofile');
    } else {
      navigate('/auth');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950">
      <main className="flex-1">
        <OctoberHero onJoinWaitlist={handleJoinWaitlist} onGetStarted={handleGetStarted} />
        <EcomLogoSlider />
        <OctoberProblem />
        <OctoberFeatures />
        <OctoberHowItWorks />
        <OctoberCTA onJoinWaitlist={handleJoinWaitlist} />
        <EcomFAQ />
      </main>
      <LandingFooter />
    </div>
  );
};

export default OctoberLanding;
