import { Button } from "@/components/ui/button";
import { ResponsiveContainer } from "@/components/responsive/ResponsiveContainer";
import { ArrowRight } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
export const AimeoHero = () => {
  const navigate = useNavigate();
  const handleCreatePersona = async () => {
    const {
      data: {
        session
      }
    } = await supabase.auth.getSession();
    if (session) {
      navigate('/myprofile');
    } else {
      navigate('/auth');
    }
  };
  return <section className="py-20 bg-gradient-to-b from-white via-slate-50 to-white sm:py-[115px]">
      <ResponsiveContainer>
        <div className="text-center max-w-4xl mx-auto space-y-8">
          <div className="inline-flex items-center px-4 py-2 rounded-full bg-gradient-to-r from-blue-50 to-purple-50 border border-blue-200">
            <span className="text-sm font-medium text-blue-700">Take Control of Your AI Identity</span>
          </div>
          
          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-bold text-slate-900 leading-tight">
            Own Your{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">
              AI Representation
            </span>
          </h1>
          
          <p className="text-xl sm:text-2xl text-slate-600 leading-relaxed max-w-3xl mx-auto">
            Talk for yourself — with your AI-formatted database in a chatbot.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button size="lg" className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-lg px-8 py-3" onClick={handleCreatePersona}>
              Create Your Persona
              <ArrowRight className="ml-2 h-5 w-5" />
            </Button>
            
          </div>
          
        </div>
      </ResponsiveContainer>
    </section>;
};