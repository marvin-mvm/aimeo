import { ResponsiveContainer } from "@/components/responsive/ResponsiveContainer";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Play, ArrowRight } from "lucide-react";

export const AimeoDemo = () => {
  return (
    <section id="demo" className="py-20 bg-gradient-to-b from-slate-50 to-white">
      <ResponsiveContainer>
        <div className="text-center max-w-3xl mx-auto mb-16">
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 mb-6">
            Try{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">
              Aimeo
            </span>{" "}
            Before You Sign Up
          </h2>
          <p className="text-xl text-slate-600 leading-relaxed">
            Browse real profiles. Ask questions. Chat with real bots. When you're ready, create your own — in minutes.
          </p>
        </div>
        
        <div className="max-w-4xl mx-auto">
          <Card className="border-slate-200 overflow-hidden">
            <CardContent className="p-0">
              <div className="relative aspect-video bg-gradient-to-br from-slate-100 to-slate-200">
                <div className="absolute inset-0 flex items-center justify-center">
                  <Button 
                    size="lg"
                    className="bg-white/90 text-slate-900 hover:bg-white border border-slate-300 shadow-lg"
                  >
                    <Play className="mr-2 h-6 w-6" />
                    Browse Real Profiles
                  </Button>
                </div>
                
                {/* Demo thumbnails/previews */}
                <div className="absolute bottom-4 left-4 right-4">
                  <div className="bg-white/90 backdrop-blur-sm rounded-lg p-4">
                    <div className="flex items-center justify-between">
                      <div className="text-sm text-slate-600">
                        🤖 Chat with real AI personas
                      </div>
                      <div className="text-sm font-medium text-slate-900">
                        Live Examples
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
          
          <div className="grid md:grid-cols-3 gap-6 mt-12">
            <Card className="border-slate-200">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-500 rounded-lg mx-auto mb-4 flex items-center justify-center">
                  <span className="text-white font-bold">1</span>
                </div>
                <h3 className="font-semibold text-slate-900 mb-2">Browse Profiles</h3>
                <p className="text-sm text-slate-600">See real examples from professionals</p>
              </CardContent>
            </Card>
            
            <Card className="border-slate-200">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg mx-auto mb-4 flex items-center justify-center">
                  <span className="text-white font-bold">2</span>
                </div>
                <h3 className="font-semibold text-slate-900 mb-2">Chat with Bots</h3>
                <p className="text-sm text-slate-600">Ask questions to real AI personas</p>
              </CardContent>
            </Card>
            
            <Card className="border-slate-200">
              <CardContent className="p-6 text-center">
                <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg mx-auto mb-4 flex items-center justify-center">
                  <span className="text-white font-bold">3</span>
                </div>
                <h3 className="font-semibold text-slate-900 mb-2">Create Your Own</h3>
                <p className="text-sm text-slate-600">Build your AI presence in minutes</p>
              </CardContent>
            </Card>
          </div>
          
          <div className="text-center mt-12">
            <Button 
              size="lg" 
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-lg px-8 py-3"
            >
              Explore Live Examples
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
          </div>
        </div>
      </ResponsiveContainer>
    </section>
  );
};