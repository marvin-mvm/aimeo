import { ResponsiveContainer } from "@/components/responsive/ResponsiveContainer";
import { ShoppingBag, Shield, Zap, Target } from "lucide-react";

export const October2Value = () => {
  const benefits = [
    {
      icon: ShoppingBag,
      title: "Zero Commission Sales",
      description: "Unlike Etsy, Fiverr, or Upwork that charge 5-20% fees, keep 100% of what you earn. Direct connections mean full profit."
    },
    {
      icon: Zap,
      title: "AI-Powered Discovery in Aimeo",
      description: "Get found instantly in Aimeo's AI marketplace. Your profile is optimized for AI search within our platform—no SEO required."
    },
    {
      icon: Shield,
      title: "Control Your AI Identity",
      description: "AI is already answering questions about your business. With Aimeo, you define the information AI uses to represent you."
    },
    {
      icon: Target,
      title: "Instant Credibility & Trust",
      description: "One link showcases your verified portfolio, services, and expertise. Build trust immediately with potential buyers."
    }
  ];

  return (
    <section className="py-20 sm:py-28 bg-slate-950 relative overflow-hidden">
      {/* Subtle grid background */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: 'linear-gradient(rgba(249, 115, 22, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(249, 115, 22, 0.1) 1px, transparent 1px)',
          backgroundSize: '50px 50px'
        }}></div>
      </div>

      <ResponsiveContainer className="relative z-10">
        <div className="text-center max-w-4xl mx-auto mb-20">
          <div className="inline-flex items-center px-4 py-2 rounded-full bg-orange-500/10 border border-orange-500/20 mb-6">
            <span className="text-sm font-medium text-orange-300">💡 Built for Business Owners</span>
          </div>
          
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6">
            Why businesses choose{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 to-amber-400">
              Aimeo.ai
            </span>
          </h2>
          <p className="text-xl sm:text-2xl text-slate-400 leading-relaxed">
            Stop losing revenue to platform fees. Build a presence that works for you—not against you.
          </p>
        </div>
        
        <div className="grid md:grid-cols-2 gap-6 max-w-6xl mx-auto">
          {benefits.map((benefit, index) => (
            <div 
              key={index} 
              className="bg-slate-900/50 backdrop-blur-sm border border-slate-800/50 rounded-2xl p-8 hover:border-orange-500/30 hover:shadow-lg hover:shadow-orange-500/10 transition-all duration-300 group"
            >
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-amber-500 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-lg shadow-orange-500/20">
                    <benefit.icon className="h-6 w-6 text-white" />
                  </div>
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-white mb-3">
                    {benefit.title}
                  </h3>
                  <p className="text-slate-400 leading-relaxed">
                    {benefit.description}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </ResponsiveContainer>
    </section>
  );
};
