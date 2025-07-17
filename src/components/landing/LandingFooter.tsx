import { ResponsiveContainer } from "@/components/responsive/ResponsiveContainer";
import { Facebook } from "lucide-react";

export const LandingFooter = () => {
  return (
    <footer className="border-t border-slate-200 py-8 bg-white">
      <ResponsiveContainer>
        <div className="text-center space-y-4">
          <p className="text-slate-600">&copy; 2025 Aimeo.ai. All rights reserved.</p>
        </div>
      </ResponsiveContainer>
    </footer>
  );
};