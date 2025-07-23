
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Package, Plus, Edit, ExternalLink } from "lucide-react";
import { Product, ProfileData } from "@/types/profile";
import { useTierRestrictions } from "@/hooks/useTierRestrictions";
import { UpgradePrompt } from "@/components/ui/upgrade-prompt";

interface ProfileProductsDisplayProps {
  products: Product[];
  onEdit: (productId: string) => void;
  onAddProduct: () => void;
  profile?: ProfileData;
}

export const ProfileProductsDisplay = ({ products, onEdit, onAddProduct, profile }: ProfileProductsDisplayProps) => {
  const activeProducts = products?.filter(product => product.is_active !== false) || [];
  const { getProductsRestriction } = useTierRestrictions(profile);
  
  const formatPrice = (price?: number, currency?: string) => {
    if (!price) return null;
    const currencySymbol = currency === 'EUR' ? '€' : currency === 'GBP' ? '£' : '$';
    return `${currencySymbol}${price.toLocaleString()}`;
  };

  return (
    <Card>
      <CardContent className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <Package className="w-5 h-5" />
          <h3 className="font-semibold">Products</h3>
        </div>

        {activeProducts.length > 0 ? (
          <div className="space-y-4">
            {activeProducts.map((product) => (
              <div key={product.id} className="flex items-start gap-3 p-3 border rounded-lg">
                {product.image_url && (
                  <div className="w-12 h-12 bg-gray-100 rounded-md overflow-hidden flex-shrink-0">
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
                
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-2">
                    <h4 className="font-medium text-sm truncate">{product.title}</h4>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      {product.price && (
                        <Badge variant="secondary" className="text-xs">
                          {formatPrice(product.price, product.currency)}
                        </Badge>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onEdit(product.id)}
                        className="h-6 w-6 p-0"
                      >
                        <Edit className="w-3 h-3" />
                      </Button>
                    </div>
                  </div>
                  
                  {product.description && (
                    <p className="text-xs text-gray-600 mt-1 line-clamp-2">{product.description}</p>
                  )}
                  
                  {product.external_link && (
                    <Button 
                      variant="link" 
                      size="sm" 
                      className="h-auto p-0 text-xs mt-1"
                      onClick={() => window.open(product.external_link, '_blank')}
                    >
                      <ExternalLink className="w-3 h-3 mr-1" />
                      View Product
                    </Button>
                  )}
                </div>
              </div>
            ))}
            
            {/* Add Product button below products */}
            {(() => {
              const restriction = getProductsRestriction();
              if (!restriction.isAllowed) {
                return <UpgradePrompt reason={restriction.upgradeReason} compact />;
              }
              
              return (
                <Button 
                  onClick={onAddProduct} 
                  variant="outline" 
                  size="sm"
                  className="w-full mt-4"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Product ({restriction.remainingCount} remaining)
                </Button>
              );
            })()}
          </div>
        ) : (
          <div className="text-center py-6">
            <Package className="w-8 h-8 text-gray-300 mx-auto mb-2" />
            <p className="text-gray-500 text-sm mb-3">
              No products or services yet
            </p>
            {(() => {
              const restriction = getProductsRestriction();
              if (!restriction.isAllowed) {
                return <UpgradePrompt reason={restriction.upgradeReason} compact />;
              }
              
              return (
                <Button onClick={onAddProduct} variant="outline" size="sm">
                  <Plus className="w-4 h-4 mr-2" />
                  Add Your First Product
                </Button>
              );
            })()}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
