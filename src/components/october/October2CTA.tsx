import { Button } from "@/components/ui/button";
import { ResponsiveContainer } from "@/components/responsive/ResponsiveContainer";
import { ArrowRight, CheckCircle } from "lucide-react";

interface October2CTAProps {
  onGetStarted: () => void;
}

export const October2CTA = ({ onGetStarted }: October2CTAProps) => {
  const benefits = [
    "Control your AI identity",
    "0% commission forever",
    "Instant discoverability",
    "Personal AI chatbot"
  ];

  return (
    <section className="py-20 sm:py-32 bg-slate-950 relative overflow-hidden">
      {/* Dramatic gradient orbs with orange */}
      <div className="absolute inset-0">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-gradient-to-br from-orange-500/20 via-amber-500/20 to-yellow-500/20 rounded-full blur-3xl"></div>
      </div>
      
      <ResponsiveContainer className="text-center relative z-10">
        <div className="max-w-5xl mx-auto space-y-12">
          {/* Main CTA headline */}
          <div className="space-y-6">
            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white leading-tight">
              Ready to grow your business with
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-amber-400 to-yellow-400">
                AI-powered discovery?
              </span>
            </h2>
            
            <p className="text-xl sm:text-2xl text-slate-300 leading-relaxed max-w-3xl mx-auto">
              Join forward-thinking business owners building the future of P2P commerce.
            </p>
          </div>

          {/* Benefits grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-3xl mx-auto">
            {benefits.map((benefit, index) => (
              <div 
                key={index}
                className="flex items-center space-x-2 bg-slate-900/50 backdrop-blur-sm border border-slate-800/50 rounded-xl px-4 py-3 hover:border-orange-500/30 transition-all duration-300"
              >
                <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0" />
                <span className="text-slate-300 font-medium text-sm">{benefit}</span>
              </div>
            ))}
          </div>

          {/* CTA Button */}
          <div className="pt-8">
            <Button 
              onClick={onGetStarted} 
              className="bg-gradient-to-r from-orange-500 via-amber-500 to-yellow-500 hover:from-orange-600 hover:via-amber-600 hover:to-yellow-600 text-white border-none px-12 py-7 text-xl font-bold rounded-xl shadow-2xl shadow-orange-500/30 hover:shadow-orange-500/50 transition-all duration-300 transform hover:scale-105 group" 
              size="lg"
            >
              Create Your Free Account
              <ArrowRight className="ml-3 w-6 h-6 group-hover:translate-x-1 transition-transform duration-300" />
            </Button>
            
            <p className="mt-6 text-slate-400 text-sm">
              Free to start. No credit card required. Full control.
            </p>
          </div>

          {/* Trust indicators */}
          <div className="pt-12 flex flex-col sm:flex-row items-center justify-center gap-8 text-slate-400">
            <div className="flex items-center space-x-2">
              <CheckCircle className="w-5 h-5 text-green-500" />
              <span className="font-medium">0% commission</span>
            </div>
            
            <div className="hidden sm:block w-px h-8 bg-slate-700"></div>
            
            <div className="flex items-center space-x-2">
              <CheckCircle className="w-5 h-5 text-green-500" />
              <span className="font-medium">Free forever tier</span>
            </div>
            
            <div className="hidden sm:block w-px h-8 bg-slate-700"></div>
            
            <div className="flex items-center space-x-2">
              <CheckCircle className="w-5 h-5 text-green-500" />
              <span className="font-medium">Full data control</span>
            </div>
          </div>
        </div>
      </ResponsiveContainer>
    </section>
  );
};
