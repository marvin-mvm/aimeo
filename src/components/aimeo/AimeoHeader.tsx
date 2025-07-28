import { Button } from "@/components/ui/button";
import { ResponsiveContainer } from "@/components/responsive/ResponsiveContainer";

export const AimeoHeader = () => {
  return (
    <header className="border-b border-slate-200 bg-white/95 backdrop-blur-sm sticky top-0 z-50">
      <ResponsiveContainer>
        <div className="flex items-center justify-between py-4">
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
              <span className="text-white font-bold text-sm">A</span>
            </div>
            <span className="text-xl font-bold text-slate-900">Aimeo.ai</span>
          </div>
          
          <nav className="hidden md:flex items-center space-x-8">
            <a href="#problem" className="text-slate-600 hover:text-slate-900 transition-colors">Problem</a>
            <a href="#solution" className="text-slate-600 hover:text-slate-900 transition-colors">Solution</a>
            <a href="#how-it-works" className="text-slate-600 hover:text-slate-900 transition-colors">How it Works</a>
            <a href="#demo" className="text-slate-600 hover:text-slate-900 transition-colors">Demo</a>
          </nav>
          
          <div className="flex items-center space-x-4">
            <Button variant="ghost" className="hidden sm:flex">
              Sign In
            </Button>
            <Button className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
              Get Started
            </Button>
          </div>
        </div>
      </ResponsiveContainer>
    </header>
  );
};