import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Wrench, User } from "lucide-react";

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

interface Profile {
  id: string;
  name: string;
  surname?: string;
}

interface PublicServiceCardProps {
  service: Service;
  profile?: Profile;
  onViewProfile?: (profileId: string) => void;
}

export const PublicServiceCard = ({ service, profile, onViewProfile }: PublicServiceCardProps) => {
  const formatPrice = (price?: number, currency?: string) => {
    if (!price) return null;
    const currencySymbol = currency === 'EUR' ? '€' : currency === 'GBP' ? '£' : '$';
    return `${currencySymbol}${price.toLocaleString()}`;
  };

  return (
    <Card className="group w-full bg-white shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] h-full min-h-[320px] flex flex-col">
      <CardContent className="p-4 flex flex-col h-full">
        {service.image_url && (
          <div className="aspect-video w-full bg-gray-100 rounded-md overflow-hidden mb-4 flex-shrink-0">
            <img 
              src={service.image_url} 
              alt={service.title} 
              className="w-full h-full object-cover"
              onError={(e) => {
                e.currentTarget.style.display = 'none';
              }}
            />
          </div>
        )}
        
        <div className="flex flex-col flex-1 space-y-3">
          <div className="flex items-start justify-between gap-2 flex-shrink-0">
            <div className="flex items-center gap-2">
              <Wrench className="w-4 h-4 text-purple-600" />
              <h4 className="font-semibold text-lg line-clamp-2">{service.title}</h4>
            </div>
            {service.price && (
              <Badge variant="secondary" className="bg-green-100 text-green-800 flex-shrink-0">
                {formatPrice(service.price, service.currency)}
              </Badge>
            )}
          </div>
          
          {service.description && (
            <p className="text-gray-600 text-sm flex-1 line-clamp-3">
              {service.description}
            </p>
          )}
          
          <div className="flex gap-2 pt-2 flex-shrink-0">
            {service.external_link && (
              <Button 
                variant="outline" 
                size="sm" 
                className="flex-1 group-hover:bg-purple-50 group-hover:border-purple-200 hover:text-indigo-700 transition-colors"
                onClick={(e) => {
                  e.stopPropagation();
                  window.open(service.external_link, '_blank');
                }}
              >
                View Service
              </Button>
            )}
            {profile && onViewProfile && (
              <Button 
                variant="outline" 
                size="sm" 
                className="flex-1 group-hover:bg-gray-50 group-hover:border-gray-200 hover:text-indigo-700 transition-colors"
                onClick={(e) => {
                  e.stopPropagation();
                  onViewProfile(profile.id);
                }}
              >
                <User className="w-4 h-4 mr-1" />
                Persona
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
};