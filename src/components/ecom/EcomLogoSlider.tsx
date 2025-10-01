import { ResponsiveContainer } from "@/components/responsive/ResponsiveContainer";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
} from "@/components/ui/carousel";
import Autoplay from "embla-carousel-autoplay";

// Import logos
import shopifyLogo from "@/assets/logos/shopify-logo.png";
import amazonLogo from "@/assets/logos/amazon-logo.png";
import woocommerceLogo from "@/assets/logos/woocommerce-logo.svg";
import shopeeLogo from "@/assets/logos/shopee-logo.svg";
import tiktokLogo from "@/assets/logos/tiktok-logo.svg";
import lazadaLogo from "@/assets/logos/lazada-logo.svg";
import etsyLogo from "@/assets/logos/etsy-logo.svg";
import ebayLogo from "@/assets/logos/ebay-logo.svg";
import fiverrLogo from "@/assets/logos/fiverr-logo.svg";
import upworkLogo from "@/assets/logos/upwork-logo.svg";

const logos = [
  { name: "Shopify", src: shopifyLogo, alt: "Shopify logo" },
  { name: "Amazon", src: amazonLogo, alt: "Amazon logo" },
  { name: "WooCommerce", src: woocommerceLogo, alt: "WooCommerce logo" },
  { name: "Shopee", src: shopeeLogo, alt: "Shopee logo" },
  { name: "TikTok Shop", src: tiktokLogo, alt: "TikTok logo" },
  { name: "Lazada", src: lazadaLogo, alt: "Lazada logo" },
  { name: "Etsy", src: etsyLogo, alt: "Etsy logo" },
  { name: "eBay", src: ebayLogo, alt: "eBay logo" },
  { name: "Fiverr", src: fiverrLogo, alt: "Fiverr logo" },
  { name: "Upwork", src: upworkLogo, alt: "Upwork logo" },
];

export const EcomLogoSlider = () => {
  return (
    <section className="py-12 bg-slate-900/50">
      <ResponsiveContainer>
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
                      className="max-h-full max-w-full object-contain filter grayscale brightness-200 hover:grayscale-0 hover:brightness-100 transition-all duration-300 opacity-50 hover:opacity-100"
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