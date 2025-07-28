import { ResponsiveContainer } from "@/components/responsive/ResponsiveContainer";
import { Card, CardContent } from "@/components/ui/card";
import { Upload, Brain, Sparkles, Share } from "lucide-react";

export const AimeoDiscovery = () => {
  const steps = [
    {
      icon: Upload,
      step: "01",
      title: "Public",
      description: "Your profile is openly accessible and discoverable, not hidden behind platform walls or paywalls."
    },
    {
      icon: Brain,
      step: "02", 
      title: "Structured",
      description: "Content is organized in machine-readable formats that AI systems can easily understand and process."
    },
    {
      icon: Sparkles,
      step: "03",
      title: "Machine-Readable",
      description: "Built with Schema markup and structured data that search engines and AI systems can interpret correctly."
    },
    {
      icon: Share,
      step: "04",
      title: "Human-Friendly",
      description: "Despite being optimized for machines, your profile remains engaging and accessible to human readers."
    }
  ];

  return (
    <section id="how-it-works" className="py-20 bg-slate-50">
      <ResponsiveContainer>
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 mb-6">
            Built for{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">
              AI-First Discovery
            </span>
          </h2>
          <p className="text-xl text-slate-600 leading-relaxed">
            Whether LLMs crawl you or users chat with your bot — you're now findable and consistent.
          </p>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
          {steps.map((step, index) => (
            <div key={index} className="relative">
              <Card className="border-slate-200 hover:border-blue-300 transition-all hover:shadow-lg h-full">
                <CardContent className="p-6 text-center h-full flex flex-col">
                  <div className="relative mb-6">
                    <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full mx-auto flex items-center justify-center">
                      <step.icon className="h-8 w-8 text-white" />
                    </div>
                    <div className="absolute -top-2 -right-2 w-8 h-8 bg-slate-900 text-white rounded-full flex items-center justify-center text-sm font-bold">
                      {step.step}
                    </div>
                  </div>
                  
                  <h3 className="text-xl font-semibold text-slate-900 mb-4">
                    {step.title}
                  </h3>
                  <p className="text-slate-600 leading-relaxed flex-1">
                    {step.description}
                  </p>
                </CardContent>
              </Card>
              
              {index < steps.length - 1 && (
                <div className="hidden lg:block absolute top-8 -right-4 w-8 h-0.5 bg-gradient-to-r from-blue-600 to-purple-600 z-10"></div>
              )}
            </div>
          ))}
        </div>
      </ResponsiveContainer>
    </section>
  );
};