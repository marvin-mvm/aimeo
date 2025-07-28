
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Trash2, Plus, Package, ExternalLink, Save } from "lucide-react";
import { ProfileData } from "@/types/profile";
import { Product } from "@/types/product";
import { useState, useEffect, useRef } from "react";
import { useProductsDatabase } from "@/hooks/useProductsDatabase";
import { useToast } from "@/hooks/use-toast";
import { DeleteConfirmDialog } from "./DeleteConfirmDialog";
import { useTierRestrictions } from "@/hooks/useTierRestrictions";
import { UpgradePrompt } from "@/components/ui/upgrade-prompt";

interface ProductManagementProps {
  profile: ProfileData;
  onUpdate: (updates: Partial<ProfileData>) => void;
  showOptional?: boolean;
  isProfileSaved?: boolean;
  profileId?: string;
  hideHeader?: boolean;
  onBackToList?: () => void;
  editingMode?: boolean;
  setEditingMode?: (editing: boolean) => void;
  autoAddProduct?: boolean;
  editingProductId?: string;
}

export const ProductManagement = ({ 
  profile, 
  onUpdate, 
  showOptional = false,
  isProfileSaved = false,
  profileId,
  hideHeader = false,
  onBackToList,
  editingMode = false,
  setEditingMode,
  autoAddProduct = false,
  editingProductId
}: ProductManagementProps) => {
  const products = (profile as any).products || [];
  const [hasChanges, setHasChanges] = useState(false);
  const [saving, setSaving] = useState(false);
  const [pendingProduct, setPendingProduct] = useState<Product | null>(null);
  const [productToDelete, setProductToDelete] = useState<string | null>(null);
  const originalProductsRef = useRef<any[]>([]);
  const { saveProductsToDatabase } = useProductsDatabase();
  const { toast } = useToast();
  const { getProductsRestriction } = useTierRestrictions(profile);

  // Initialize the original products reference
  useEffect(() => {
    if (isProfileSaved && originalProductsRef.current.length === 0 && products.length > 0) {
      originalProductsRef.current = JSON.parse(JSON.stringify(products));
    }
  }, [isProfileSaved, products]);

  // Auto-trigger add product when entering from "+Add Product" button
  useEffect(() => {
    if (autoAddProduct && !pendingProduct) {
      const restriction = getProductsRestriction();
      if (restriction.isAllowed) {
        console.log('Auto-triggering new product creation');
        // Create new product inline to avoid dependency issues
        const newProduct: Product = {
          id: crypto.randomUUID(),
          title: '',
          description: '',
          price: undefined,
          currency: 'USD',
          image_url: '',
          external_link: '',
          is_active: true
        };
        
        setPendingProduct(newProduct);
        setEditingMode?.(true);
      }
    }
  }, [autoAddProduct, pendingProduct, setEditingMode, getProductsRestriction]);

  // Detect changes
  useEffect(() => {
    if (!isProfileSaved) {
      setHasChanges(false);
      return;
    }

    const hasChanged = JSON.stringify(products) !== JSON.stringify(originalProductsRef.current);
    setHasChanges(hasChanged);
  }, [products, isProfileSaved]);

  const handleSave = async () => {
    if (!isProfileSaved || !profileId) {
      toast({
        title: "Please save your profile first",
        description: "You need to save your basic profile information before updating individual sections.",
        variant: "destructive"
      });
      return;
    }

    setSaving(true);
    try {
      await saveProductsToDatabase(products, profileId);
      
      // Update the reference
      originalProductsRef.current = JSON.parse(JSON.stringify(products));
      setHasChanges(false);
      
      toast({
        title: "Success!",
        description: "Products saved successfully.",
      });
    } catch (error: any) {
      console.error('Error saving products:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to save products. Please try again.",
        variant: "destructive"
      });
    } finally {
      setSaving(false);
    }
  };

  const addProduct = () => {
    const restriction = getProductsRestriction();
    if (!restriction.isAllowed) return;
    
    const newProduct: Product = {
      id: crypto.randomUUID(),
      title: '',
      description: '',
      price: undefined,
      currency: 'USD',
      image_url: '',
      external_link: '',
      is_active: true
    };
    
    setPendingProduct(newProduct);
    setEditingMode?.(true);
  };

  const savePendingProduct = async () => {
    if (!pendingProduct || !pendingProduct.title.trim()) {
      cancelPendingProduct();
      return;
    }
    
    const updatedProducts = [...products, pendingProduct];
    onUpdate({
      ...profile,
      products: updatedProducts
    } as any);
    
    // IMPORTANT: Actually save to database
    if (isProfileSaved && profileId) {
      setSaving(true);
      try {
        await saveProductsToDatabase(updatedProducts, profileId);
        toast({
          title: "Success!",
          description: "Product saved successfully.",
        });
      } catch (error: any) {
        console.error('Error saving product:', error);
        toast({
          title: "Error",
          description: error.message || "Failed to save product. Please try again.",
          variant: "destructive"
        });
      } finally {
        setSaving(false);
      }
    }
    
    setPendingProduct(null);
    setEditingMode?.(false);
    
    // Navigate back to product list after saving a new product
    onBackToList?.();
  };

  const cancelPendingProduct = () => {
    setPendingProduct(null);
    setEditingMode?.(false);
  };

  const updateProduct = (id: string, field: keyof Product, value: string | number | boolean) => {
    // Apply character limits
    if (field === 'title' && typeof value === 'string' && value.length > 80) {
      value = value.substring(0, 80);
    }
    if (field === 'description' && typeof value === 'string' && value.length > 500) {
      value = value.substring(0, 500);
    }
    
    // Check if updating pending product
    if (pendingProduct?.id === id) {
      setPendingProduct({ ...pendingProduct, [field]: value });
      return;
    }
    
    const updatedProducts = products.map((product: Product) =>
      product.id === id ? { ...product, [field]: value } : product
    );
    
    onUpdate({
      ...profile,
      products: updatedProducts
    } as any);
  };

  const removeProduct = (id: string) => {
    // Check if removing pending product
    if (pendingProduct?.id === id) {
      cancelPendingProduct();
      return;
    }
    
    const updatedProducts = products.filter((product: Product) => product.id !== id);
    onUpdate({
      ...profile,
      products: updatedProducts
    } as any);
  };

  if (hideHeader) {
    return (
      <div className="space-y-6">
        {hasChanges && isProfileSaved && (
          <div className="flex justify-end">
            <Button
              onClick={handleSave}
              disabled={saving}
              size="sm"
              className="flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              {saving ? "Saving..." : "Save"}
            </Button>
          </div>
        )}
        
        
        {/* Display products - filter based on editing mode */}
        {(() => {
          console.log('ProductManagement render debug:', {
            autoAddProduct,
            editingProductId,
            productsCount: products.length,
            pendingProduct: !!pendingProduct
          });
          
          return products.filter((p: Product) => {
            // If auto-adding a product (from "+Add Product" button), don't show any existing products
            if (autoAddProduct) {
              console.log('Filtering out product due to autoAddProduct:', p.title);
              return false;
            }
            // If editing a specific product, only show that one
            if (editingProductId) {
              return p.id === editingProductId && p.title.trim();
            }
            // Otherwise show all products with titles (this happens in non-editing display mode)
            return p.title.trim();
          });
        })().map((product: Product, index: number) => (
          <div key={product.id} className="p-4 border rounded-lg space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-medium">
                {editingProductId ? 
                  `Product ${products.findIndex(p => p.id === product.id) + 1}` : 
                  `Product ${index + 1}`
                }
              </h4>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setProductToDelete(product.id)}
                className="text-red-600 hover:text-red-700 hover:bg-red-50"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor={`product-title-${product.id}`}>Title *</Label>
                <Input
                  id={`product-title-${product.id}`}
                  value={product.title}
                  onChange={(e) => updateProduct(product.id, 'title', e.target.value)}
                  placeholder="e.g., Web Development Course"
                />
                <div className="text-sm text-muted-foreground text-right">
                  {product.title.length}/80
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor={`product-link-${product.id}`}>External Link</Label>
                <div className="relative">
                  <Input
                    id={`product-link-${product.id}`}
                    value={product.external_link || ''}
                    onChange={(e) => updateProduct(product.id, 'external_link', e.target.value)}
                    placeholder="https://example.com/product"
                    className="pr-10"
                  />
                  <ExternalLink className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor={`product-description-${product.id}`}>Description</Label>
              <Textarea
                id={`product-description-${product.id}`}
                value={product.description || ''}
                onChange={(e) => updateProduct(product.id, 'description', e.target.value)}
                placeholder="Brief description of your product or service..."
                rows={3}
              />
              <div className="text-sm text-muted-foreground text-right">
                {(product.description || '').length}/500
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor={`product-price-${product.id}`}>Price</Label>
                <Input
                  id={`product-price-${product.id}`}
                  type="number"
                  step="0.01"
                  min="0"
                  value={product.price || ''}
                  onChange={(e) => updateProduct(product.id, 'price', parseFloat(e.target.value) || undefined)}
                  placeholder="0.00"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor={`product-currency-${product.id}`}>Currency</Label>
                <Select
                  value={product.currency || 'USD'}
                  onValueChange={(value) => updateProduct(product.id, 'currency', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select currency" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="USD">USD ($)</SelectItem>
                    <SelectItem value="EUR">EUR (€)</SelectItem>
                    <SelectItem value="GBP">GBP (£)</SelectItem>
                    <SelectItem value="CAD">CAD ($)</SelectItem>
                    <SelectItem value="AUD">AUD ($)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor={`product-image-${product.id}`}>Image URL</Label>
                <Input
                  id={`product-image-${product.id}`}
                  value={product.image_url || ''}
                  onChange={(e) => updateProduct(product.id, 'image_url', e.target.value)}
                  placeholder="https://example.com/image.jpg"
                />
              </div>
            </div>
          </div>
        ))}
        
        {/* Display pending product if exists */}
        {pendingProduct && (
          <div className="p-4 border-2 border-blue-200 rounded-lg space-y-4 bg-blue-50/50">
            <div className="flex items-center justify-between">
              <h4 className="font-medium">New Product</h4>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={cancelPendingProduct}
                >
                  Cancel
                </Button>
                <Button
                  variant="default"
                  size="sm"
                  onClick={savePendingProduct}
                  disabled={!pendingProduct.title.trim()}
                >
                  Save Product
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor={`product-title-${pendingProduct.id}`}>Title *</Label>
                <Input
                  id={`product-title-${pendingProduct.id}`}
                  value={pendingProduct.title}
                  onChange={(e) => updateProduct(pendingProduct.id, 'title', e.target.value)}
                  placeholder="e.g., Web Development Course"
                />
                <div className="text-sm text-muted-foreground text-right">
                  {pendingProduct.title.length}/80
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor={`product-link-${pendingProduct.id}`}>External Link</Label>
                <div className="relative">
                  <Input
                    id={`product-link-${pendingProduct.id}`}
                    value={pendingProduct.external_link || ''}
                    onChange={(e) => updateProduct(pendingProduct.id, 'external_link', e.target.value)}
                    placeholder="https://example.com/product"
                    className="pr-10"
                  />
                  <ExternalLink className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor={`product-description-${pendingProduct.id}`}>Description</Label>
              <Textarea
                id={`product-description-${pendingProduct.id}`}
                value={pendingProduct.description || ''}
                onChange={(e) => updateProduct(pendingProduct.id, 'description', e.target.value)}
                placeholder="Brief description of your product or service..."
                rows={3}
              />
              <div className="text-sm text-muted-foreground text-right">
                {(pendingProduct.description || '').length}/500
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor={`product-price-${pendingProduct.id}`}>Price</Label>
                <Input
                  id={`product-price-${pendingProduct.id}`}
                  type="number"
                  step="0.01"
                  min="0"
                  value={pendingProduct.price || ''}
                  onChange={(e) => updateProduct(pendingProduct.id, 'price', parseFloat(e.target.value) || undefined)}
                  placeholder="0.00"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor={`product-currency-${pendingProduct.id}`}>Currency</Label>
                <Select
                  value={pendingProduct.currency || 'USD'}
                  onValueChange={(value) => updateProduct(pendingProduct.id, 'currency', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select currency" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="USD">USD ($)</SelectItem>
                    <SelectItem value="EUR">EUR (€)</SelectItem>
                    <SelectItem value="GBP">GBP (£)</SelectItem>
                    <SelectItem value="CAD">CAD ($)</SelectItem>
                    <SelectItem value="AUD">AUD ($)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor={`product-image-${pendingProduct.id}`}>Image URL</Label>
                <Input
                  id={`product-image-${pendingProduct.id}`}
                  value={pendingProduct.image_url || ''}
                  onChange={(e) => updateProduct(pendingProduct.id, 'image_url', e.target.value)}
                  placeholder="https://example.com/image.jpg"
                />
              </div>
            </div>
          </div>
        )}

        {(() => {
          const restriction = getProductsRestriction();
          if (!restriction.isAllowed && !pendingProduct) {
            return <UpgradePrompt reason={restriction.upgradeReason} />;
          }
          
          if (!pendingProduct && restriction.isAllowed) {
            return (
              <Button
                variant="outline"
                onClick={addProduct}
                className="w-full"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Product ({restriction.remainingCount} remaining)
              </Button>
            );
          }
          
          return null;
        })()}
      </div>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Package className="w-5 h-5" />
          Products
          <div className="ml-auto flex items-center gap-2">
            {onBackToList && (
              <Button
                variant="outline"
                onClick={onBackToList}
                size="sm"
              >
                Back to List
              </Button>
            )}
            {hasChanges && isProfileSaved && (
              <Button
                onClick={handleSave}
                disabled={saving}
                size="sm"
                className="flex items-center gap-2"
              >
                <Save className="w-4 h-4" />
                {saving ? "Saving..." : "Save"}
              </Button>
            )}
          </div>
        </CardTitle>
        <p className="text-sm text-muted-foreground">
          Showcase your products, services, or digital offerings with pricing and links.
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        
        {/* Tips for first product */}
        {products.length === 1 && products[0].title === '' && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
            <div className="flex items-start gap-3">
              <div className="bg-blue-100 rounded-full p-1 flex-shrink-0">
                <Package className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <h4 className="font-medium text-blue-900 mb-1">Tips for your first product</h4>
                <ul className="text-sm text-blue-800 space-y-1">
                  <li>• Use a clear, descriptive title that explains what you offer</li>
                  <li>• Include pricing to set clear expectations</li>
                  <li>• Add an external link to a portfolio, shop, or landing page</li>
                  <li>• Use high-quality images to showcase your work</li>
                </ul>
              </div>
            </div>
          </div>
        )}
        {/* Display products - filter based on editing mode */}
        {!pendingProduct && products.filter((p: Product) => {
          // If editing a specific product, only show that one
          if (editingProductId) {
            return p.id === editingProductId && p.title.trim();
          }
          // Otherwise show all products with titles (this happens in non-editing display mode)
          return p.title.trim();
        }).map((product: Product, index: number) => (
          <div key={product.id} className="p-4 border rounded-lg space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-medium">
                {editingProductId ? 
                  `Product ${products.findIndex(p => p.id === product.id) + 1}` : 
                  `Product ${index + 1}`
                }
              </h4>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setProductToDelete(product.id)}
                className="text-red-600 hover:text-red-700 hover:bg-red-50"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor={`product-title-${product.id}`}>Title *</Label>
                <Input
                  id={`product-title-${product.id}`}
                  value={product.title}
                  onChange={(e) => updateProduct(product.id, 'title', e.target.value)}
                  placeholder="e.g., Web Development Course"
                />
                <div className="text-sm text-muted-foreground text-right">
                  {product.title.length}/80
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor={`product-link-${product.id}`}>External Link</Label>
                <div className="relative">
                  <Input
                    id={`product-link-${product.id}`}
                    value={product.external_link || ''}
                    onChange={(e) => updateProduct(product.id, 'external_link', e.target.value)}
                    placeholder="https://example.com/product"
                    className="pr-10"
                  />
                  <ExternalLink className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor={`product-description-${product.id}`}>Description</Label>
              <Textarea
                id={`product-description-${product.id}`}
                value={product.description || ''}
                onChange={(e) => updateProduct(product.id, 'description', e.target.value)}
                placeholder="Brief description of your product or service..."
                rows={3}
              />
              <div className="text-sm text-muted-foreground text-right">
                {(product.description || '').length}/500
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor={`product-price-${product.id}`}>Price</Label>
                <Input
                  id={`product-price-${product.id}`}
                  type="number"
                  step="0.01"
                  min="0"
                  value={product.price || ''}
                  onChange={(e) => updateProduct(product.id, 'price', parseFloat(e.target.value) || undefined)}
                  placeholder="0.00"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor={`product-currency-${product.id}`}>Currency</Label>
                <Select
                  value={product.currency || 'USD'}
                  onValueChange={(value) => updateProduct(product.id, 'currency', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select currency" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="USD">USD ($)</SelectItem>
                    <SelectItem value="EUR">EUR (€)</SelectItem>
                    <SelectItem value="GBP">GBP (£)</SelectItem>
                    <SelectItem value="CAD">CAD ($)</SelectItem>
                    <SelectItem value="AUD">AUD ($)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor={`product-image-${product.id}`}>Image URL</Label>
                <Input
                  id={`product-image-${product.id}`}
                  value={product.image_url || ''}
                  onChange={(e) => updateProduct(product.id, 'image_url', e.target.value)}
                  placeholder="https://example.com/image.jpg"
                />
              </div>
            </div>
          </div>
        ))}
        
        {/* Display pending product if exists */}
        {pendingProduct && (
          <div className="p-4 border-2 border-blue-200 rounded-lg space-y-4 bg-blue-50/50">
            <div className="flex items-center justify-between">
              <h4 className="font-medium">New Product</h4>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={cancelPendingProduct}
                >
                  Cancel
                </Button>
                <Button
                  variant="default"
                  size="sm"
                  onClick={savePendingProduct}
                  disabled={!pendingProduct.title.trim()}
                >
                  Save Product
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor={`product-title-${pendingProduct.id}`}>Title *</Label>
                <Input
                  id={`product-title-${pendingProduct.id}`}
                  value={pendingProduct.title}
                  onChange={(e) => updateProduct(pendingProduct.id, 'title', e.target.value)}
                  placeholder="e.g., Web Development Course"
                />
                <div className="text-sm text-muted-foreground text-right">
                  {pendingProduct.title.length}/80
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor={`product-link-${pendingProduct.id}`}>External Link</Label>
                <div className="relative">
                  <Input
                    id={`product-link-${pendingProduct.id}`}
                    value={pendingProduct.external_link || ''}
                    onChange={(e) => updateProduct(pendingProduct.id, 'external_link', e.target.value)}
                    placeholder="https://example.com/product"
                    className="pr-10"
                  />
                  <ExternalLink className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor={`product-description-${pendingProduct.id}`}>Description</Label>
              <Textarea
                id={`product-description-${pendingProduct.id}`}
                value={pendingProduct.description || ''}
                onChange={(e) => updateProduct(pendingProduct.id, 'description', e.target.value)}
                placeholder="Brief description of your product or service..."
                rows={3}
              />
              <div className="text-sm text-muted-foreground text-right">
                {(pendingProduct.description || '').length}/500
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor={`product-price-${pendingProduct.id}`}>Price</Label>
                <Input
                  id={`product-price-${pendingProduct.id}`}
                  type="number"
                  step="0.01"
                  min="0"
                  value={pendingProduct.price || ''}
                  onChange={(e) => updateProduct(pendingProduct.id, 'price', parseFloat(e.target.value) || undefined)}
                  placeholder="0.00"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor={`product-currency-${pendingProduct.id}`}>Currency</Label>
                <Select
                  value={pendingProduct.currency || 'USD'}
                  onValueChange={(value) => updateProduct(pendingProduct.id, 'currency', value)}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select currency" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="USD">USD ($)</SelectItem>
                    <SelectItem value="EUR">EUR (€)</SelectItem>
                    <SelectItem value="GBP">GBP (£)</SelectItem>
                    <SelectItem value="CAD">CAD ($)</SelectItem>
                    <SelectItem value="AUD">AUD ($)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor={`product-image-${pendingProduct.id}`}>Image URL</Label>
                <Input
                  id={`product-image-${pendingProduct.id}`}
                  value={pendingProduct.image_url || ''}
                  onChange={(e) => updateProduct(pendingProduct.id, 'image_url', e.target.value)}
                  placeholder="https://example.com/image.jpg"
                />
              </div>
            </div>
          </div>
        )}

        {(() => {
          const restriction = getProductsRestriction();
          if (!restriction.isAllowed && !pendingProduct) {
            return <UpgradePrompt reason={restriction.upgradeReason} />;
          }
          
          if (!pendingProduct && restriction.isAllowed) {
            return (
              <Button
                variant="outline"
                onClick={addProduct}
                className="w-full"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Product ({restriction.remainingCount} remaining)
              </Button>
            );
          }
          
          return null;
        })()}
      </CardContent>
      
      <DeleteConfirmDialog
        open={!!productToDelete}
        onOpenChange={(open) => !open && setProductToDelete(null)}
        onConfirm={() => {
          if (productToDelete) {
            removeProduct(productToDelete);
            setProductToDelete(null);
          }
        }}
        itemType="Product"
        itemName={productToDelete ? products.find(product => product.id === productToDelete)?.title : undefined}
      />
    </Card>
  );
};
