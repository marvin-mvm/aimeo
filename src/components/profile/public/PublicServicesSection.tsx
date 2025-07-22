import { PublicServiceCard } from "./PublicServiceCard";
import { Settings } from "lucide-react";

interface Service {
  id: string;
  title: string;
  description?: string;
  price?: number;
  currency?: string;
  image_url?: string;
  external_link?: string;
  is_active?: boolean;
}

interface PublicServicesSectionProps {
  services: Service[];
}

export const PublicServicesSection = ({ services }: PublicServicesSectionProps) => {
  if (!services || services.length === 0) {
    return null;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-green-100 rounded-lg">
          <Settings className="w-5 h-5 text-green-600" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Services</h2>
          <p className="text-gray-600 text-sm">{services.length} service{services.length !== 1 ? 's' : ''} offered</p>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {services.map((service) => (
          <PublicServiceCard key={service.id} service={service} />
        ))}
      </div>
    </div>
  );
};