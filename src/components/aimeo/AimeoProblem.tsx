import { ResponsiveContainer } from "@/components/responsive/ResponsiveContainer";
import { Card, CardContent } from "@/components/ui/card";
import { AlertCircle, Users, Clock, Target } from "lucide-react";

export const AimeoProblem = () => {
  const problems = [
    {
      icon: AlertCircle,
      title: "Outdated Content",
      description: "LLMs like ChatGPT and Perplexity use old, incomplete information when people ask about you."
    },
    {
      icon: Users,
      title: "Incomplete Sources",
      description: "AI systems pull from random internet data you never approved or controlled."
    },
    {
      icon: Clock,
      title: "SEO Takes Too Long",
      description: "Traditional SEO is slow and Wikipedia is out of reach for most professionals."
    },
    {
      icon: Target,
      title: "AI Answers Without You",
      description: "AI is already shaping your digital identity, but you never approved the script."
    }
  ];

  return (
    <section id="problem" className="py-20 bg-slate-50">
      <ResponsiveContainer>
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 mb-6">
            AI is Shaping Your Identity{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-indigo-500">
              Without You
            </span>
          </h2>
          <p className="text-xl text-slate-600 leading-relaxed">
            LLMs answer questions about people every day using data you didn't control. That's a problem for solo creators, microbrands, and experts without mainstream reach.
          </p>
        </div>
        
        <div className="grid md:grid-cols-2 gap-8">
          {problems.map((problem, index) => (
            <Card key={index} className="border-slate-200 hover:border-slate-300 transition-colors">
              <CardContent className="p-8">
                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-indigo-500 rounded-lg flex items-center justify-center">
                      <problem.icon className="h-6 w-6 text-white" />
                    </div>
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-slate-900 mb-3">
                      {problem.title}
                    </h3>
                    <p className="text-slate-600 leading-relaxed">
                      {problem.description}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </ResponsiveContainer>
    </section>
  );
};