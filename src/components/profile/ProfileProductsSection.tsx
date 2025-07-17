
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Package, ExternalLink } from "lucide-react";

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

interface ProfileProductsSectionProps {
  products: Product[];
  showOptional?: boolean;
}

export const ProfileProductsSection = ({ products, showOptional = false }: ProfileProductsSectionProps) => {
  const title = showOptional ? "Products & Services (optional)" : "Products & Services";
  const activeProducts = products?.filter(product => product.is_active !== false) || [];
  
  const formatPrice = (price?: number, currency?: string) => {
    if (!price) return null;
    const currencySymbol = currency === 'EUR' ? '€' : currency === 'GBP' ? '£' : '$';
    return `${currencySymbol}${price.toLocaleString()}`;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Package className="w-5 h-5" />
          {title}
        </CardTitle>
      </CardHeader>
      <CardContent>
        {activeProducts && activeProducts.length > 0 ? (
          <div className="grid gap-4 md:grid-cols-2">
            {activeProducts.map((product) => (
              <div key={product.id} className="border rounded-lg p-4 space-y-3">
                {product.image_url && (
                  <div className="aspect-video w-full bg-gray-100 rounded-md overflow-hidden">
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
                
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-semibold text-lg">{product.title}</h4>
                    {product.price && (
                      <Badge variant="secondary" className="bg-green-100 text-green-800">
                        {formatPrice(product.price, product.currency)}
                      </Badge>
                    )}
                  </div>
                  
                  {product.description && (
                    <p className="text-gray-600 text-sm">{product.description}</p>
                  )}
                  
                  {product.external_link && (
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="w-full"
                      onClick={() => window.open(product.external_link, '_blank')}
                    >
                      <ExternalLink className="w-4 h-4 mr-2" />
                      View Product
                    </Button>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-6">
            <Package className="w-12 h-12 text-gray-300 mx-auto mb-3" />
            <p className="text-gray-500 text-sm">
              No products or services available yet.
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};
