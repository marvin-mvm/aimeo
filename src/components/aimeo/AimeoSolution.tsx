import { ResponsiveContainer } from "@/components/responsive/ResponsiveContainer";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Sparkles, Brain, Shield, Zap } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { User } from "@supabase/supabase-js";

interface AimeoSolutionProps {
  user?: User | null;
}

export const AimeoSolution = ({ user }: AimeoSolutionProps) => {
  const navigate = useNavigate();
  const features = [
    {
      icon: Brain,
      title: "AI-Readable Profile",
      description: "A public profile in Markdown + Schema format that's structured for both people and AI systems."
    },
    {
      icon: Sparkles,
      title: "Personal Chatbot", 
      description: "Your own chatbot that replies only using your content — not rented, not shared, built from your truth."
    },
    {
      icon: Shield,
      title: "Instant Discoverability",
      description: "Appear in Aimeo's AI search on day one. No SEO required, no platform lock-in."
    },
    {
      icon: Zap,
      title: "Portable & Linkable",
      description: "Share your AI presence anywhere. Your content is future-ready and machine-readable."
    }
  ];

  const handleGetStarted = () => {
    if (user) {
      navigate('/myprofile');
    } else {
      navigate('/auth?mode=signup');
    }
  };

  return (
    <section id="solution" className="py-20 bg-white">
      <ResponsiveContainer>
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 mb-6">
            Take Control.{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">
              Become Your Own
            </span>{" "}
            Verified Source
          </h2>
          <p className="text-xl text-slate-600 leading-relaxed">
            Every Aimeo profile gives you the tools to control your AI representation with structured, future-ready content.
          </p>
        </div>
        
        <div className="grid md:grid-cols-2 gap-8 mb-12">
          {features.map((feature, index) => (
            <Card key={index} className="border-slate-200 hover:border-blue-300 transition-all hover:shadow-lg">
              <CardContent className="p-8">
                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0">
                    <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                      <feature.icon className="h-6 w-6 text-white" />
                    </div>
                  </div>
                  <div>
                    <h3 className="text-xl font-semibold text-slate-900 mb-3">
                      {feature.title}
                    </h3>
                    <p className="text-slate-600 leading-relaxed">
                      {feature.description}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        
        <div className="text-center">
          <Button 
            size="lg" 
            className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-lg px-8 py-3"
            onClick={handleGetStarted}
          >
            Start Building Your Persona
          </Button>
        </div>
      </ResponsiveContainer>
    </section>
  );
};