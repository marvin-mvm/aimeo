
import { Facebook, Instagram, Linkedin } from "lucide-react";

// Import business platform logos (same as used in "/" page slider)
import shopifyLogo from "@/assets/logos/shopify-logo.png";
import woocommerceLogo from "@/assets/logos/woocommerce-logo.svg";
import amazonLogo from "@/assets/logos/amazon-logo.png";
import upworkLogo from "@/assets/logos/upwork-logo.svg";
import fiverrLogo from "@/assets/logos/fiverr-logo.svg";
import tiktokLogo from "@/assets/logos/tiktok-logo.svg";
import etsyLogo from "@/assets/logos/etsy-logo.svg";
import shopeeLogo from "@/assets/logos/shopee-logo.svg";

interface ProfileShowcaseStatsProps {
  mockStats: {
    totalProducts: number;
    totalOffers: number;
    totalAsks: number;
    totalProjects: number;
  };
}

export const ProfileShowcaseStats = ({ mockStats }: ProfileShowcaseStatsProps) => {
  return (
    <div className="space-y-6 py-4 border-t border-[hsl(var(--persona-border))]/30">
      {/* Socials Section */}
      <div>
        <h4 className="text-sm font-semibold text-slate-800 mb-3 text-left">Socials</h4>
        <div className="flex gap-4 items-center">
          <Facebook className="w-6 h-6 text-blue-600 hover:text-blue-700 transition-colors cursor-pointer" />
          
          {/* X (Twitter) Logo */}
          <svg className="w-5 h-5 text-slate-800 hover:text-slate-900 transition-colors cursor-pointer" viewBox="0 0 24 24" fill="currentColor">
            <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
          </svg>
          
          <Instagram className="w-6 h-6 text-pink-600 hover:text-pink-700 transition-colors cursor-pointer" />
          
          {/* TikTok Logo - Only the "t" symbol */}
          <svg className="w-5 h-5 text-slate-800 hover:text-slate-900 transition-colors cursor-pointer" viewBox="0 0 24 24" fill="currentColor">
            <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64 2.93 2.93 0 0 1 .88.13V9.4a6.84 6.84 0 0 0-.88-.05A6.33 6.33 0 0 0 5.12 20.51a6.34 6.34 0 0 0 10.86-4.43V7.83a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1.16-.26z"/>
          </svg>
          
          <Linkedin className="w-6 h-6 text-blue-600 hover:text-blue-700 transition-colors cursor-pointer" />
        </div>
      </div>

      {/* Business / Work Section */}
      <div>
        <h4 className="text-sm font-semibold text-slate-800 mb-3 text-left">Business / Work</h4>
        <div className="flex gap-4 items-center flex-wrap">
          <img src={shopifyLogo} alt="Shopify" className="h-8 object-contain hover:opacity-80 transition-opacity cursor-pointer" />
          <img src={woocommerceLogo} alt="WooCommerce" className="h-6 object-contain hover:opacity-80 transition-opacity cursor-pointer" />
          <img src={amazonLogo} alt="Amazon" className="h-6 object-contain hover:opacity-80 transition-opacity cursor-pointer" />
          <img src={upworkLogo} alt="Upwork" className="h-4 object-contain hover:opacity-80 transition-opacity cursor-pointer" />
          <img src={fiverrLogo} alt="Fiverr" className="h-6 object-contain hover:opacity-80 transition-opacity cursor-pointer" />
          <img src={etsyLogo} alt="Etsy" className="h-4 object-contain hover:opacity-80 transition-opacity cursor-pointer" />
        </div>
      </div>
    </div>
  );
};
