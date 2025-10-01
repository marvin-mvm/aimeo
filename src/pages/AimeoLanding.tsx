import React from 'react';
import { ResponsiveLayout } from "@/components/responsive/ResponsiveLayout";
import { AimeoHeader } from "@/components/aimeo/AimeoHeader";
import { useUserProfile } from "@/hooks/useUserProfile";
import { AimeoHero } from "@/components/aimeo/AimeoHero";
import { AimeoProfileEmbed } from "@/components/aimeo/AimeoProfileEmbed";
import { AimeoProblem } from "@/components/aimeo/AimeoProblem";
import { AimeoSolution } from "@/components/aimeo/AimeoSolution";
import { AimeoDifferentiators } from "@/components/aimeo/AimeoDifferentiators";
import { AimeoDiscovery } from "@/components/aimeo/AimeoDiscovery";
import { AimeoAudience } from "@/components/aimeo/AimeoAudience";
import { AimeoSummary } from "@/components/aimeo/AimeoSummary";
import AnnouncementBar from "@/components/AnnouncementBar";

const AimeoLanding = () => {
  const { user } = useUserProfile();

  return (
    <ResponsiveLayout className="bg-gradient-to-b from-slate-50 via-white to-slate-50">
      <AnnouncementBar />
      <AimeoHeader user={user} />
      <main className="flex-1">
        <AimeoHero />
        <AimeoProfileEmbed />
        <AimeoProblem />
        <AimeoSolution user={user} />
        <AimeoDifferentiators />
        <AimeoDiscovery />
        <AimeoAudience />
      </main>
      {/* Copyright bar */}
      <div className="bg-slate-900 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row justify-between items-center gap-4 text-slate-400 text-sm">
          <p>&copy; 2025 Aimeo.ai. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <a 
              href="https://x.com/aimeo_ai" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-slate-400 hover:text-white transition-colors"
              aria-label="Follow us on X (Twitter)"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
              </svg>
            </a>
            <a 
              href="https://www.instagram.com/aimeo.ai" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-slate-400 hover:text-white transition-colors"
              aria-label="Follow us on Instagram"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <rect width="20" height="20" x="2" y="2" rx="5" ry="5"/>
                <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
                <line x1="17.5" x2="17.51" y1="6.5" y2="6.5"/>
              </svg>
            </a>
            <a 
              href="https://web.facebook.com/aimeoai" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-slate-400 hover:text-white transition-colors"
              aria-label="Follow us on Facebook"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/>
              </svg>
            </a>
          </div>
          <p className="hidden sm:block">Built with ❤️ for professionals worldwide</p>
        </div>
      </div>
    </ResponsiveLayout>
  );
};

export default AimeoLanding;