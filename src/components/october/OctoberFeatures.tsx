import { ResponsiveContainer } from "@/components/responsive/ResponsiveContainer";
import { Search, ShoppingCart, MessageSquare, Brain, Shield, Zap, CheckCircle, Sparkles } from "lucide-react";

export const OctoberFeatures = () => {
  const features = [
    {
      icon: Brain,
      title: "AI-Readable Persona",
      description: "Create a verified profile that both humans and AI systems can understand. Control your narrative in the age of AI search.",
      benefits: ["Structured for LLMs", "Human-friendly design", "Full content control"]
    },
    {
      icon: Search,
      title: "Instant AI Discoverability",
      description: "Get found in Aimeo's AI marketplace from day one. No SEO required, no waiting months for search rankings.",
      benefits: ["Immediate visibility", "Smart AI matching", "Verified credibility"]
    },
    {
      icon: ShoppingCart,
      title: "0% Commission P2P Sales",
      description: "Sell products and services directly with zero platform fees. Keep 100% of what you earn while building real relationships.",
      benefits: ["No hidden fees", "Direct payments", "Full profit retention"]
    },
    {
      icon: MessageSquare,
      title: "Smart Offers & Asks System",
      description: "Post what you're offering or what you need. Our AI connects you with the right matches automatically.",
      benefits: ["Intelligent matching", "Real-time notifications", "Two-way discovery"]
    },
    {
      icon: Shield,
      title: "Personal AI Chatbot",
      description: "Your own chatbot trained exclusively on your content. Not shared, not rented—built from your truth.",
      benefits: ["24/7 availability", "Your content only", "Instant responses"]
    },
    {
      icon: Zap,
      title: "Future-Ready & Portable",
      description: "Your profile is machine-readable and platform-agnostic. Share it anywhere, link from everywhere.",
      benefits: ["Export anytime", "Platform independent", "SEO optimized"]
    }
  ];

  return (
    <section className="py-20 sm:py-28 bg-slate-900/50">
      <ResponsiveContainer>
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-20">
            <div className="inline-flex items-center px-4 py-2 rounded-full bg-gradient-to-r from-green-500/10 to-emerald-500/10 border border-green-500/20 mb-6">
              <Sparkles className="w-4 h-4 text-green-400 mr-2" />
              <span className="text-sm font-medium text-green-300">The Solution</span>
            </div>
            
            <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6">
              Take back control with{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-green-400">
                powerful features
              </span>
            </h2>
            
            <p className="text-xl sm:text-2xl text-slate-400 leading-relaxed max-w-4xl mx-auto">
              Everything you need to build trust, get discovered, and sell without middlemen
            </p>
          </div>
          
          <div className="grid lg:grid-cols-2 gap-8">
            {features.map((feature, index) => (
              <div 
                key={index} 
                className="group bg-slate-800/50 backdrop-blur-sm rounded-2xl p-8 border border-slate-700/50 hover:border-indigo-500/30 hover:shadow-lg hover:shadow-indigo-500/10 transition-all duration-300"
              >
                <div className="flex items-start space-x-6">
                  <div className="flex-shrink-0">
                    <div className="w-14 h-14 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-lg shadow-indigo-500/20">
                      <feature.icon className="w-7 h-7 text-white" />
                    </div>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-2xl font-bold text-white mb-3">{feature.title}</h3>
                    <p className="text-slate-400 leading-relaxed mb-5 text-lg">{feature.description}</p>
                    <div className="space-y-2">
                      {feature.benefits.map((benefit, benefitIndex) => (
                        <div key={benefitIndex} className="flex items-center space-x-2">
                          <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                          <span className="text-sm font-medium text-slate-300">{benefit}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Bottom CTA bar */}
          <div className="mt-16 text-center">
            <div className="inline-block bg-gradient-to-r from-indigo-500/10 to-purple-500/10 border border-indigo-500/20 rounded-2xl px-8 py-6 backdrop-blur-sm">
              <p className="text-slate-300 text-lg">
                <span className="text-white font-semibold">Everything included.</span> No hidden fees, no premium tiers for basic features.
              </p>
            </div>
          </div>
        </div>
      </ResponsiveContainer>
    </section>
  );
};
