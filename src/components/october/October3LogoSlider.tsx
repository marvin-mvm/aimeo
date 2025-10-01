import { ResponsiveContainer } from "@/components/responsive/ResponsiveContainer";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import Autoplay from "embla-carousel-autoplay";

// Import logos
import shopifyLogo from "@/assets/logos/shopify-icon.svg";
import amazonLogo from "@/assets/logos/amazon-logo.png";
import woocommerceLogo from "@/assets/logos/woocommerce-logo.svg";
import shopeeLogo from "@/assets/logos/shopee-logo.svg";
import tiktokLogo from "@/assets/logos/tiktok-icon-color.svg";
import lazadaLogo from "@/assets/logos/lazada-logo.svg";
import etsyLogo from "@/assets/logos/etsy-logo.svg";
import ebayLogo from "@/assets/logos/ebay-logo.svg";
import fiverrLogo from "@/assets/logos/fiverr-logo.svg";
import upworkLogo from "@/assets/logos/upwork-logo-white.svg";
import alibabaLogo from "@/assets/logos/alibaba-logo-color.svg";

const logos = [
  { name: "Shopify", src: shopifyLogo, alt: "Shopify logo", needsFilter: false },
  { name: "Amazon", src: amazonLogo, alt: "Amazon logo", needsFilter: true },
  { name: "WooCommerce", src: woocommerceLogo, alt: "WooCommerce logo", needsFilter: false },
  { name: "Shopee", src: shopeeLogo, alt: "Shopee logo", needsFilter: false },
  { name: "TikTok Shop", src: tiktokLogo, alt: "TikTok logo", needsFilter: false },
  { name: "Lazada", src: lazadaLogo, alt: "Lazada logo", needsFilter: false },
  { name: "Etsy", src: etsyLogo, alt: "Etsy logo", needsFilter: false },
  { name: "eBay", src: ebayLogo, alt: "eBay logo", needsFilter: false },
  { name: "Fiverr", src: fiverrLogo, alt: "Fiverr logo", needsFilter: false },
  { name: "Upwork", src: upworkLogo, alt: "Upwork logo", needsFilter: false },
  { name: "Alibaba", src: alibabaLogo, alt: "Alibaba logo", needsFilter: false },
];

export const October3LogoSlider = () => {
  return (
    <section className="py-12 bg-slate-950 relative overflow-hidden">
      {/* Wide, smooth centered orange glow background */}
      <div className="absolute inset-0">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1200px] h-[1200px] bg-gradient-to-br from-orange-600/18 to-amber-600/18 rounded-full blur-[120px]"></div>
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[1600px] h-[1600px] bg-gradient-to-br from-orange-600/10 to-amber-600/10 rounded-full blur-[150px]"></div>
      </div>
      
      <ResponsiveContainer className="relative z-10">
        <div className="text-center space-y-8">
          <p className="text-sm font-medium text-slate-400 uppercase tracking-wider">
            For sellers and freelancers across all platforms
          </p>
          
          <Carousel
            className="w-full max-w-5xl mx-auto"
            plugins={[
              Autoplay({
                delay: 2000,
                stopOnInteraction: false,
                stopOnMouseEnter: true,
              }),
            ]}
            opts={{
              align: "start",
              loop: true,
            }}
          >
            <CarouselContent className="-ml-2 md:-ml-4">
              {logos.concat(logos).map((logo, index) => (
                <CarouselItem key={`${logo.name}-${index}`} className="pl-2 md:pl-4 basis-1/3 sm:basis-1/4 md:basis-1/5 lg:basis-1/6">
                  <div className="flex items-center justify-center p-4 h-16 sm:h-20">
                    <img
                      src={logo.src}
                      alt={logo.alt}
                      className={`max-h-full max-w-full object-contain transition-all duration-300 opacity-70 hover:opacity-100 ${
                        logo.needsFilter ? 'brightness-0 invert' : ''
                      }`}
                    />
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
          </Carousel>
        </div>
      </ResponsiveContainer>
    </section>
  );
};
