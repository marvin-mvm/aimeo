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
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row justify-between items-center text-slate-400 text-sm">
          <p>&copy; 2025 Aimeo.ai. All rights reserved.</p>
          <p>Built with ❤️ for professionals worldwide</p>
        </div>
      </div>
    </ResponsiveLayout>
  );
};

export default AimeoLanding;