import { ResponsiveContainer } from "@/components/responsive/ResponsiveContainer";
import { Facebook, Instagram } from "lucide-react";
import { Link } from "react-router-dom";

export const LandingFooter = () => {
  return (
    <footer className="border-t border-slate-800/50 py-8 bg-slate-950">
      <ResponsiveContainer>
        <div className="flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex flex-col md:flex-row items-center gap-2 md:gap-4">
            <p className="text-slate-500 text-sm text-center md:text-left">&copy; 2025 Aimeo.ai. All rights reserved.</p>
            <div className="flex items-center gap-2 md:gap-4 text-sm">
              <Link 
                to="/terms" 
                className="text-slate-500 hover:text-slate-300 transition-colors whitespace-nowrap"
              >
                Terms of Service
              </Link>
              <span className="text-slate-700">•</span>
              <a 
                href="mailto:privacy@aimeo.ai"
                className="text-slate-500 hover:text-slate-300 transition-colors whitespace-nowrap"
              >
                Privacy Policy
              </a>
            </div>
          </div>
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
            <a 
              href="https://www.tiktok.com/@aimeo.ai" 
              target="_blank" 
              rel="noopener noreferrer"
              className="text-slate-500 hover:text-slate-300 transition-colors"
              aria-label="Follow us on TikTok"
            >
              <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-1-.05A6.33 6.33 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1-.1z"/>
              </svg>
            </a>
          </div>
        </div>
      </ResponsiveContainer>
    </footer>
  );
};