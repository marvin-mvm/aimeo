import { ResponsiveContainer } from "@/components/responsive/ResponsiveContainer";
import { Brain, MessageSquare, ShoppingCart, Bot, CheckCircle } from "lucide-react";

export const October3Features = () => {
  const features = [
    {
      icon: Brain,
      title: "AI-Optimized Profile",
      description: "Create a profile that's readable by both humans and AI. Control your narrative in the age of AI search.",
      benefits: ["One link to everything", "AI-friendly structure", "Human-friendly design"]
    },
    {
      icon: ShoppingCart,
      title: "Sell Products & Services",
      description: "List what you offer and connect directly with buyers. No middleman, no commissions—just direct sales.",
      benefits: ["Product listings", "Service offerings", "Direct transactions"]
    },
    {
      icon: MessageSquare,
      title: "Smart Offers & Asks",
      description: "Post what you're offering or what you need. AI matches you with relevant opportunities automatically.",
      benefits: ["Intelligent matching", "Two-way discovery", "Real-time alerts"]
    },
    {
      icon: Bot,
      title: "Personal AI Chatbot",
      description: "Your own chatbot trained exclusively on your content. Available 24/7 to answer questions about your business.",
      benefits: ["24/7 availability", "Your content only", "Instant responses"]
    }
  ];

  return (
    <section className="py-20 sm:py-28 bg-slate-900/50">
      <ResponsiveContainer>
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-4xl sm:text-5xl font-bold text-white mb-6">
              The AI tool that helps you{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-orange-400 via-amber-300 to-yellow-300">
                succeed
              </span>
            </h2>
            <p className="text-xl text-slate-400 leading-relaxed max-w-3xl mx-auto">
              Build trust, get discovered, and sell—all in one place
            </p>
          </div>
          
          <div className="grid lg:grid-cols-2 gap-8">
            {features.map((feature, index) => (
              <div 
                key={index} 
                className="group bg-slate-800/50 backdrop-blur-sm rounded-2xl p-8 border border-slate-700/50 hover:border-orange-500/30 hover:shadow-lg hover:shadow-orange-500/10 transition-all duration-300"
              >
                <div className="flex items-start space-x-6">
                  <div className="flex-shrink-0">
                    <div className="w-14 h-14 bg-gradient-to-br from-orange-500 via-amber-400 to-yellow-400 rounded-2xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-lg shadow-orange-500/30">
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
        </div>
      </ResponsiveContainer>
    </section>
  );
};
