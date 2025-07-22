import { PublicProductCard } from "./PublicProductCard";
import { Package } from "lucide-react";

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

interface PublicProductsSectionProps {
  products: Product[];
}

export const PublicProductsSection = ({ products }: PublicProductsSectionProps) => {
  if (!products || products.length === 0) {
    return null;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-blue-100 rounded-lg">
          <Package className="w-5 h-5 text-blue-600" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Products</h2>
          <p className="text-gray-600 text-sm">{products.length} product{products.length !== 1 ? 's' : ''} available</p>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {products.map((product) => (
          <PublicProductCard key={product.id} product={product} />
        ))}
      </div>
    </div>
  );
};