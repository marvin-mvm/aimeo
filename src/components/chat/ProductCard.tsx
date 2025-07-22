
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MapPin, Calendar, Package, ExternalLink } from "lucide-react";

interface Product {
  id: string;
  title: string;
  description?: string;
  price?: number;
  currency?: string;
  image_url?: string;
  external_link?: string;
  is_active?: boolean;
}

interface ProfileWithProducts {
  id: string;
  name: string;
  surname?: string;
  bio?: string;
  country?: string;
  age?: number;
  points: number;
  ai_summary?: string;
  created_at: string;
  project_count: number;
  social_links_count: number;
  products?: Product[];
}

interface ProductCardProps {
  profile: ProfileWithProducts;
  onViewProfile: (profileId: string) => void;
}

export const ProductCard = ({ profile, onViewProfile }: ProductCardProps) => {
  const formatPrice = (price?: number, currency?: string) => {
    if (!price) return null;
    const currencySymbol = currency === 'EUR' ? '€' : currency === 'GBP' ? '£' : '$';
    return `${currencySymbol}${price.toLocaleString()}`;
  };

  const activeProducts = profile.products?.filter(product => product.is_active !== false) || [];

  return (
    <div className="grid gap-4 md:grid-cols-1">
      {activeProducts.map((product) => (
        <Card key={product.id} className="group w-full bg-white shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] h-full flex flex-col">
          <CardContent className="p-4 flex flex-col h-full">
            {product.image_url && (
              <div className="aspect-video w-full bg-gray-100 rounded-md overflow-hidden mb-4 flex-shrink-0">
                <img 
                  src={product.image_url} 
                  alt={product.title} 
                  className="w-full h-full object-cover"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              </div>
            )}
            
            <div className="flex flex-col flex-1 space-y-3">
              <div className="flex items-start justify-between gap-2 flex-shrink-0">
                <h4 className="font-semibold text-lg line-clamp-2">{product.title}</h4>
                {product.price && (
                  <Badge variant="secondary" className="bg-green-100 text-green-800 flex-shrink-0">
                    {formatPrice(product.price, product.currency)}
                  </Badge>
                )}
              </div>
              
              {product.description && (
                <p className="text-gray-600 text-sm flex-1 line-clamp-3">
                  {product.description}
                </p>
              )}
              
              {/* Seller info */}
              <div className="flex items-center gap-2 pt-2 border-t border-gray-100 flex-shrink-0">
                <div className="text-sm text-gray-500">
                  by <span className="font-medium text-gray-700">{profile.name} {profile.surname}</span>
                  {profile.country && (
                    <span className="ml-2 flex items-center gap-1 inline-flex">
                      <MapPin className="w-3 h-3" />
                      <span>{profile.country}</span>
                    </span>
                  )}
                </div>
              </div>
              
              <div className="flex gap-2 pt-2 flex-shrink-0">
                {product.external_link && (
                 <Button 
                   variant="outline" 
                   size="sm" 
                   className="flex-1 min-w-0 group-hover:bg-blue-50 group-hover:border-blue-200 transition-colors"
                   onClick={(e) => {
                     e.stopPropagation();
                     window.open(product.external_link, '_blank');
                   }}
                 >
                   <ExternalLink className="w-3 h-3 mr-1" />
                   <span className="truncate">View Product</span>
                 </Button>
                )}
                <Button 
                  onClick={() => onViewProfile(profile.id)} 
                  variant="secondary"
                  size="sm" 
                  className="flex-1 min-w-0"
                >
                  <span className="truncate">View Profile</span>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
};
