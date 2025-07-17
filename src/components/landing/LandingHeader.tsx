import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ResponsiveContainer } from "@/components/responsive/ResponsiveContainer";
import { useNavigate } from "react-router-dom";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { Menu } from "lucide-react";

interface LandingHeaderProps {
  onPreviewApp: () => void;
  onJoinWaitlist: () => void;
}

export const LandingHeader = ({ onPreviewApp, onJoinWaitlist }: LandingHeaderProps) => {
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const handleMenuClick = (action: () => void) => {
    action();
    setIsMenuOpen(false);
  };

  return (
    <header className="border-b border-slate-200 bg-white/80 backdrop-blur-sm sticky top-0 z-50">
      <ResponsiveContainer className="py-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <h1 className="text-2xl font-bold">
              <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">aimeo</span>
              <span className="text-slate-600 text-sm ml-2 font-normal hidden lg:inline">ai persona marketplace</span>
            </h1>
          </div>
          
          {/* Desktop Navigation */}
          <nav className="hidden md:flex items-center space-x-8">
            <button onClick={onPreviewApp} className="text-slate-700 hover:text-blue-600 font-medium">
              Explore
            </button>
            <button onClick={() => navigate('/ai-search?tab=profiles')} className="text-slate-700 hover:text-blue-600 font-medium">
              Sample Persona
            </button>
            <button onClick={onPreviewApp} className="text-slate-700 hover:text-blue-600 font-medium">
              Offers & Asks
            </button>
          </nav>

          {/* Mobile Navigation */}
          <div className="md:hidden">
            <Sheet open={isMenuOpen} onOpenChange={setIsMenuOpen}>
              <SheetTrigger asChild>
                <Button variant="ghost" size="sm" className="p-2">
                  <Menu size={20} />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-64 p-0">
                <SheetHeader className="p-4 border-b">
                  <SheetTitle className="text-left">Menu</SheetTitle>
                </SheetHeader>
                <nav className="flex flex-col p-4 space-y-4">
                  <button 
                    onClick={() => handleMenuClick(onPreviewApp)} 
                    className="text-left text-slate-700 hover:text-blue-600 font-medium py-2"
                  >
                    Explore
                  </button>
                  <button 
                    onClick={() => handleMenuClick(() => navigate('/ai-search?tab=profiles'))} 
                    className="text-left text-slate-700 hover:text-blue-600 font-medium py-2"
                  >
                    Sample Persona
                  </button>
                  <button 
                    onClick={() => handleMenuClick(onPreviewApp)} 
                    className="text-left text-slate-700 hover:text-blue-600 font-medium py-2"
                  >
                    Offers & Asks
                  </button>
                </nav>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </ResponsiveContainer>
    </header>
  );
};