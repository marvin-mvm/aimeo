import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ResponsiveContainer } from "@/components/responsive/ResponsiveContainer";
import { Button } from "@/components/ui/button";
import { Sparkles, Zap, Gift } from "lucide-react";

interface October3PromoSectionProps {
  buttonText?: string;
  buttonLink?: string;
}

export const October3PromoSection = ({ 
  buttonText = "Get Started Free",
  buttonLink = "/auth?mode=signup"
}: October3PromoSectionProps) => {
  const navigate = useNavigate();

  return (
    <section className="py-12 bg-slate-950 relative overflow-hidden border-b border-slate-800">
      {/* Wide, smooth centered orange glow background */}
      <div className="absolute inset-0">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1200px] h-[1200px] bg-gradient-to-br from-orange-600/18 to-amber-600/18 rounded-full blur-[120px]"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1600px] h-[1600px] bg-gradient-to-br from-orange-600/10 to-amber-600/10 rounded-full blur-[150px]"></div>
      </div>
      
      <ResponsiveContainer className="relative z-10">
        <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
          {/* Left side - Promo content */}
          <div className="flex-1 text-center lg:text-left space-y-4">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-orange-500/10 to-amber-500/10 border border-orange-500/20 rounded-full">
              <Gift className="w-4 h-4 text-orange-400" />
              <span className="text-sm font-semibold text-orange-300">LIMITED TIME OFFER</span>
            </div>
            
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-tight">
              Unlimited Free{" "}
              <span className="bg-gradient-to-r from-orange-400 via-amber-400 to-orange-500 bg-clip-text text-transparent">
                Image Generation
              </span>
            </h2>
            
            <p className="text-lg text-slate-300 max-w-2xl">
              Create stunning visuals for your products and services using <span className="font-semibold text-orange-400">Google Gemini</span>—completely free until <span className="font-bold text-orange-400">October 5, 2025</span>. Available for all users, free and premium!
            </p>
            
            <div className="flex flex-wrap items-center gap-4 justify-center lg:justify-start pt-2">
              <div className="flex items-center gap-2 text-slate-400">
                <Sparkles className="w-5 h-5 text-orange-400" />
                <span className="text-sm">AI-Powered</span>
              </div>
              <div className="flex items-center gap-2 text-slate-400">
                <Zap className="w-5 h-5 text-orange-400" />
                <span className="text-sm">Instant Results</span>
              </div>
            </div>
          </div>
          
          {/* Right side - CTA */}
          <div className="flex flex-col items-center gap-4">
            <Button
              onClick={() => navigate(buttonLink)}
              size="lg"
              className="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white font-bold px-8 py-6 text-lg shadow-lg shadow-orange-500/25 hover:shadow-orange-500/40 transition-all duration-300 border-0"
            >
              {buttonText}
            </Button>
            <p className="text-xs text-slate-500">No credit card required</p>
          </div>
        </div>
      </ResponsiveContainer>
    </section>
  );
};
