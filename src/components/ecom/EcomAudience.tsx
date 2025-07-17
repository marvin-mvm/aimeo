import { ResponsiveContainer } from "@/components/responsive/ResponsiveContainer";
import { ResponsiveHeading } from "@/components/responsive/ResponsiveText";
import { Users, Store, Briefcase, Palette, Globe, CheckCircle } from "lucide-react";

const audiences = [
  {
    icon: Store,
    title: "Online shop owners",
    description: "Showcase your store's credibility"
  },
  {
    icon: Globe,
    title: "Multi-platform sellers",
    description: "Link your Shopify, Amazon, Shopee, or any other platform"
  },
  {
    icon: Briefcase,
    title: "Solopreneurs",
    description: "Expand your sales channels"
  },
  {
    icon: Palette,
    title: "Creators & freelancers",
    description: "Turn your portfolio and expertise into a trusted persona"
  }
];

export const EcomAudience = () => {
  return (
    <section className="py-16 sm:py-20 bg-gradient-to-br from-slate-50 to-indigo-50/30">
      <ResponsiveContainer>
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <div className="inline-flex items-center px-4 py-2 rounded-full bg-gradient-to-r from-indigo-100 to-purple-100 border border-indigo-200 mb-6">
              <span className="text-sm font-medium text-indigo-700">👥 Perfect for</span>
            </div>
            
            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 leading-tight mb-6">
              Built for modern entrepreneurs
            </h2>
            
            <p className="text-lg sm:text-xl text-slate-600 leading-relaxed font-medium max-w-3xl mx-auto">
              Whether you're selling products, offering services, or building your personal brand — 
              Aimeo helps you stand out in a crowded marketplace.
            </p>
          </div>
          
          <div className="grid sm:grid-cols-2 lg:grid-cols-2 gap-4">
            {audiences.map((audience, index) => (
              <div key={index} className="bg-white rounded-2xl p-6 shadow-sm border border-slate-100 hover:shadow-md transition-all duration-300 group">
                <div className="flex items-start space-x-4">
                  <div className="flex-shrink-0">
                    <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center group-hover:scale-110 transition-transform duration-300">
                      <audience.icon className="w-5 h-5 text-white" />
                    </div>
                  </div>
                  <div className="flex-1">
                    <h3 className="text-xl font-bold text-slate-900 mb-2">{audience.title}</h3>
                    <p className="text-slate-600 leading-relaxed">{audience.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-12 text-center">
            <div className="inline-flex items-center space-x-2 text-slate-600">
              <CheckCircle className="w-5 h-5 text-green-500" />
              <span className="font-medium">Anyone who wants to be discovered, trusted, and contacted — all in one place</span>
            </div>
          </div>
        </div>
      </ResponsiveContainer>
    </section>
  );
};