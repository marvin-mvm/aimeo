import { ResponsiveContainer } from "@/components/responsive/ResponsiveContainer";
import { UserPlus, Sparkles, Search, Handshake } from "lucide-react";

export const OctoberHowItWorks = () => {
  const steps = [
    {
      icon: UserPlus,
      number: "01",
      title: "Build Your AI Persona",
      description: "Create your verified profile with links, projects, services, and expertise. Our AI generates a machine-readable version automatically.",
      features: ["Add professional links", "Showcase your work", "Define your offers"]
    },
    {
      icon: Sparkles,
      number: "02",
      title: "Get AI-Indexed Instantly",
      description: "Your persona becomes searchable in Aimeo's AI marketplace immediately. No SEO wait, no algorithm gaming.",
      features: ["Instant discoverability", "Smart categorization", "Verified credibility"]
    },
    {
      icon: Search,
      number: "03",
      title: "Match With Perfect Buyers",
      description: "Our AI connects your offers with people actively searching for what you provide. Both sides benefit from intelligent matching.",
      features: ["Relevant connections", "Quality over quantity", "Mutual value exchange"]
    },
    {
      icon: Handshake,
      number: "04",
      title: "Connect & Transact Directly",
      description: "Engage through our platform, then transact however you prefer. We facilitate the connection without taking a cut.",
      features: ["Zero commission fees", "Direct communication", "Build lasting relationships"]
    }
  ];

  return (
    <section className="py-20 sm:py-28 bg-slate-950 relative overflow-hidden">
      {/* Decorative elements */}
      <div className="absolute top-20 left-1/4 w-64 h-64 bg-indigo-500/5 rounded-full blur-3xl"></div>
      <div className="absolute bottom-20 right-1/4 w-64 h-64 bg-purple-500/5 rounded-full blur-3xl"></div>

      <ResponsiveContainer className="relative z-10">
        <div className="text-center max-w-4xl mx-auto mb-20">
          <div className="inline-flex items-center px-4 py-2 rounded-full bg-indigo-500/10 border border-indigo-500/20 mb-6">
            <span className="text-sm font-medium text-indigo-300">⚡ How It Works</span>
          </div>
          
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6">
            From invisible to{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-purple-400">
              unforgettable
            </span>{" "}
            in 4 steps
          </h2>
          <p className="text-xl sm:text-2xl text-slate-400 leading-relaxed">
            Start building your AI presence today and get discovered by the right people tomorrow
          </p>
        </div>

        <div className="max-w-5xl mx-auto space-y-6">
          {steps.map((step, index) => (
            <div 
              key={index}
              className="relative bg-slate-900/50 backdrop-blur-sm border border-slate-800/50 rounded-2xl p-8 hover:border-indigo-500/30 transition-all duration-300 group"
            >
              {/* Connection line */}
              {index < steps.length - 1 && (
                <div className="hidden md:block absolute left-[52px] top-full w-0.5 h-6 bg-gradient-to-b from-indigo-500/50 to-transparent"></div>
              )}

              <div className="flex items-start space-x-6">
                {/* Step number and icon */}
                <div className="flex-shrink-0 relative">
                  <div className="w-24 h-24 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex flex-col items-center justify-center group-hover:scale-105 transition-transform duration-300 shadow-lg shadow-indigo-500/20">
                    <step.icon className="w-8 h-8 text-white mb-1" />
                    <span className="text-xs font-bold text-white/80">{step.number}</span>
                  </div>
                </div>

                {/* Content */}
                <div className="flex-1">
                  <h3 className="text-2xl font-bold text-white mb-3">{step.title}</h3>
                  <p className="text-lg text-slate-400 leading-relaxed mb-4">{step.description}</p>
                  
                  {/* Features list */}
                  <div className="flex flex-wrap gap-2">
                    {step.features.map((feature, featureIndex) => (
                      <div 
                        key={featureIndex}
                        className="inline-flex items-center px-3 py-1.5 bg-slate-800/50 border border-slate-700/50 rounded-lg text-sm text-slate-300"
                      >
                        <div className="w-1.5 h-1.5 bg-indigo-400 rounded-full mr-2"></div>
                        {feature}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Timeline summary */}
        <div className="mt-16 text-center">
          <div className="inline-block bg-gradient-to-r from-green-500/10 to-emerald-500/10 border border-green-500/20 rounded-2xl px-8 py-6 backdrop-blur-sm">
            <p className="text-2xl font-bold text-white mb-2">
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-emerald-400">5 minutes to set up.</span>
            </p>
            <p className="text-slate-400 text-lg">Lifetime of discoverability and direct connections.</p>
          </div>
        </div>
      </ResponsiveContainer>
    </section>
  );
};
