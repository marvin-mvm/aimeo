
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
              <span className="bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">aimeo.ai</span>
            </h1>
          </div>
          
          {/* Navigation section removed - no desktop or mobile navigation */}
        </div>
      </ResponsiveContainer>
    </header>
  );
};
