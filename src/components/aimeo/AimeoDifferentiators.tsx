import { ResponsiveContainer } from "@/components/responsive/ResponsiveContainer";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CheckCircle } from "lucide-react";

export const AimeoDifferentiators = () => {
  const differentiators = [
    {
      title: "Structured & Future-Ready",
      description: "Your content is readable by people AND AI systems, designed for the next generation of search.",
      benefits: ["Machine-readable format", "Human-friendly design", "Built for AI discovery"]
    },
    {
      title: "Your Own Chatbot",
      description: "Not rented. Not shared. A personal AI assistant built exclusively from your verified content.",
      benefits: ["Pure source control", "Consistent messaging", "Your truth, your voice"]
    },
    {
      title: "Instant Visibility",
      description: "Appear in Aimeo search immediately. No SEO grind, no platform dependencies.",
      benefits: ["Day-one discoverability", "AI-first indexing", "Portable everywhere"]
    }
  ];

  return (
    <section className="py-20 bg-gradient-to-b from-slate-50 to-white">
      <ResponsiveContainer>
        <div className="text-center max-w-3xl mx-auto mb-16">
          <Badge variant="outline" className="mb-4 px-4 py-2 text-sm">
            What Makes Us Different
          </Badge>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 mb-6">
            Why{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">
              It's Different
            </span>
          </h2>
          <p className="text-xl text-slate-600 leading-relaxed">
            Search is changing. AI chat is rising. Aimeo gives you a durable format designed for this new world.
          </p>
        </div>
        
        <div className="space-y-8">
          {differentiators.map((diff, index) => (
            <Card key={index} className="border-slate-200 overflow-hidden">
              <CardContent className="p-8">
                <div className="flex flex-col lg:flex-row lg:items-center lg:space-x-8">
                  <div className="lg:flex-1 mb-6 lg:mb-0">
                    <h3 className="text-2xl font-semibold text-slate-900 mb-4">
                      {diff.title}
                    </h3>
                    <p className="text-lg text-slate-600 leading-relaxed">
                      {diff.description}
                    </p>
                  </div>
                  
                  <div className="lg:flex-1">
                    <div className="space-y-3">
                      {diff.benefits.map((benefit, benefitIndex) => (
                        <div key={benefitIndex} className="flex items-center space-x-3">
                          <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0" />
                          <span className="text-slate-700">{benefit}</span>
                        </div>
                      ))}
                    </div>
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