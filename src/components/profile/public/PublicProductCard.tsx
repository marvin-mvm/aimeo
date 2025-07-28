import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Package, User } from "lucide-react";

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

interface Profile {
  id: string;
  name: string;
  surname?: string;
}

interface PublicProductCardProps {
  product: Product;
  profile?: Profile;
  onViewProfile?: (profileId: string) => void;
}

export const PublicProductCard = ({ product, profile, onViewProfile }: PublicProductCardProps) => {
  const formatPrice = (price?: number, currency?: string) => {
    if (!price) return null;
    const currencySymbol = currency === 'EUR' ? '€' : currency === 'GBP' ? '£' : '$';
    return `${currencySymbol}${price.toLocaleString()}`;
  };

  return (
    <Card className="group w-full bg-white shadow-lg hover:shadow-xl transition-all duration-300 hover:scale-[1.02] h-full min-h-[320px] flex flex-col">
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
            <div className="flex items-center gap-2">
              <Package className="w-4 h-4 text-blue-600" />
              <h4 className="font-semibold text-lg line-clamp-2">{product.title}</h4>
            </div>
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
          
          <div className="flex gap-2 pt-2 flex-shrink-0">
            {product.external_link && (
              <Button 
                variant="outline" 
                size="sm" 
                className="flex-1 group-hover:bg-blue-50 group-hover:border-blue-200 hover:text-indigo-700 transition-colors"
                onClick={(e) => {
                  e.stopPropagation();
                  window.open(product.external_link, '_blank');
                }}
              >
                View Product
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