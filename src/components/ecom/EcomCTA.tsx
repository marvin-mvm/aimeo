import { Button } from "@/components/ui/button";
import { ResponsiveContainer } from "@/components/responsive/ResponsiveContainer";
import { ArrowRight, Clock, Users, Star } from "lucide-react";

interface EcomCTAProps {
  onJoinWaitlist: () => void;
}

export const EcomCTA = ({ onJoinWaitlist }: EcomCTAProps) => {
  return (
    <section className="py-16 sm:py-24 bg-slate-950 relative overflow-hidden">
      {/* Background decoration */}
      <div className="absolute inset-0">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-indigo-500/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-1/4 w-80 h-80 bg-purple-500/10 rounded-full blur-3xl"></div>
      </div>
      
      <ResponsiveContainer className="text-center relative z-10">
        <div className="max-w-4xl mx-auto space-y-8">
          
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-tight">
            Ready to build your
            <br />
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">
              trusted digital persona?
            </span>
          </h2>
          
          <p className="text-xl text-slate-400 leading-relaxed font-medium max-w-2xl mx-auto">
            Join global entrepreneurs and freelancers in building the future of AI-powered P2P commerce.
          </p>

          <div className="pt-6 space-y-6">
            <Button 
              onClick={onJoinWaitlist} 
              className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:from-indigo-600 hover:via-purple-600 hover:to-pink-600 text-white border-none px-10 py-4 text-lg font-bold rounded-xl shadow-lg shadow-indigo-500/20 hover:shadow-xl hover:shadow-indigo-500/30 transition-all duration-300 transform hover:scale-105 group" 
              size="lg"
            >
              Join the Waitlist
              <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform duration-300" />
            </Button>
            
          </div>
        </div>
      </ResponsiveContainer>
    </section>
  );
};