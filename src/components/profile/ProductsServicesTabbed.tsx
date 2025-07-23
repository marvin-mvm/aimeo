
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Package, Briefcase, Plus, Edit, ExternalLink } from "lucide-react";
import { ProfileData } from "@/types/profile";
import { Product } from "@/types/product";
import { Service } from "@/types/service";
import { useTierRestrictions } from "@/hooks/useTierRestrictions";
import { UpgradePrompt } from "@/components/ui/upgrade-prompt";

interface ProductsServicesTabbedProps {
  profile: ProfileData;
  onEditProducts: () => void;
  onEditServices: () => void;
  onEditProduct?: (productId: string) => void;
  onEditService?: (serviceId: string) => void;
  activeTab?: 'products' | 'services';
  onTabChange?: (tab: 'products' | 'services') => void;
}

export const ProductsServicesTabbed = ({ profile, onEditProducts, onEditServices, onEditProduct, onEditService, activeTab = 'products', onTabChange }: ProductsServicesTabbedProps) => {
  const products = (profile as any).products || [];
  const services = (profile as any).services || [];
  const activeProducts = products.filter((product: Product) => product.is_active !== false && product.title.trim());
  const activeServices = services.filter((service: Service) => service.is_active !== false && service.title.trim());
  const { getProductsRestriction, getServicesRestriction } = useTierRestrictions(profile);
  
  const formatPrice = (price?: number, currency?: string) => {
    if (!price) return null;
    const currencySymbol = currency === 'EUR' ? '€' : currency === 'GBP' ? '£' : '$';
    return `${currencySymbol}${price.toLocaleString()}`;
  };

  const renderProductsList = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="font-medium text-sm">Products ({activeProducts.length})</h4>
      </div>
      
      {activeProducts.length > 0 ? (
        <div className="space-y-3">
          {activeProducts.map((product: Product) => (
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
                  <h5 className="font-medium text-sm truncate">{product.title}</h5>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    {product.price && (
                      <Badge variant="secondary" className="text-xs">
                        {formatPrice(product.price, product.currency)}
                      </Badge>
                    )}
                    {onEditProduct && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onEditProduct(product.id)}
                        className="h-6 w-6 p-0"
                      >
                        <Edit className="w-3 h-3" />
                      </Button>
                    )}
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
        </div>
      ) : (
        <div className="text-center py-6">
          <Package className="w-8 h-8 text-gray-300 mx-auto mb-2" />
          <p className="text-gray-500 text-sm mb-3">No products yet</p>
        </div>
      )}
      
      <div className="pt-4">
        {(() => {
          const restriction = getProductsRestriction();
          if (!restriction.isAllowed) {
            return <UpgradePrompt reason={restriction.upgradeReason} compact />;
          }
          
          return (
            <Button onClick={onEditProducts} variant="outline" size="sm" className="w-full">
              <Plus className="w-4 h-4 mr-2" />
              Add Product ({restriction.remainingCount} remaining)
            </Button>
          );
        })()}
      </div>
    </div>
  );

  const renderServicesList = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="font-medium text-sm">Services ({activeServices.length})</h4>
      </div>
      
      {activeServices.length > 0 ? (
        <div className="space-y-3">
          {activeServices.map((service: Service) => (
            <div key={service.id} className="flex items-start gap-3 p-3 border rounded-lg">
              {service.image_url && (
                <div className="w-12 h-12 bg-gray-100 rounded-md overflow-hidden flex-shrink-0">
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
              
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <h5 className="font-medium text-sm truncate">{service.title}</h5>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    {service.price && (
                      <Badge variant="secondary" className="text-xs">
                        {formatPrice(service.price, service.currency)}
                      </Badge>
                    )}
                    {onEditService && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onEditService(service.id)}
                        className="h-6 w-6 p-0"
                      >
                        <Edit className="w-3 h-3" />
                      </Button>
                    )}
                  </div>
                </div>
                
                {service.description && (
                  <p className="text-xs text-gray-600 mt-1 line-clamp-2">{service.description}</p>
                )}
                
                {service.external_link && (
                  <Button 
                    variant="link" 
                    size="sm" 
                    className="h-auto p-0 text-xs mt-1"
                    onClick={() => window.open(service.external_link, '_blank')}
                  >
                    <ExternalLink className="w-3 h-3 mr-1" />
                    View Service
                  </Button>
                )}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center py-6">
          <Briefcase className="w-8 h-8 text-gray-300 mx-auto mb-2" />
          <p className="text-gray-500 text-sm mb-3">No services yet</p>
        </div>
      )}
      
      <div className="pt-4">
        {(() => {
          const restriction = getServicesRestriction();
          if (!restriction.isAllowed) {
            return <UpgradePrompt reason={restriction.upgradeReason} compact />;
          }
          
          return (
            <Button onClick={onEditServices} variant="outline" size="sm" className="w-full">
              <Plus className="w-4 h-4 mr-2" />
              Add Service ({restriction.remainingCount} remaining)
            </Button>
          );
        })()}
      </div>
    </div>
  );

  return (
    <Card>
      <CardContent className="p-6">
        <Tabs value={activeTab} onValueChange={onTabChange} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="products" className="flex items-center gap-2">
              <Package className="w-4 h-4" />
              Products
            </TabsTrigger>
            <TabsTrigger value="services" className="flex items-center gap-2">
              <Briefcase className="w-4 h-4" />
              Services
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="products" className="mt-4">
            {renderProductsList()}
          </TabsContent>
          
          <TabsContent value="services" className="mt-4">
            {renderServicesList()}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};
