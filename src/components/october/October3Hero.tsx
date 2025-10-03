import { Button } from "@/components/ui/button";
import { ResponsiveContainer } from "@/components/responsive/ResponsiveContainer";
import { ArrowRight, Sparkles } from "lucide-react";

interface October3HeroProps {
  onGetStarted: () => void;
}

export const October3Hero = ({ onGetStarted }: October3HeroProps) => {
  return (
    <section className="pt-20 pb-32 relative overflow-hidden bg-slate-950">
      {/* Background decoration */}
      <div className="absolute inset-0">
        <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-gradient-to-br from-indigo-500/20 to-purple-500/20 rounded-full blur-3xl"></div>
        <div className="absolute top-20 right-1/4 w-[500px] h-[500px] bg-gradient-to-br from-purple-500/20 to-pink-500/20 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-[400px] h-[400px] bg-gradient-to-br from-blue-500/10 to-indigo-500/10 rounded-full blur-3xl"></div>
      </div>
      
      <ResponsiveContainer className="text-center relative z-10">
        <div className="max-w-6xl mx-auto space-y-10">
          {/* Badge */}
          <div className="inline-flex items-center px-4 py-2 rounded-full bg-gradient-to-r from-orange-600/15 to-amber-600/15 border border-orange-500/30 backdrop-blur-sm">
            <Sparkles className="w-4 h-4 text-orange-400 mr-2" />
            <span className="text-sm font-medium text-orange-300">For Freelancers & Business Owners</span>
          </div>

          {/* Main Headline */}
          <div className="space-y-6">
            <h1 className="text-5xl sm:text-6xl lg:text-7xl xl:text-8xl font-bold leading-[1.05] tracking-tight text-white">
              Build{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-amber-400">
                trust
              </span>
              . Sell{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-green-400">
                more
              </span>
              .
              <br />
              Get discovered in an <span className="text-orange-400">AI</span>{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-pink-400 to-purple-400">
                marketplace
              </span>
            </h1>
          </div>

          {/* Subheadline */}
          <p className="text-2xl sm:text-3xl text-slate-300 font-medium leading-relaxed max-w-5xl mx-auto">
            The first P2P marketplace where you get discovered by AI—with{" "}
            <span className="text-white font-semibold">0% commission</span> and instant credibility.
          </p>

          {/* Value Props */}
          <div className="flex flex-wrap justify-center gap-4 text-slate-400 text-sm sm:text-base">
            <div className="flex items-center space-x-2 bg-slate-800/50 px-4 py-2 rounded-full border border-slate-700/50">
              <div className="w-2 h-2 bg-emerald-400 rounded-full"></div>
              <span>Zero platform fees</span>
            </div>
            <div className="flex items-center space-x-2 bg-slate-800/50 px-4 py-2 rounded-full border border-slate-700/50">
              <div className="w-2 h-2 bg-orange-400 rounded-full"></div>
              <span>AI-powered discovery</span>
            </div>
            <div className="flex items-center space-x-2 bg-slate-800/50 px-4 py-2 rounded-full border border-slate-700/50">
              <div className="w-2 h-2 bg-amber-400 rounded-full"></div>
              <span>Build instant credibility</span>
            </div>
          </div>

          {/* CTA Section */}
          <div className="pt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button 
              onClick={onGetStarted} 
              className="bg-gradient-to-r from-orange-600 via-amber-600 to-yellow-500 hover:from-orange-700 hover:via-amber-700 hover:to-yellow-600 text-white border-none px-10 py-6 text-lg font-bold rounded-xl shadow-lg shadow-orange-600/40 hover:shadow-xl hover:shadow-orange-600/60 transition-all duration-300 transform hover:scale-105 group" 
              size="lg"
            >
              Create Your Account Free
              <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Button>
          </div>
        </div>
      </ResponsiveContainer>
    </section>
  );
};
