import { ResponsiveContainer } from "@/components/responsive/ResponsiveContainer";
import { Search, ShoppingCart, MessageSquare, Zap, Link, CheckCircle, LucideIcon } from "lucide-react";

interface Feature {
  icon: LucideIcon;
  title: string;
  description: string;
  benefits: string[];
}

const features: Feature[] = [
  {
    icon: Search,
    title: "AI-Searchable Persona",
    description: "Get discovered by customers through verified, intelligent profiles that showcase your expertise.",
    benefits: ["Smart discovery", "Verified credentials", "Professional visibility"]
  },
  {
    icon: ShoppingCart,
    title: "0% Commission P2P Marketplace",
    description: "Sell directly with no platform cuts — keep 100% of what you earn while building lasting relationships.",
    benefits: ["No fees", "Direct transactions", "Full profit retention"]
  },
  {
    icon: MessageSquare,
    title: "Offers & Asks System",
    description: "Promote deals, list services, or request help with intelligent matching and real-time notifications.",
    benefits: ["Post offers", "Service listings", "Make asks or requests"]
  },
  {
    icon: Zap,
    title: "Smart Listings & Matching",
    description: "AI matches your persona and listings with the right buyers or collaborators — fast and intelligently.",
    benefits: ["AI-powered matching", "Quality connections", "Automated discovery"]
  },
];

export const EcomFeatures = () => {
  return (
    <section className="py-16 sm:py-20 bg-slate-900/50">
      <ResponsiveContainer>
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <div className="inline-flex items-center px-4 py-2 rounded-full bg-green-500/10 border border-green-500/20 mb-6">
              <span className="text-sm font-medium text-green-300">✨ Key Features</span>
            </div>
            
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-white leading-tight mb-6">
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-green-400">
                Simple features
              </span>{" "}
              that are rarely available elsewhere.
            </h2>
            
            <p className="text-lg sm:text-xl text-slate-400 leading-relaxed font-medium max-w-3xl mx-auto">
              Features designed to help you connect, convert, and scale in the modern marketplace.
            </p>
          </div>
          
          <div className="grid lg:grid-cols-2 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="group">
                <div className="bg-slate-800/50 rounded-2xl p-8 border border-slate-700/50 hover:border-slate-600/50 hover:shadow-lg hover:shadow-indigo-500/10 transition-all duration-300 backdrop-blur-sm">
                  <div className="flex items-start space-x-6">
                    <div className="flex-shrink-0">
                      <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-lg shadow-indigo-500/20">
                        <feature.icon className="w-5 h-5 text-white" />
                      </div>
                    </div>
                    <div className="flex-1">
                      <h3 className="text-xl font-bold text-white mb-3">{feature.title}</h3>
                      <p className="text-slate-400 leading-relaxed mb-4">{feature.description}</p>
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
              </div>
            ))}
          </div>
        </div>
      </ResponsiveContainer>
    </section>
  );
};