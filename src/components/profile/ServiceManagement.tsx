import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Trash2, Plus, Briefcase, ExternalLink, Save } from "lucide-react";
import { ProfileData } from "@/types/profile";
import { Service } from "@/types/service";
import { useState, useEffect, useRef } from "react";
import { useServicesDatabase } from "@/hooks/useServicesDatabase";
import { useToast } from "@/hooks/use-toast";
import { DeleteConfirmDialog } from "./DeleteConfirmDialog";
import { useTierRestrictions } from "@/hooks/useTierRestrictions";
import { UpgradePrompt } from "@/components/ui/upgrade-prompt";

interface ServiceManagementProps {
  profile: ProfileData;
  onUpdate: (updates: Partial<ProfileData>) => void;
  showOptional?: boolean;
  isProfileSaved?: boolean;
  profileId?: string;
  hideHeader?: boolean;
  onBackToList?: () => void;
  editingMode?: boolean;
  setEditingMode?: (editing: boolean) => void;
  autoAddService?: boolean;
  editingServiceId?: string;
}

export const ServiceManagement = ({ 
  profile, 
  onUpdate, 
  showOptional = false,
  isProfileSaved = false,
  profileId,
  hideHeader = false,
  onBackToList,
  editingMode = false,
  setEditingMode,
  autoAddService = false,
  editingServiceId
}: ServiceManagementProps) => {
  const services = (profile as any).services || [];
  const [hasChanges, setHasChanges] = useState(false);
  const [saving, setSaving] = useState(false);
  const [pendingService, setPendingService] = useState<Service | null>(null);
  const [serviceToDelete, setServiceToDelete] = useState<string | null>(null);
  const originalServicesRef = useRef<any[]>([]);
  const { saveServicesToDatabase } = useServicesDatabase();
  const { toast } = useToast();
  const { getServicesRestriction } = useTierRestrictions(profile);

  // Initialize the original services reference
  useEffect(() => {
    if (isProfileSaved && originalServicesRef.current.length === 0 && services.length > 0) {
      originalServicesRef.current = JSON.parse(JSON.stringify(services));
    }
  }, [isProfileSaved, services]);

  // Auto-trigger add service when entering from "+Add Service" button
  useEffect(() => {
    if (autoAddService && !pendingService) {
      const restriction = getServicesRestriction();
      if (restriction.isAllowed) {
        console.log('Auto-triggering new service creation');
        // Create new service inline to avoid dependency issues
        const newService: Service = {
          id: crypto.randomUUID(),
          title: '',
          description: '',
          price: undefined,
          currency: 'USD',
          image_url: '',
          external_link: '',
          is_active: true
        };
        
        setPendingService(newService);
        setEditingMode?.(true);
      }
    }
  }, [autoAddService, pendingService, setEditingMode, getServicesRestriction]);

  // Detect changes
  useEffect(() => {
    if (!isProfileSaved) {
      setHasChanges(false);
      return;
    }

    const hasChanged = JSON.stringify(services) !== JSON.stringify(originalServicesRef.current);
    setHasChanges(hasChanged);
  }, [services, isProfileSaved]);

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
      await saveServicesToDatabase(services, profileId);
      
      // Update the reference
      originalServicesRef.current = JSON.parse(JSON.stringify(services));
      setHasChanges(false);
      
      toast({
        title: "Success!",
        description: "Services saved successfully.",
      });
    } catch (error: any) {
      console.error('Error saving services:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to save services. Please try again.",
        variant: "destructive"
      });
    } finally {
      setSaving(false);
    }
  };

  const addService = () => {
    const restriction = getServicesRestriction();
    if (!restriction.isAllowed) return;
    
    const newService: Service = {
      id: crypto.randomUUID(),
      title: '',
      description: '',
      price: undefined,
      currency: 'USD',
      image_url: '',
      external_link: '',
      is_active: true
    };
    
    setPendingService(newService);
    setEditingMode?.(true);
  };

  const savePendingService = async () => {
    if (!pendingService || !pendingService.title.trim()) {
      cancelPendingService();
      return;
    }
    
    const updatedServices = [...services, pendingService];
    onUpdate({
      ...profile,
      services: updatedServices
    } as any);
    
    // IMPORTANT: Actually save to database
    if (isProfileSaved && profileId) {
      setSaving(true);
      try {
        await saveServicesToDatabase(updatedServices, profileId);
        toast({
          title: "Success!",
          description: "Service saved successfully.",
        });
      } catch (error: any) {
        console.error('Error saving service:', error);
        toast({
          title: "Error",
          description: error.message || "Failed to save service. Please try again.",
          variant: "destructive"
        });
      } finally {
        setSaving(false);
      }
    }
    
    setPendingService(null);
    setEditingMode?.(false);
    
    // Navigate back to service list after saving a new service
    onBackToList?.();
  };

  const cancelPendingService = () => {
    setPendingService(null);
    setEditingMode?.(false);
  };

  const updateService = (id: string, field: keyof Service, value: string | number | boolean) => {
    // Apply character limits
    if (field === 'title' && typeof value === 'string' && value.length > 80) {
      value = value.substring(0, 80);
    }
    if (field === 'description' && typeof value === 'string' && value.length > 500) {
      value = value.substring(0, 500);
    }
    
    // Check if updating pending service
    if (pendingService?.id === id) {
      setPendingService({ ...pendingService, [field]: value });
      return;
    }
    
    const updatedServices = services.map((service: Service) =>
      service.id === id ? { ...service, [field]: value } : service
    );
    
    onUpdate({
      ...profile,
      services: updatedServices
    } as any);
  };

  const removeService = (id: string) => {
    // Check if removing pending service
    if (pendingService?.id === id) {
      cancelPendingService();
      return;
    }
    
    const updatedServices = services.filter((service: Service) => service.id !== id);
    onUpdate({
      ...profile,
      services: updatedServices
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
        
        
        {/* Display services - filter based on editing mode */}
        {(() => {
          console.log('ServiceManagement render debug:', {
            autoAddService,
            editingServiceId,
            servicesCount: services.length,
            pendingService: !!pendingService
          });
          
          return services.filter((s: Service) => {
            // If auto-adding a service (from "+Add Service" button), don't show any existing services
            if (autoAddService) {
              console.log('Filtering out service due to autoAddService:', s.title);
              return false;
            }
            // If editing a specific service, only show that one
            if (editingServiceId) {
              return s.id === editingServiceId && s.title.trim();
            }
            // Otherwise show all services with titles (this happens in non-editing display mode)
            return s.title.trim();
          });
        })().map((service: Service, index: number) => (
          <div key={service.id} className="p-4 border rounded-lg space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-medium">
                {editingServiceId ? 
                  `Service ${services.findIndex(s => s.id === service.id) + 1}` : 
                  `Service ${index + 1}`
                }
              </h4>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setServiceToDelete(service.id)}
                className="text-red-600 hover:text-red-700 hover:bg-red-50"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor={`service-title-${service.id}`}>Title *</Label>
                <Input
                  id={`service-title-${service.id}`}
                  value={service.title}
                  onChange={(e) => updateService(service.id, 'title', e.target.value)}
                  placeholder="e.g., Consulting Services"
                />
                <div className="text-sm text-muted-foreground text-right">
                  {service.title.length}/80
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor={`service-link-${service.id}`}>External Link</Label>
                <div className="relative">
                  <Input
                    id={`service-link-${service.id}`}
                    value={service.external_link || ''}
                    onChange={(e) => updateService(service.id, 'external_link', e.target.value)}
                    placeholder="https://example.com/service"
                    className="pr-10"
                  />
                  <ExternalLink className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor={`service-description-${service.id}`}>Description</Label>
              <Textarea
                id={`service-description-${service.id}`}
                value={service.description || ''}
                onChange={(e) => updateService(service.id, 'description', e.target.value)}
                placeholder="Brief description of your service..."
                rows={3}
              />
              <div className="text-sm text-muted-foreground text-right">
                {(service.description || '').length}/500
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor={`service-price-${service.id}`}>Price</Label>
                <Input
                  id={`service-price-${service.id}`}
                  type="number"
                  step="0.01"
                  min="0"
                  value={service.price || ''}
                  onChange={(e) => updateService(service.id, 'price', parseFloat(e.target.value) || undefined)}
                  placeholder="0.00"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor={`service-currency-${service.id}`}>Currency</Label>
                <Select
                  value={service.currency || 'USD'}
                  onValueChange={(value) => updateService(service.id, 'currency', value)}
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
                <Label htmlFor={`service-image-${service.id}`}>Image URL</Label>
                <Input
                  id={`service-image-${service.id}`}
                  value={service.image_url || ''}
                  onChange={(e) => updateService(service.id, 'image_url', e.target.value)}
                  placeholder="https://example.com/image.jpg"
                />
              </div>
            </div>
          </div>
        ))}
        
        {/* Display pending service if exists */}
        {pendingService && (
          <div className="p-4 border-2 border-blue-200 rounded-lg space-y-4 bg-blue-50/50">
            <div className="flex items-center justify-between">
              <h4 className="font-medium">New Service</h4>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={cancelPendingService}
                >
                  Cancel
                </Button>
                <Button
                  variant="default"
                  size="sm"
                  onClick={savePendingService}
                  disabled={!pendingService.title.trim()}
                >
                  Save Service
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor={`service-title-${pendingService.id}`}>Title *</Label>
                <Input
                  id={`service-title-${pendingService.id}`}
                  value={pendingService.title}
                  onChange={(e) => updateService(pendingService.id, 'title', e.target.value)}
                  placeholder="e.g., Consulting Services"
                />
                <div className="text-sm text-muted-foreground text-right">
                  {pendingService.title.length}/80
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor={`service-link-${pendingService.id}`}>External Link</Label>
                <div className="relative">
                  <Input
                    id={`service-link-${pendingService.id}`}
                    value={pendingService.external_link || ''}
                    onChange={(e) => updateService(pendingService.id, 'external_link', e.target.value)}
                    placeholder="https://example.com/service"
                    className="pr-10"
                  />
                  <ExternalLink className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor={`service-description-${pendingService.id}`}>Description</Label>
              <Textarea
                id={`service-description-${pendingService.id}`}
                value={pendingService.description || ''}
                onChange={(e) => updateService(pendingService.id, 'description', e.target.value)}
                placeholder="Brief description of your service..."
                rows={3}
              />
              <div className="text-sm text-muted-foreground text-right">
                {(pendingService.description || '').length}/500
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor={`service-price-${pendingService.id}`}>Price</Label>
                <Input
                  id={`service-price-${pendingService.id}`}
                  type="number"
                  step="0.01"
                  min="0"
                  value={pendingService.price || ''}
                  onChange={(e) => updateService(pendingService.id, 'price', parseFloat(e.target.value) || undefined)}
                  placeholder="0.00"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor={`service-currency-${pendingService.id}`}>Currency</Label>
                <Select
                  value={pendingService.currency || 'USD'}
                  onValueChange={(value) => updateService(pendingService.id, 'currency', value)}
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
                <Label htmlFor={`service-image-${pendingService.id}`}>Image URL</Label>
                <Input
                  id={`service-image-${pendingService.id}`}
                  value={pendingService.image_url || ''}
                  onChange={(e) => updateService(pendingService.id, 'image_url', e.target.value)}
                  placeholder="https://example.com/image.jpg"
                />
              </div>
            </div>
          </div>
        )}

        {(() => {
          const restriction = getServicesRestriction();
          if (!restriction.isAllowed && !pendingService && !autoAddService) {
            return <UpgradePrompt reason={restriction.upgradeReason} />;
          }
          
          if (!pendingService && !autoAddService && restriction.isAllowed) {
            return (
              <Button
                variant="outline"
                onClick={addService}
                className="w-full"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Service ({restriction.remainingCount} remaining)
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
          <Briefcase className="w-5 h-5" />
          Services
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
          Showcase your professional services with pricing and links.
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        
        {/* Tips for first service */}
        {services.length === 1 && services[0].title === '' && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-4">
            <div className="flex items-start gap-3">
              <div className="bg-blue-100 rounded-full p-1 flex-shrink-0">
                <Briefcase className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <h4 className="font-medium text-blue-900 mb-1">Tips for your first service</h4>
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
        {/* Display services - filter based on editing mode */}
        {(() => {
          console.log('ServiceManagement main render debug:', {
            autoAddService,
            editingServiceId,
            servicesCount: services.length,
            pendingService: !!pendingService
          });
          
          return services.filter((s: Service) => {
            // If auto-adding a service (from "+Add Service" button), don't show any existing services
            if (autoAddService) {
              console.log('Filtering out service due to autoAddService:', s.title);
              return false;
            }
            // If editing a specific service, only show that one
            if (editingServiceId) {
              return s.id === editingServiceId && s.title.trim();
            }
            // Otherwise show all services with titles (this happens in non-editing display mode)
            return s.title.trim();
          });
        })().map((service: Service, index: number) => (
          <div key={service.id} className="p-4 border rounded-lg space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-medium">Service {index + 1}</h4>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setServiceToDelete(service.id)}
                className="text-red-600 hover:text-red-700 hover:bg-red-50"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor={`service-title-${service.id}`}>Title *</Label>
                <Input
                  id={`service-title-${service.id}`}
                  value={service.title}
                  onChange={(e) => updateService(service.id, 'title', e.target.value)}
                  placeholder="e.g., Consulting Services"
                />
                <div className="text-sm text-muted-foreground text-right">
                  {service.title.length}/80
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor={`service-link-${service.id}`}>External Link</Label>
                <div className="relative">
                  <Input
                    id={`service-link-${service.id}`}
                    value={service.external_link || ''}
                    onChange={(e) => updateService(service.id, 'external_link', e.target.value)}
                    placeholder="https://example.com/service"
                    className="pr-10"
                  />
                  <ExternalLink className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor={`service-description-${service.id}`}>Description</Label>
              <Textarea
                id={`service-description-${service.id}`}
                value={service.description || ''}
                onChange={(e) => updateService(service.id, 'description', e.target.value)}
                placeholder="Brief description of your service..."
                rows={3}
              />
              <div className="text-sm text-muted-foreground text-right">
                {(service.description || '').length}/500
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor={`service-price-${service.id}`}>Price</Label>
                <Input
                  id={`service-price-${service.id}`}
                  type="number"
                  step="0.01"
                  min="0"
                  value={service.price || ''}
                  onChange={(e) => updateService(service.id, 'price', parseFloat(e.target.value) || undefined)}
                  placeholder="0.00"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor={`service-currency-${service.id}`}>Currency</Label>
                <Select
                  value={service.currency || 'USD'}
                  onValueChange={(value) => updateService(service.id, 'currency', value)}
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
                <Label htmlFor={`service-image-${service.id}`}>Image URL</Label>
                <Input
                  id={`service-image-${service.id}`}
                  value={service.image_url || ''}
                  onChange={(e) => updateService(service.id, 'image_url', e.target.value)}
                  placeholder="https://example.com/image.jpg"
                />
              </div>
            </div>
          </div>
        ))}
        
        {/* Display pending service if exists */}
        {pendingService && (
          <div className="p-4 border-2 border-blue-200 rounded-lg space-y-4 bg-blue-50/50">
            <div className="flex items-center justify-between">
              <h4 className="font-medium">New Service</h4>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={cancelPendingService}
                >
                  Cancel
                </Button>
                <Button
                  variant="default"
                  size="sm"
                  onClick={savePendingService}
                  disabled={!pendingService.title.trim()}
                >
                  Save Service
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor={`service-title-${pendingService.id}`}>Title *</Label>
                <Input
                  id={`service-title-${pendingService.id}`}
                  value={pendingService.title}
                  onChange={(e) => updateService(pendingService.id, 'title', e.target.value)}
                  placeholder="e.g., Consulting Services"
                />
                <div className="text-sm text-muted-foreground text-right">
                  {pendingService.title.length}/80
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor={`service-link-${pendingService.id}`}>External Link</Label>
                <div className="relative">
                  <Input
                    id={`service-link-${pendingService.id}`}
                    value={pendingService.external_link || ''}
                    onChange={(e) => updateService(pendingService.id, 'external_link', e.target.value)}
                    placeholder="https://example.com/service"
                    className="pr-10"
                  />
                  <ExternalLink className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor={`service-description-${pendingService.id}`}>Description</Label>
              <Textarea
                id={`service-description-${pendingService.id}`}
                value={pendingService.description || ''}
                onChange={(e) => updateService(pendingService.id, 'description', e.target.value)}
                placeholder="Brief description of your service..."
                rows={3}
              />
              <div className="text-sm text-muted-foreground text-right">
                {(pendingService.description || '').length}/500
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor={`service-price-${pendingService.id}`}>Price</Label>
                <Input
                  id={`service-price-${pendingService.id}`}
                  type="number"
                  step="0.01"
                  min="0"
                  value={pendingService.price || ''}
                  onChange={(e) => updateService(pendingService.id, 'price', parseFloat(e.target.value) || undefined)}
                  placeholder="0.00"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor={`service-currency-${pendingService.id}`}>Currency</Label>
                <Select
                  value={pendingService.currency || 'USD'}
                  onValueChange={(value) => updateService(pendingService.id, 'currency', value)}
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
                <Label htmlFor={`service-image-${pendingService.id}`}>Image URL</Label>
                <Input
                  id={`service-image-${pendingService.id}`}
                  value={pendingService.image_url || ''}
                  onChange={(e) => updateService(pendingService.id, 'image_url', e.target.value)}
                  placeholder="https://example.com/image.jpg"
                />
              </div>
            </div>
          </div>
        )}

        {(() => {
          const restriction = getServicesRestriction();
          if (!restriction.isAllowed && !pendingService && !autoAddService) {
            return <UpgradePrompt reason={restriction.upgradeReason} />;
          }
          
          if (!pendingService && !autoAddService && restriction.isAllowed) {
            return (
              <Button
                variant="outline"
                onClick={addService}
                className="w-full"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Service ({restriction.remainingCount} remaining)
              </Button>
            );
          }
          
          return null;
        })()}
      </CardContent>
      
      <DeleteConfirmDialog
        open={!!serviceToDelete}
        onOpenChange={(open) => !open && setServiceToDelete(null)}
        onConfirm={() => {
          if (serviceToDelete) {
            removeService(serviceToDelete);
            setServiceToDelete(null);
          }
        }}
        itemType="Service"
        itemName={serviceToDelete ? services.find(service => service.id === serviceToDelete)?.title : undefined}
      />
    </Card>
  );
};
