import { ResponsiveContainer } from "@/components/responsive/ResponsiveContainer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { ArrowRight, CheckCircle } from "lucide-react";

export const AimeoSummary = () => {
  const benefits = [
    "A public, AI-readable profile",
    "A personal chatbot", 
    "Instant AI visibility",
    "A format built for the future",
    "Your voice, facts, and AI presence in your hands"
  ];

  return (
    <section className="py-20 bg-gradient-to-b from-white via-blue-50 to-purple-50">
      <ResponsiveContainer>
        <div className="max-w-4xl mx-auto">
          <Card className="border-slate-200 shadow-xl">
            <CardContent className="p-12 text-center">
              <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 mb-6">
                Your Voice. Your Facts.{" "}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">
                  Your AI Presence
                </span>
              </h2>
              
              <p className="text-xl text-slate-600 leading-relaxed mb-8 max-w-2xl mx-auto">
                Finally in your hands. Take control of how AI represents you with structured, 
                future-ready content that speaks for you, not about you.
              </p>
              
              <div className="space-y-4 mb-10 max-w-md mx-auto">
                {benefits.map((benefit, index) => (
                  <div key={index} className="flex items-center space-x-3 text-left">
                    <CheckCircle className="h-5 w-5 text-green-500 flex-shrink-0" />
                    <span className="text-slate-700">{benefit}</span>
                  </div>
                ))}
              </div>
              
              <div className="space-y-4 sm:space-y-0 sm:space-x-4 sm:flex sm:justify-center">
                <Button 
                  size="lg" 
                  className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-lg px-8 py-3 w-full sm:w-auto"
                >
                  Get Started Free
                  <ArrowRight className="ml-2 h-5 w-5" />
                </Button>
                
                <Button 
                  variant="outline" 
                  size="lg" 
                  className="text-lg px-8 py-3 border-slate-300 hover:border-slate-400 w-full sm:w-auto"
                >
                  Book a Demo
                </Button>
              </div>
              
              <p className="text-sm text-slate-500 mt-6">
                No credit card required • Free tier available • Enterprise plans starting at $29/month
              </p>
            </CardContent>
          </Card>
        </div>
      </ResponsiveContainer>
    </section>
  );
};