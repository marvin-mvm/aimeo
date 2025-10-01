import { ResponsiveContainer } from "@/components/responsive/ResponsiveContainer";
import { AlertCircle, Users, Clock, Target, Sparkles } from "lucide-react";

export const October1AIIdentity = () => {
  const problems = [
    {
      icon: AlertCircle,
      title: "Outdated Information",
      description: "LLMs like ChatGPT and Perplexity use old, incomplete data when answering questions about your business."
    },
    {
      icon: Users,
      title: "Unapproved Sources",
      description: "AI systems pull from random internet data you never verified or controlled—potentially damaging your reputation."
    },
    {
      icon: Clock,
      title: "SEO Fatigue",
      description: "Traditional SEO takes months and Wikipedia is out of reach. AI discovery happens instantly."
    },
    {
      icon: Target,
      title: "No Control Over AI Narrative",
      description: "AI is already defining your brand identity to potential customers, but you're not part of the conversation."
    }
  ];

  return (
    <section className="py-20 sm:py-28 bg-slate-900 relative overflow-hidden">
      {/* Dramatic gradient orbs */}
      <div className="absolute inset-0">
        <div className="absolute top-1/2 left-1/4 w-[600px] h-[600px] bg-gradient-to-br from-purple-500/10 to-pink-500/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-gradient-to-br from-indigo-500/10 to-blue-500/10 rounded-full blur-3xl"></div>
      </div>

      <ResponsiveContainer className="relative z-10">
        <div className="text-center max-w-4xl mx-auto mb-20">
          <div className="inline-flex items-center px-4 py-2 rounded-full bg-purple-500/10 border border-purple-500/20 mb-6">
            <Sparkles className="w-4 h-4 text-purple-400 mr-2" />
            <span className="text-sm font-medium text-purple-300">Take Control of Your AI Identity</span>
          </div>
          
          <h2 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-6">
            AI is shaping your brand{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400">
              without your permission
            </span>
          </h2>
          <p className="text-xl sm:text-2xl text-slate-400 leading-relaxed">
            Every day, AI answers questions about your business using data you didn't approve. It's time to take control.
          </p>
        </div>
        
        <div className="grid md:grid-cols-2 gap-6 max-w-6xl mx-auto">
          {problems.map((problem, index) => (
            <div 
              key={index} 
              className="bg-slate-950/50 backdrop-blur-sm border border-slate-800/50 rounded-2xl p-8 hover:border-purple-500/30 hover:shadow-lg hover:shadow-purple-500/10 transition-all duration-300 group"
            >
              <div className="flex items-start space-x-4">
                <div className="flex-shrink-0">
                  <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-lg shadow-purple-500/20">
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

        {/* Solution statement */}
        <div className="mt-16 text-center max-w-3xl mx-auto">
          <div className="bg-gradient-to-r from-purple-500/10 to-pink-500/10 border border-purple-500/20 rounded-2xl px-8 py-8 backdrop-blur-sm">
            <h3 className="text-2xl sm:text-3xl font-bold text-white mb-4">
              With Aimeo, you dictate your AI identity
            </h3>
            <p className="text-lg text-slate-400">
              Create a verified, AI-searchable persona that accurately represents your business, expertise, and value—ensuring AI systems share the right story about you.
            </p>
          </div>
        </div>
      </ResponsiveContainer>
    </section>
  );
};
