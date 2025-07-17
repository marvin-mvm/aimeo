import { ResponsiveContainer } from "@/components/responsive/ResponsiveContainer";
import { Search, MessageSquare, MapPin } from "lucide-react";
import { Carousel, CarouselContent, CarouselItem, CarouselApi } from "@/components/ui/carousel";
import { useEffect, useState } from "react";
import Autoplay from "embla-carousel-autoplay";

const useCases = [
  {
    icon: Search,
    title: "Smart Shopping with Verified Experts",
    query: "I want to buy a deodorant with skin-healing benefits directly from a dermatologist with 10+ years of experience.",
    problem: "On typical AI tools like ChatGPT or Gemini, this query would search the entire web, returning mixed-quality results with little credibility and no personal connection.",
    solution: "With Aimeo, the AI searches only within its trusted database — surfacing verified personas like licensed dermatologists who sell relevant products. This results in faster, more reliable, and trust-based shopping."
  },
  {
    icon: MessageSquare,
    title: "Finding the Right Service, With Context",
    query: "A videographer specializing in kids' parties who's offering a discount this month.",
    problem: "Carol is looking for specific services with promotional offers.",
    solution: "Aimeo's smart matching engine filters for both the service type and promotional offer — surfacing creators who meet Carol's specific needs. She can message them directly through their verified persona."
  },
  {
    icon: MapPin,
    title: "Discovering Local Services With Trust",
    query: "I offer tour guide services in Bali, including vehicle rental and airport pickup from August 10–15.",
    problem: "Bob posts an offer that needs visibility to the right audience.",
    solution: "A visitor can find Bob's offer in the marketplace and view his full AI persona — including professional links, social profiles, and previous projects — to verify his identity and make an informed decision."
  }
];

export const EcomHowItWorks = () => {
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    if (!api) return;

    setCurrent(api.selectedScrollSnap());

    api.on("select", () => {
      setCurrent(api.selectedScrollSnap());
    });
  }, [api]);

  const scrollTo = (index: number) => {
    api?.scrollTo(index);
  };

  return (
    <section className="py-12 sm:py-16 bg-gradient-to-br from-slate-50 to-indigo-50/20">
      <ResponsiveContainer>
        <div className="text-center max-w-4xl mx-auto space-y-8">
          <div className="space-y-4">
            <div className="inline-flex items-center px-4 py-2 rounded-full bg-gradient-to-r from-indigo-100 to-purple-50 border border-indigo-200">
              <span className="text-sm font-medium text-indigo-700">🔍 How Aimeo Works — Real Use Cases</span>
            </div>
            
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 leading-tight">
              Aimeo in{" "}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-purple-600">
                action
              </span>
            </h2>
          </div>

          <Carousel
            setApi={setApi}
            className="w-full"
            plugins={[
              Autoplay({
                delay: 5000,
                stopOnInteraction: true,
              }),
            ]}
          >
            <CarouselContent>
              {useCases.map((useCase, index) => (
                <CarouselItem key={index}>
                  <div className="bg-white rounded-xl p-4 sm:p-6 shadow-sm border border-slate-100 text-left">
                    <div className="flex items-start gap-3 mb-4">
                      <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center">
                        <useCase.icon className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <h3 className="text-lg sm:text-xl font-bold text-slate-900 mb-1">
                          {index + 1}. {useCase.title}
                        </h3>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div className="bg-slate-50 rounded-lg p-3 border-l-3 border-indigo-500">
                        <p className="text-slate-700 italic text-sm">
                          "{useCase.query}"
                        </p>
                      </div>

                      <div className="grid sm:grid-cols-2 gap-3">
                        <div className="bg-red-50 rounded-lg p-3 border border-red-100">
                          <h4 className="font-semibold text-red-800 mb-1 text-sm">❌ Without Aimeo</h4>
                          <p className="text-red-700 text-xs">{useCase.problem}</p>
                        </div>

                        <div className="bg-green-50 rounded-lg p-3 border border-green-100">
                          <h4 className="font-semibold text-green-800 mb-1 text-sm">✅ With Aimeo</h4>
                          <p className="text-green-700 text-xs">{useCase.solution}</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </CarouselItem>
              ))}
            </CarouselContent>
          </Carousel>

          {/* Dots navigation */}
          <div className="flex justify-center gap-2">
            {useCases.map((_, index) => (
              <button
                key={index}
                onClick={() => scrollTo(index)}
                className={`w-3 h-3 rounded-full transition-all ${
                  current === index
                    ? "bg-indigo-600 scale-110"
                    : "bg-slate-300 hover:bg-slate-400"
                }`}
                aria-label={`Go to slide ${index + 1}`}
              />
            ))}
          </div>

          <div className="bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl p-4 sm:p-6 text-center">
            <p className="text-base sm:text-lg text-white font-medium">
              <strong>In all cases, Aimeo acts as a trust-first, AI-powered discovery engine</strong> — making it easier to connect with real people offering real services or products.
            </p>
          </div>
        </div>
      </ResponsiveContainer>
    </section>
  );
};