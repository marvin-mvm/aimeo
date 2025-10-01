import { Button } from "@/components/ui/button";
import { ResponsiveContainer } from "@/components/responsive/ResponsiveContainer";
import { ArrowRight, Sparkles } from "lucide-react";

interface OctoberHeroProps {
  onJoinWaitlist: () => void;
  onGetStarted: () => void;
}

export const OctoberHero = ({ onJoinWaitlist, onGetStarted }: OctoberHeroProps) => {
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
          <div className="inline-flex items-center px-4 py-2 rounded-full bg-gradient-to-r from-indigo-500/10 to-purple-500/10 border border-indigo-500/20 backdrop-blur-sm">
            <Sparkles className="w-4 h-4 text-indigo-400 mr-2" />
            <span className="text-sm font-medium text-indigo-300">AI-Powered P2P Marketplace • Join Early Access</span>
          </div>

          {/* Main Headline */}
          <div className="space-y-6">
            <h1 className="text-5xl sm:text-6xl lg:text-7xl xl:text-8xl font-bold leading-[1.05] tracking-tight text-white">
              Stop letting AI{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-orange-400">
                define you
              </span>
              <br />
              without your{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">
                permission
              </span>
            </h1>
          </div>

          {/* Subheadline */}
          <p className="text-2xl sm:text-3xl text-slate-300 font-medium leading-relaxed max-w-5xl mx-auto">
            Build your AI-searchable persona, sell directly with{" "}
            <span className="text-white font-semibold">0% commission</span>, and get discovered by the right people—on your terms.
          </p>

          {/* Value Props */}
          <div className="flex flex-wrap justify-center gap-4 text-slate-400 text-sm sm:text-base">
            <div className="flex items-center space-x-2 bg-slate-800/50 px-4 py-2 rounded-full border border-slate-700/50">
              <div className="w-2 h-2 bg-green-400 rounded-full"></div>
              <span>Control your AI identity</span>
            </div>
            <div className="flex items-center space-x-2 bg-slate-800/50 px-4 py-2 rounded-full border border-slate-700/50">
              <div className="w-2 h-2 bg-blue-400 rounded-full"></div>
              <span>Zero platform fees</span>
            </div>
            <div className="flex items-center space-x-2 bg-slate-800/50 px-4 py-2 rounded-full border border-slate-700/50">
              <div className="w-2 h-2 bg-purple-400 rounded-full"></div>
              <span>Instant discoverability</span>
            </div>
          </div>

          {/* CTA Section */}
          <div className="pt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Button 
              onClick={onGetStarted} 
              className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:from-indigo-600 hover:via-purple-600 hover:to-pink-600 text-white border-none px-10 py-6 text-lg font-bold rounded-xl shadow-lg shadow-indigo-500/30 hover:shadow-xl hover:shadow-indigo-500/40 transition-all duration-300 transform hover:scale-105 group" 
              size="lg"
            >
              Start Building Free
              <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </Button>
            
            <Button 
              onClick={onJoinWaitlist} 
              variant="outline"
              className="bg-transparent border-2 border-slate-600 text-slate-200 hover:bg-slate-800 hover:border-slate-500 px-10 py-6 text-lg font-semibold rounded-xl transition-all duration-300" 
              size="lg"
            >
              Join Waitlist
            </Button>
          </div>

          {/* Social Proof */}
          <div className="pt-8">
            <div className="flex items-center justify-center space-x-3 text-slate-400">
              <div className="flex -space-x-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-400 to-indigo-600 border-2 border-slate-950"></div>
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-400 to-purple-600 border-2 border-slate-950"></div>
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-pink-400 to-pink-600 border-2 border-slate-950"></div>
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 border-2 border-slate-950"></div>
              </div>
              <span className="font-medium">Join hundreds of early adopters building their AI presence</span>
            </div>
          </div>
        </div>
      </ResponsiveContainer>
    </section>
  );
};
