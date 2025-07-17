import { ResponsiveContainer } from "@/components/responsive/ResponsiveContainer";
import { FileText, Search, MessageSquare, ShoppingCart, LucideIcon } from "lucide-react";

interface Feature {
  icon: LucideIcon;
  title: string;
  description: string;
}

const features: Feature[] = [
  {
    icon: FileText,
    title: "Build Trust with Verified Personas",
    description: "Create profiles that showcase your expertise and verify your credentials through your professional links and history."
  },
  {
    icon: Search,
    title: "Get Discovered through AI Search",
    description: "Whether you're hiring talent, looking for a job, hunting for projects, or finding your first customers, Aimeo's AI connects the right people to your persona and listings — faster and smarter."
  },
  {
    icon: MessageSquare,
    title: "Smart Listings & AI Matching",
    description: "List your services, products, offers, or asks — and let others connect with you directly. Aimeo's AI seamlessly matches your profile and listings to the right people and opportunities."
  },
  {
    icon: ShoppingCart,
    title: "0% Commission P2P Marketplace",
    description: "Aimeo lets peers connect and transact directly with zero commission fees — empowering small sellers, freelancers, and creators to earn more without platform cuts."
  }
];

export const LandingFeatures = () => {
  return (
    <section className="py-12 bg-white">
      <ResponsiveContainer>
        <div className="grid sm:grid-cols-2 lg:grid-cols-4 gap-12 lg:gap-16">
          {features.map((feature, index) => (
            <div key={index} className="text-center space-y-6">
              <div className="mx-auto">
                <feature.icon className="w-8 h-8 text-purple-600 stroke-[1.5] mx-auto" />
              </div>
              <div className="space-y-3">
                <h3 className="text-xl font-bold text-slate-900 leading-tight">{feature.title}</h3>
                <p className="text-slate-600 leading-relaxed text-sm">{feature.description}</p>
              </div>
            </div>
          ))}
        </div>
      </ResponsiveContainer>
    </section>
  );
};