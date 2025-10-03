import React from 'react';
import { useNavigate } from "react-router-dom";
import { FacebookPixelEvents } from "@/utils/facebookPixel";
import { useUserProfile } from "@/hooks/useUserProfile";
import { October3AnnouncementBar } from "@/components/october/October3AnnouncementBar";
import { October3PromoSection } from "@/components/october/October3PromoSection";
import { October3Hero } from "@/components/october/October3Hero";
import { October3Value } from "@/components/october/October3Value";
import { October3AIIdentity } from "@/components/october/October3AIIdentity";
import { October3Features } from "@/components/october/October3Features";
import { October3CTA } from "@/components/october/October3CTA";
import { October3LogoSlider } from "@/components/october/October3LogoSlider";
import { October3AsSeenIn } from "@/components/october/October3AsSeenIn";
import { October3FAQ } from "@/components/october/October3FAQ";
import { LandingFooter } from "@/components/landing/LandingFooter";

const October3Landing = () => {
  const navigate = useNavigate();
  const { user } = useUserProfile();

  const handleGetStarted = () => {
    if (user) {
      FacebookPixelEvents.initiateCheckout(0, 'USD');
      navigate('/myprofile');
    } else {
      FacebookPixelEvents.lead(0, 'USD', 'Sign Up Click');
      navigate('/auth?mode=signup');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950">
      <October3AnnouncementBar />
      <October3PromoSection />
      <main className="flex-1">
        <October3Hero onGetStarted={handleGetStarted} />
        <October3LogoSlider />
        <October3Value />
        <October3AIIdentity />
        <October3Features />
        <October3CTA onGetStarted={handleGetStarted} />
        <October3AsSeenIn />
        <October3FAQ />
      </main>
      <LandingFooter />
    </div>
  );
};

export default October3Landing;
