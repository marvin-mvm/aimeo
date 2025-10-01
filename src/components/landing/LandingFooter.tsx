import { ResponsiveContainer } from "@/components/responsive/ResponsiveContainer";
import { Facebook, Instagram } from "lucide-react";

export const LandingFooter = () => {
  return (
    <footer className="border-t border-slate-800/50 py-8 bg-slate-950">
      <ResponsiveContainer>
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <p className="text-slate-500 text-sm">&copy; 2025 Aimeo.ai. All rights reserved.</p>
          <div className="flex items-center gap-4">
            <a 
              href="https://x.com/aimeo_ai" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-slate-500 hover:text-slate-300 transition-colors"
              aria-label="Follow us on X (Twitter)"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
              </svg>
            </a>
            <a 
              href="https://www.instagram.com/aimeo.ai" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-slate-500 hover:text-slate-300 transition-colors"
              aria-label="Follow us on Instagram"
            >
              <Instagram className="w-5 h-5" />
            </a>
            <a 
              href="https://web.facebook.com/aimeoai" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-slate-500 hover:text-slate-300 transition-colors"
              aria-label="Follow us on Facebook"
            >
              <Facebook className="w-5 h-5" />
            </a>
          </div>
        </div>
      </ResponsiveContainer>
    </footer>
  );
};