import { Button } from "@/components/ui/button";
import { ResponsiveHeading, ResponsiveParagraph } from "@/components/responsive/ResponsiveText";
import { ResponsiveContainer } from "@/components/responsive/ResponsiveContainer";

interface EcomHeroProps {
  onJoinWaitlist: () => void;
}

export const EcomHero = ({ onJoinWaitlist }: EcomHeroProps) => {
  return (
    <section className="pt-12 pb-20 sm:pt-16 sm:pb-28 lg:pt-20 lg:pb-32 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0 bg-gradient-to-br from-indigo-50/50 via-white to-purple-50/30"></div>
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-full opacity-20">
        <div className="absolute top-20 left-10 w-72 h-72 bg-gradient-to-br from-blue-400/20 to-purple-400/20 rounded-full blur-3xl"></div>
        <div className="absolute top-40 right-10 w-96 h-96 bg-gradient-to-br from-pink-400/20 to-indigo-400/20 rounded-full blur-3xl"></div>
      </div>
      
      <ResponsiveContainer className="text-center relative z-10">
        <div className="max-w-5xl mx-auto space-y-8 sm:space-y-10">
          {/* Badge */}
          <div className="inline-flex items-center px-4 py-2 rounded-full bg-gradient-to-r from-indigo-500/10 to-purple-500/10 border border-indigo-200/50 backdrop-blur-sm">
            <span className="text-sm font-medium text-indigo-700">🚀 Early Access • Join the Beta</span>
          </div>

          {/* Main Headline */}
          <div className="space-y-4">
            <h1 className="text-4xl sm:text-5xl lg:text-6xl xl:text-7xl font-bold leading-[1.1] tracking-tight text-slate-900">
              Build{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-indigo-600">trust</span>.{" "}
              Sell{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-600 to-green-600">more</span>.
              <br />
              Get{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600">discovered</span>{" "}
              in an AI marketplace
            </h1>
          </div>

          {/* Subheadline */}
          <p className="text-xl sm:text-2xl text-slate-600 font-medium leading-relaxed max-w-4xl mx-auto">
            Just one link to build trust. Turn your shop or bio into a{" "}
            <span className="text-slate-900 font-semibold">source of credibility</span>.
          </p>

          {/* CTA Section */}
          <div className="pt-8 space-y-6">
            <Button 
              onClick={onJoinWaitlist} 
              className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-700 hover:via-purple-700 hover:to-pink-700 text-white border-none px-8 py-4 text-lg font-semibold rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105" 
              size="lg"
            >
              Join the Waitlist →
            </Button>
            
            <div className="flex items-center justify-center space-x-2 text-sm text-slate-500">
              <div className="flex -space-x-2">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 border-2 border-white"></div>
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-400 to-purple-600 border-2 border-white"></div>
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-pink-400 to-pink-600 border-2 border-white"></div>
              </div>
              <span className="font-medium">Become an early adopter</span>
            </div>
          </div>
        </div>
      </ResponsiveContainer>
    </section>
  );
};