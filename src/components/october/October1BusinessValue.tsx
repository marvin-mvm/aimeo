import { ResponsiveContainer } from "@/components/responsive/ResponsiveContainer";
import { ShoppingBag, TrendingUp, Zap, Shield } from "lucide-react";

export const October1BusinessValue = () => {
  const benefits = [
    {
      icon: ShoppingBag,
      title: "Zero Commission Sales",
      description: "Unlike Etsy, Fiverr, or Upwork that charge 5-20% fees, keep 100% of what you earn. Your profit margins stay intact."
    },
    {
      icon: TrendingUp,
      title: "AI-Powered Discoverability",
      description: "Get found instantly through AI search engines like ChatGPT and Perplexity—no SEO required, no waiting months for Google rankings."
    },
    {
      icon: Zap,
      title: "Instant Credibility",
      description: "One link showcases your verified portfolio, testimonials, and expertise. Build trust immediately with potential buyers."
    },
    {
      icon: Shield,
      title: "Direct Buyer Connections",
      description: "Connect directly with qualified buyers without competing in crowded marketplaces. Your business stands out, not buried."
    }
  ];

  return (
    <section className="py-20 sm:py-28 bg-slate-950 relative overflow-hidden">
      {/* Subtle grid background */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute inset-0" style={{
          backgroundImage: 'linear-gradient(rgba(99, 102, 241, 0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(99, 102, 241, 0.1) 1px, transparent 1px)',
          backgroundSize: '50px 50px'
        }}></div>
      </div>

      <ResponsiveContainer className="relative z-10">
        <div className="text-center max-w-4xl mx-auto mb-20">
          <div className="inline-flex items-center px-4 py-2 rounded-full bg-emerald-500/10 border border-emerald-500/20 mb-6">
            <span className="text-sm font-medium text-emerald-300">💡 For E-commerce & Service Businesses</span>
          </div>
          
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6">
            Why businesses choose{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">
              Aimeo.ai
            </span>
          </h2>
          <p className="text-xl sm:text-2xl text-slate-400 leading-relaxed">
            Stop losing revenue to platform fees and algorithm changes. Build a presence that works for you—not against you.
          </p>
        </div>
        
        <div className="grid md:grid-cols-2 gap-6 max-w-6xl mx-auto">
          {benefits.map((benefit, index) => (
            <div 
              key={index} 
              className="bg-slate-900/50 backdrop-blur-sm border border-slate-800/50 rounded-2xl p-8 hover:border-indigo-500/30 hover:shadow-lg hover:shadow-indigo-500/10 transition-all duration-300 group"
            >
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-lg shadow-indigo-500/20">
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
