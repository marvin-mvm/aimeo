import { Button } from "@/components/ui/button";
import { ResponsiveHeading } from "@/components/responsive/ResponsiveText";
import { ResponsiveContainer } from "@/components/responsive/ResponsiveContainer";

interface LandingHeroProps {
  onJoinWaitlist: () => void;
  onPreviewApp: () => void;
}

export const LandingHero = ({ onJoinWaitlist, onPreviewApp }: LandingHeroProps) => {
  return (
    <section className="py-16 sm:py-24 lg:py-[60px] relative overflow-hidden bg-slate-950">
      {/* Background decoration */}
      <div className="absolute inset-0">
        <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-gradient-to-br from-indigo-500/20 to-purple-500/20 rounded-full blur-3xl"></div>
        <div className="absolute top-20 right-1/4 w-[500px] h-[500px] bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[400px] h-[400px] bg-gradient-to-br from-blue-500/10 to-indigo-500/10 rounded-full blur-3xl"></div>
      </div>
      
      <ResponsiveContainer className="text-center relative z-10">
        <div className="max-w-5xl mx-auto space-y-8">
          {/* Main Headline */}
          <ResponsiveHeading level={1} className="leading-tight tracking-tight text-white">
            Discover{" "}
            <span className="text-purple-400 italic tracking-tight">persona</span>, get{" "}
            <span className="text-red-400 italic tracking-tight">leads</span>, build{" "}
            <span className="text-blue-400 italic tracking-tight">trust</span>,
            <br className="hidden sm:block" />
            <span className="sm:hidden"> </span>accept{" "}
            <span className="text-amber-400 italic tracking-tight">offers</span>, make{" "}
            <span className="text-green-400 italic tracking-tight">sales</span>
            <br />
            <span className="text-slate-400 text-2xl sm:text-3xl lg:text-4xl">
              - all in one AI-driven space
            </span>
          </ResponsiveHeading>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center pt-8">
            <Button 
              onClick={onJoinWaitlist} 
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white border-none px-8 py-3 text-lg font-semibold rounded-lg" 
              size="lg"
            >
              Join Waitlist
            </Button>
            <Button onClick={onPreviewApp} variant="outline" className="border-slate-600 text-white hover:bg-slate-800 px-8 py-3 text-lg font-semibold rounded-lg" size="lg">
              Preview App
            </Button>
          </div>
        </div>
      </ResponsiveContainer>
    </section>
  );
};