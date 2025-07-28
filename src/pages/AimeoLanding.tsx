import React from 'react';
import { ResponsiveLayout } from "@/components/responsive/ResponsiveLayout";
import { AimeoHeader } from "@/components/aimeo/AimeoHeader";
import { AimeoHero } from "@/components/aimeo/AimeoHero";
import { AimeoProblem } from "@/components/aimeo/AimeoProblem";
import { AimeoSolution } from "@/components/aimeo/AimeoSolution";
import { AimeoDifferentiators } from "@/components/aimeo/AimeoDifferentiators";
import { AimeoDiscovery } from "@/components/aimeo/AimeoDiscovery";
import { AimeoAudience } from "@/components/aimeo/AimeoAudience";
import { AimeoDemo } from "@/components/aimeo/AimeoDemo";
import { AimeoSummary } from "@/components/aimeo/AimeoSummary";
import { AimeoFooter } from "@/components/aimeo/AimeoFooter";

const AimeoLanding = () => {
  return (
    <ResponsiveLayout className="bg-gradient-to-b from-slate-50 via-white to-slate-50">
      <AimeoHeader />
      <main className="flex-1">
        <AimeoHero />
        <AimeoProblem />
        <AimeoSolution />
        <AimeoDifferentiators />
        <AimeoDiscovery />
        <AimeoAudience />
        <AimeoDemo />
        <AimeoSummary />
      </main>
      <AimeoFooter />
    </ResponsiveLayout>
  );
};

export default AimeoLanding;