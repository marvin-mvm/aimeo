import { Button } from "@/components/ui/button";
import { ResponsiveHeading, ResponsiveParagraph } from "@/components/responsive/ResponsiveText";
import { ResponsiveContainer } from "@/components/responsive/ResponsiveContainer";

interface EcomHeroProps {
  onJoinWaitlist: () => void;
}

export const EcomHero = ({ onJoinWaitlist }: EcomHeroProps) => {
  return (
    <section className="pt-12 pb-20 sm:pt-16 sm:pb-28 lg:pt-20 lg:pb-32 relative overflow-hidden bg-slate-950">
      {/* Background decoration */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-950 via-slate-900 to-slate-950"></div>
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-full opacity-10">
        <div className="absolute top-20 left-10 w-72 h-72 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-full blur-3xl"></div>
        <div className="absolute top-40 right-10 w-96 h-96 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full blur-3xl"></div>
      </div>
      
      <ResponsiveContainer className="text-center relative z-10">
        <div className="max-w-5xl mx-auto space-y-8 sm:space-y-10">
          {/* Badge */}
          <div className="inline-flex items-center px-4 py-2 rounded-full bg-indigo-500/10 border border-indigo-500/20 backdrop-blur-sm">
            <span className="text-sm font-medium text-indigo-300">🚀 Early Access • Join the Beta</span>
          </div>

          {/* Main Headline */}
          <div className="space-y-4">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-bold leading-[1.1] tracking-tight text-white">
              Build{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-blue-400">trust</span>.{" "}
              Sell{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-green-400">more</span>.
              <br />
              Get{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">discovered</span>{" "}
              in an AI marketplace
            </h1>
          </div>

          {/* Subheadline */}
          <p className="text-xl sm:text-2xl text-slate-400 font-medium leading-relaxed max-w-4xl mx-auto">
            Just one link to build trust. Turn your shop or bio into a{" "}
            <span className="text-slate-200 font-semibold">source of credibility</span>.
          </p>

          {/* CTA Section */}
          <div className="pt-8 space-y-6">
            <Button 
              onClick={onJoinWaitlist} 
              className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:from-indigo-600 hover:via-purple-600 hover:to-pink-600 text-white border-none px-8 py-4 text-lg font-semibold rounded-xl shadow-lg shadow-indigo-500/20 hover:shadow-xl hover:shadow-indigo-500/30 transition-all duration-300 transform hover:scale-105" 
              size="lg"
            >
              Join the Waitlist →
            </Button>
            
            <div className="flex items-center justify-center space-x-2 text-sm text-slate-400">
              <div className="flex -space-x-2">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-400 to-indigo-600 border-2 border-slate-950"></div>
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-400 to-purple-600 border-2 border-slate-950"></div>
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-pink-400 to-pink-600 border-2 border-slate-950"></div>
              </div>
              <span className="font-medium">Become an early adopter</span>
            </div>
          </div>
        </div>
      </ResponsiveContainer>
    </section>
  );
};