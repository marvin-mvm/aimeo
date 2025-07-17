import { Button } from "@/components/ui/button";
import { ResponsiveHeading } from "@/components/responsive/ResponsiveText";
import { ResponsiveContainer } from "@/components/responsive/ResponsiveContainer";

interface LandingHeroProps {
  onJoinWaitlist: () => void;
  onPreviewApp: () => void;
}

export const LandingHero = ({ onJoinWaitlist, onPreviewApp }: LandingHeroProps) => {
  return (
    <section className="py-16 sm:py-24 lg:py-[60px]">
      <ResponsiveContainer className="text-center">
        <div className="max-w-5xl mx-auto space-y-8">
          {/* Main Headline */}
          <ResponsiveHeading level={1} className="leading-tight tracking-tight">
            Discover{" "}
            <span className="text-purple-600 italic tracking-tight">persona</span>, get{" "}
            <span className="text-red-500 italic tracking-tight">leads</span>, build{" "}
            <span className="text-blue-600 italic tracking-tight">trust</span>,
            <br className="hidden sm:block" />
            <span className="sm:hidden"> </span>accept{" "}
            <span className="text-amber-600 italic tracking-tight">offers</span>, make{" "}
            <span className="text-green-600 italic tracking-tight">sales</span>
            <br />
            <span className="text-slate-500 text-2xl sm:text-3xl lg:text-4xl">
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
            <Button onClick={onPreviewApp} variant="outline" className="border-slate-300 text-slate-700 hover:bg-slate-50 px-8 py-3 text-lg font-semibold rounded-lg" size="lg">
              Preview App
            </Button>
          </div>
        </div>
      </ResponsiveContainer>
    </section>
  );
};