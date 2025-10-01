import { ResponsiveContainer } from "@/components/responsive/ResponsiveContainer";
import { AlertCircle, Users, Clock, Target, XCircle } from "lucide-react";

export const OctoberProblem = () => {
  const problems = [
    {
      icon: AlertCircle,
      title: "AI Defines You Without Your Input",
      description: "ChatGPT, Perplexity, and other LLMs answer questions about you using outdated or incomplete data you never approved."
    },
    {
      icon: Users,
      title: "Lost in Crowded Marketplaces",
      description: "Etsy, Fiverr, and Upwork charge 5-20% fees while you compete with millions. Your expertise gets buried."
    },
    {
      icon: Clock,
      title: "SEO Takes Forever",
      description: "Traditional search optimization is slow, expensive, and requires constant maintenance. Most professionals never get found."
    },
    {
      icon: Target,
      title: "No Control Over Your Digital Identity",
      description: "Your online presence is scattered across platforms you don't control, with content that doesn't represent your true value."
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
          <div className="inline-flex items-center px-4 py-2 rounded-full bg-red-500/10 border border-red-500/20 mb-6">
            <XCircle className="w-4 h-4 text-red-400 mr-2" />
            <span className="text-sm font-medium text-red-300">The Problem</span>
          </div>
          
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6">
            You're losing control of your{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-orange-400">
              digital identity
            </span>
          </h2>
          <p className="text-xl sm:text-2xl text-slate-400 leading-relaxed">
            AI is already shaping how people discover and perceive you—but you're not part of the conversation.
          </p>
        </div>
        
        <div className="grid md:grid-cols-2 gap-6 max-w-6xl mx-auto">
          {problems.map((problem, index) => (
            <div 
              key={index} 
              className="bg-slate-900/50 backdrop-blur-sm border border-slate-800/50 rounded-2xl p-8 hover:border-red-500/30 hover:shadow-lg hover:shadow-red-500/10 transition-all duration-300 group"
            >
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-orange-500 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-lg shadow-red-500/20">
                    <problem.icon className="h-6 w-6 text-white" />
                  </div>
                </div>
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-white mb-3">
                    {problem.title}
                  </h3>
                  <p className="text-slate-400 leading-relaxed">
                    {problem.description}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Call out stat */}
        <div className="mt-16 text-center">
          <div className="inline-block bg-gradient-to-r from-red-500/10 to-orange-500/10 border border-red-500/20 rounded-2xl px-8 py-6 backdrop-blur-sm">
            <p className="text-2xl sm:text-3xl font-bold text-white mb-2">
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-400 to-orange-400">73% of professionals</span>
            </p>
            <p className="text-slate-400 text-lg">have no control over their AI-generated online reputation</p>
          </div>
        </div>
      </ResponsiveContainer>
    </section>
  );
};
