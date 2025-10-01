import { Button } from "@/components/ui/button";
import { ResponsiveContainer } from "@/components/responsive/ResponsiveContainer";
import { ArrowRight, CheckCircle } from "lucide-react";

interface OctoberCTAProps {
  onJoinWaitlist: () => void;
}

export const OctoberCTA = ({ onJoinWaitlist }: OctoberCTAProps) => {
  const benefits = [
    "Control your AI identity",
    "0% commission forever",
    "Instant discoverability",
    "Personal AI chatbot",
    "No SEO required",
    "Direct buyer connections"
  ];

  return (
    <section className="py-20 sm:py-32 bg-slate-950 relative overflow-hidden">
      {/* Dramatic gradient orbs */}
      <div className="absolute inset-0">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-br from-indigo-500/20 via-purple-500/20 to-pink-500/20 rounded-full blur-3xl"></div>
      </div>
      
      <ResponsiveContainer className="text-center relative z-10">
        <div className="max-w-5xl mx-auto space-y-12">
          {/* Main CTA headline */}
          <div className="space-y-6">
            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight">
              Ready to take control of your
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400">
                AI-powered digital identity?
              </span>
            </h2>
            
            <p className="text-xl sm:text-2xl text-slate-300 leading-relaxed max-w-3xl mx-auto">
              Join forward-thinking entrepreneurs, creators, and professionals building the future of P2P commerce.
            </p>
          </div>

          {/* Benefits grid */}
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 max-w-3xl mx-auto">
            {benefits.map((benefit, index) => (
              <div 
                key={index}
                className="flex items-center space-x-2 bg-slate-900/50 backdrop-blur-sm border border-slate-800/50 rounded-xl px-4 py-3 hover:border-indigo-500/30 transition-all duration-300"
              >
                <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                <span className="text-slate-300 font-medium text-sm">{benefit}</span>
              </div>
            ))}
          </div>

          {/* CTA Buttons */}
          <div className="pt-8">
            <Button 
              onClick={onJoinWaitlist} 
              className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:from-indigo-600 hover:via-purple-600 hover:to-pink-600 text-white border-none px-12 py-7 text-xl font-bold rounded-xl shadow-2xl shadow-indigo-500/30 hover:shadow-indigo-500/50 transition-all duration-300 transform hover:scale-105 group" 
              size="lg"
            >
              Join the Waitlist Now
              <ArrowRight className="ml-3 w-6 h-6 group-hover:translate-x-1 transition-transform duration-300" />
            </Button>
            
            <p className="mt-6 text-slate-400 text-sm">
              Free during beta. No credit card required. Cancel anytime.
            </p>
          </div>

          {/* Trust indicators */}
          <div className="pt-12 flex flex-col sm:flex-row items-center justify-center gap-8 text-slate-400">
            <div className="flex items-center space-x-2">
              <div className="flex -space-x-2">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-400 to-indigo-600 border-2 border-slate-950"></div>
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-400 to-purple-600 border-2 border-slate-950"></div>
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-pink-400 to-pink-600 border-2 border-slate-950"></div>
              </div>
              <span className="font-medium">500+ early adopters</span>
            </div>
            
            <div className="hidden sm:block w-px h-8 bg-slate-700"></div>
            
            <div className="flex items-center space-x-2">
              <CheckCircle className="w-5 h-5 text-green-500" />
              <span className="font-medium">Launching soon</span>
            </div>
            
            <div className="hidden sm:block w-px h-8 bg-slate-700"></div>
            
            <div className="flex items-center space-x-2">
              <CheckCircle className="w-5 h-5 text-green-500" />
              <span className="font-medium">Free forever tier</span>
            </div>
          </div>
        </div>
      </ResponsiveContainer>
    </section>
  );
};
