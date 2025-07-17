import { useState } from "react";
import { ProfileData } from "@/types/profile";
import { ProductsServicesTabbed } from "./ProductsServicesTabbed";
import { ProductManagement } from "./ProductManagement";
import { ServiceManagement } from "./ServiceManagement";

interface ProfileProductsServicesDisplayProps {
  profile: ProfileData;
  onUpdate?: (updates: Partial<ProfileData>) => void;
  isProfileSaved?: boolean;
  profileId?: string;
}

export const ProfileProductsServicesDisplay = ({ 
  profile, 
  onUpdate, 
  isProfileSaved = false, 
  profileId 
}: ProfileProductsServicesDisplayProps) => {
  const [managingProducts, setManagingProducts] = useState(false);
  const [managingServices, setManagingServices] = useState(false);
  const [activeTab, setActiveTab] = useState<'products' | 'services'>('products');
  const [editingProductId, setEditingProductId] = useState<string | null>(null);
  const [editingServiceId, setEditingServiceId] = useState<string | null>(null);
  const [editingModeProducts, setEditingModeProducts] = useState(false);
  const [editingModeServices, setEditingModeServices] = useState(false);

  const handleProfileUpdate = (updates: Partial<ProfileData>) => {
    if (onUpdate) {
      onUpdate(updates);
    }
  };

  const handleEditProducts = () => {
    setManagingProducts(true);
    setEditingProductId(null);
    setEditingModeProducts(true);
  };

  const handleEditServices = () => {
    setManagingServices(true);
    setEditingServiceId(null);
    setEditingModeServices(true);
  };

  const handleEditProduct = (productId: string) => {
    setEditingProductId(productId);
    setManagingProducts(true);
    setEditingModeProducts(false);
  };

  const handleEditService = (serviceId: string) => {
    setEditingServiceId(serviceId);
    setManagingServices(true);
    setEditingModeServices(false);
  };

  const handleBackToList = () => {
    setManagingProducts(false);
    setManagingServices(false);
    setEditingProductId(null);
    setEditingServiceId(null);
    setEditingModeProducts(false);
    setEditingModeServices(false);
  };

  const handleTabChange = (tab: 'products' | 'services') => {
    setActiveTab(tab);
    // Don't reset management states when switching tabs
  };

  // Show management interface for products
  if (managingProducts) {
    return (
      <ProductManagement 
        profile={profile}
        onUpdate={handleProfileUpdate}
        showOptional={true}
        isProfileSaved={isProfileSaved}
        profileId={profileId}
        hideHeader={false}
        onBackToList={handleBackToList}
        editingMode={editingModeProducts}
        setEditingMode={setEditingModeProducts}
        autoAddProduct={editingModeProducts && !editingProductId}
        editingProductId={editingProductId || undefined}
      />
    );
  }

  // Show management interface for services
  if (managingServices) {
    return (
      <ServiceManagement 
        profile={profile}
        onUpdate={handleProfileUpdate}
        showOptional={true}
        isProfileSaved={isProfileSaved}
        profileId={profileId}
        hideHeader={false}
        onBackToList={handleBackToList}
        editingMode={editingModeServices}
        setEditingMode={setEditingModeServices}
        autoAddService={editingModeServices && !editingServiceId}
        editingServiceId={editingServiceId || undefined}
      />
    );
  }

  // Show integrated tabbed display
  return (
    <ProductsServicesTabbed
      profile={profile}
      onEditProducts={handleEditProducts}
      onEditServices={handleEditServices}
      onEditProduct={handleEditProduct}
      onEditService={handleEditService}
      activeTab={activeTab}
      onTabChange={handleTabChange}
    />
  );
};