import { Button } from "@/components/ui/button";
import { ResponsiveContainer } from "@/components/responsive/ResponsiveContainer";
import { ArrowRight, Play } from "lucide-react";

export const AimeoHero = () => {
  return (
    <section className="py-20 sm:py-32 bg-gradient-to-b from-white via-slate-50 to-white">
      <ResponsiveContainer>
        <div className="text-center max-w-4xl mx-auto space-y-8">
          <div className="inline-flex items-center px-4 py-2 rounded-full bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200">
            <span className="text-sm font-medium text-blue-700">🤖 Take Control of Your AI Identity</span>
          </div>
          
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-bold text-slate-900 leading-tight">
            Own Your{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">
              AI Representation
            </span>
          </h1>
          
          <p className="text-xl sm:text-2xl text-slate-600 leading-relaxed max-w-3xl mx-auto">
            A lightweight, AI-formatted database of your identity, offer, and voice — 
            wrapped in a chatbot anyone can talk to. Talk for yourself, not about yourself.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button 
              size="lg" 
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-lg px-8 py-3"
            >
              Create Your Persona
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            
            <Button 
              variant="outline" 
              size="lg" 
              className="text-lg px-8 py-3 border-slate-300 hover:border-slate-400"
            >
              <Play className="mr-2 h-5 w-5" />
              Watch Demo
            </Button>
          </div>
          
          <div className="pt-12">
            <div className="relative rounded-2xl overflow-hidden shadow-2xl bg-gradient-to-br from-slate-100 to-slate-200 p-8">
              <div className="aspect-video bg-white rounded-xl shadow-inner flex items-center justify-center">
                <div className="text-center space-y-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full mx-auto flex items-center justify-center">
                    <Play className="h-8 w-8 text-white" />
                  </div>
                  <p className="text-slate-600">Interactive Demo Coming Soon</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </ResponsiveContainer>
    </section>
  );
};