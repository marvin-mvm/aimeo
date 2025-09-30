import { ResponsiveContainer } from "@/components/responsive/ResponsiveContainer";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, Briefcase, Code, Palette, Stethoscope, Building, ShoppingCart, Truck } from "lucide-react";

export const AimeoAudience = () => {
  const audiences = [
    {
      icon: Briefcase,
      title: "Solopreneurs",
      description: "Building a public-facing brand and need clear, consistent messaging across all touchpoints.",
      tags: ["Personal Brand", "Consistency", "Growth"]
    },
    {
      icon: Code,
      title: "Freelancers & Consultants",
      description: "Independent professionals who need to establish credibility and showcase expertise to potential clients.",
      tags: ["Credibility", "Expertise", "Trust"]
    },
    {
      icon: Palette,
      title: "Small Teams & Startups",
      description: "Indie companies that need professional presence without the overhead of complex marketing systems.",
      tags: ["Efficiency", "Professional", "Scalable"]
    },
    {
      icon: Users,
      title: "Experts & Educators",
      description: "Knowledge leaders and community builders who want to share their expertise and connect with their audience.",
      tags: ["Knowledge", "Community", "Authority"]
    },
    {
      icon: ShoppingCart,
      title: "E-Commerce & Affiliates",
      description: "Store owners and affiliate marketers on Shopify, WooCommerce, Amazon, and Shopee who need to build trust and showcase their products.",
      tags: ["E-Commerce", "Sales", "Trust"]
    },
    {
      icon: Truck,
      title: "Suppliers & Contractors",
      description: "Sales professionals, suppliers, and contractors who need to establish credibility and showcase their services to potential clients.",
      tags: ["Sales", "Reliability", "Service"]
    }
  ];

  return (
    <section className="py-20 bg-white">
      <ResponsiveContainer>
        <div className="text-center max-w-3xl mx-auto mb-16">
          <Badge variant="outline" className="mb-4 px-4 py-2 text-sm">
            Who We Serve
          </Badge>
          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold text-slate-900 mb-6">
            Perfect for Every{" "}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">
              Professional
            </span>
          </h2>
          <p className="text-xl text-slate-600 leading-relaxed">
            Whether you're building your career or growing your business, Aimeo.ai adapts to your unique professional needs.
          </p>
        </div>
        
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
          {audiences.map((audience, index) => (
            <Card key={index} className="border-slate-200 hover:border-blue-300 transition-all hover:shadow-lg">
              <CardContent className="p-6 h-full flex flex-col">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center mb-4">
                  <audience.icon className="h-6 w-6 text-white" />
                </div>
                
                <h3 className="text-xl font-semibold text-slate-900 mb-3">
                  {audience.title}
                </h3>
                <p className="text-slate-600 leading-relaxed mb-4 flex-1">
                  {audience.description}
                </p>
                
                <div className="flex flex-wrap gap-2">
                  {audience.tags.map((tag, tagIndex) => (
                    <Badge key={tagIndex} variant="secondary" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </ResponsiveContainer>
    </section>
  );
};