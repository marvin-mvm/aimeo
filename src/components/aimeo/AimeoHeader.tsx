import { Button } from "@/components/ui/button";
import { ResponsiveContainer } from "@/components/responsive/ResponsiveContainer";
import { useNavigate } from "react-router-dom";
import { User } from "@supabase/supabase-js";

interface AimeoHeaderProps {
  user?: User | null;
}

export const AimeoHeader = ({ user }: AimeoHeaderProps) => {
  const navigate = useNavigate();

  const handleSignIn = () => {
    navigate('/auth');
  };

  const handleDashboard = () => {
    navigate('/myprofile');
  };

  return (
    <header className="border-b border-slate-200 bg-white/95 backdrop-blur-sm sticky top-0 z-50">
      <ResponsiveContainer>
        <div className="flex items-center justify-between py-4 relative">
          <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            aimeo
          </h1>
          
          <nav className="hidden md:flex items-center justify-center space-x-8 absolute left-1/2 transform -translate-x-1/2">
            <a href="#problem" className="text-slate-600 hover:text-slate-900 transition-colors">Problem</a>
            <a href="#solution" className="text-slate-600 hover:text-slate-900 transition-colors">Solution</a>
            <a href="#how-it-works" className="text-slate-600 hover:text-slate-900 transition-colors">How it Works</a>
            <a href="#try-it" className="text-slate-600 hover:text-slate-900 transition-colors">Try it</a>
          </nav>
          
          <div className="flex items-center">
            {user ? (
              <Button variant="ghost" className="hidden sm:flex" onClick={handleDashboard}>
                Dashboard
              </Button>
            ) : (
              <Button variant="ghost" className="hidden sm:flex" onClick={handleSignIn}>
                Sign In
              </Button>
            )}
          </div>
        </div>
      </ResponsiveContainer>
    </header>
  );
};