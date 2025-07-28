import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Trash2, Plus, Handshake, Image, Save, ExternalLink } from "lucide-react";
import { ProfileData } from "@/types/profile";
import { Offer } from "@/types/offer";
import { useState, useEffect, useRef } from "react";
import { useOffersDatabase } from "@/hooks/useOffersDatabase";
import { useToast } from "@/hooks/use-toast";
import { DeleteConfirmDialog } from "./DeleteConfirmDialog";
import { useTierRestrictions } from "@/hooks/useTierRestrictions";
import { UpgradePrompt } from "@/components/ui/upgrade-prompt";

interface OfferManagementProps {
  profile: ProfileData;
  onUpdate: (updates: Partial<ProfileData>) => void;
  showOptional?: boolean;
  isProfileSaved?: boolean;
  profileId?: string;
  hideHeader?: boolean;
  onBackToList?: () => void;
  editingMode?: boolean;
  setEditingMode?: (editing: boolean) => void;
  autoAddOffer?: boolean;
  editingOfferId?: string;
}

export const OfferManagement = ({ 
  profile, 
  onUpdate, 
  showOptional = false,
  isProfileSaved = false,
  profileId,
  hideHeader = false,
  onBackToList,
  editingMode = false,
  setEditingMode,
  autoAddOffer = false,
  editingOfferId
}: OfferManagementProps) => {
  const offers = (profile as any).offers || [];
  const [hasChanges, setHasChanges] = useState(false);
  const [saving, setSaving] = useState(false);
  const [pendingOffer, setPendingOffer] = useState<Offer | null>(null);
  const [offerToDelete, setOfferToDelete] = useState<string | null>(null);
  const originalOffersRef = useRef<any[]>([]);
  const { saveOffersToDatabase } = useOffersDatabase();
  const { toast } = useToast();
  const { getOffersRestriction } = useTierRestrictions(profile);

  // Initialize the original offers reference
  useEffect(() => {
    if (isProfileSaved && originalOffersRef.current.length === 0 && offers.length > 0) {
      originalOffersRef.current = JSON.parse(JSON.stringify(offers));
    }
  }, [isProfileSaved, offers]);

  // Auto-trigger add offer when entering from "+Add Offer" button
  useEffect(() => {
    const restriction = getOffersRestriction();
    if (autoAddOffer && !pendingOffer && restriction.isAllowed) {
      console.log('Auto-triggering new offer creation');
      const newOffer: Offer = {
        id: crypto.randomUUID(),
        text: '',
        cover_photo_url: '',
        contact_link: '',
        is_active: true
      };
      
      setPendingOffer(newOffer);
      setEditingMode?.(true);
    }
  }, [autoAddOffer, pendingOffer, offers.length, setEditingMode]);

  // Detect changes
  useEffect(() => {
    if (!isProfileSaved) {
      setHasChanges(false);
      return;
    }

    const hasChanged = JSON.stringify(offers) !== JSON.stringify(originalOffersRef.current);
    setHasChanges(hasChanged);
  }, [offers, isProfileSaved]);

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
      await saveOffersToDatabase(offers, profileId);
      
      // Update the reference
      originalOffersRef.current = JSON.parse(JSON.stringify(offers));
      setHasChanges(false);
      
      toast({
        title: "Success!",
        description: "Offers saved successfully.",
      });
    } catch (error: any) {
      console.error('Error saving offers:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to save offers. Please try again.",
        variant: "destructive"
      });
    } finally {
      setSaving(false);
    }
  };

  const addOffer = () => {
    const restriction = getOffersRestriction();
    if (!restriction.isAllowed) return;
    
    const newOffer: Offer = {
      id: crypto.randomUUID(),
      text: '',
      cover_photo_url: '',
      contact_link: '',
      is_active: true
    };
    
    setPendingOffer(newOffer);
    setEditingMode?.(true);
  };

  const savePendingOffer = async () => {
    if (!pendingOffer || !pendingOffer.text.trim()) {
      cancelPendingOffer();
      return;
    }
    
    const updatedOffers = [...offers, pendingOffer];
    onUpdate({
      ...profile,
      offers: updatedOffers
    } as any);
    
    // Save to database
    if (isProfileSaved && profileId) {
      setSaving(true);
      try {
        await saveOffersToDatabase(updatedOffers, profileId);
        toast({
          title: "Success!",
          description: "Offer saved successfully.",
        });
      } catch (error: any) {
        console.error('Error saving offer:', error);
        toast({
          title: "Error",
          description: error.message || "Failed to save offer. Please try again.",
          variant: "destructive"
        });
      } finally {
        setSaving(false);
      }
    }
    
    setPendingOffer(null);
    setEditingMode?.(false);
    onBackToList?.();
  };

  const cancelPendingOffer = () => {
    setPendingOffer(null);
    setEditingMode?.(false);
  };

  const updateOffer = (id: string, field: keyof Offer, value: string | boolean) => {
    // Apply character limits for text field (treat as title)
    if (field === 'text' && typeof value === 'string' && value.length > 260) {
      value = value.substring(0, 260);
    }
    
    // Check if updating pending offer
    if (pendingOffer?.id === id) {
      setPendingOffer({ ...pendingOffer, [field]: value });
      return;
    }
    
    const updatedOffers = offers.map((offer: Offer) =>
      offer.id === id ? { ...offer, [field]: value } : offer
    );
    
    onUpdate({
      ...profile,
      offers: updatedOffers
    } as any);
  };

  const removeOffer = (id: string) => {
    // Check if removing pending offer
    if (pendingOffer?.id === id) {
      cancelPendingOffer();
      return;
    }
    
    const updatedOffers = offers.filter((offer: Offer) => offer.id !== id);
    onUpdate({
      ...profile,
      offers: updatedOffers
    } as any);
  };

  if (hideHeader) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Handshake className="w-5 h-5" />
            Offers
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
            Showcase what you can offer to others in your professional network.
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
        
        {offers.length === 0 && !pendingOffer && (
          <div className="text-center py-8 border-2 border-dashed border-gray-300 rounded-lg bg-gray-50/50">
            <Handshake className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="font-medium text-gray-900 mb-2">Start making offers</h3>
            <p className="text-sm text-gray-600 mb-4 max-w-sm mx-auto">
              Share what you're offering to the community - services, advice, or collaboration opportunities.
            </p>
          </div>
        )}
        
        {/* Display offers - filter based on editing mode */}
        {!pendingOffer && offers.filter((o: Offer) => {
          // If auto-adding an offer (from "+Add Offer" button), don't show any existing offers
          if (autoAddOffer) {
            return false;
          }
          // If editing a specific offer, only show that one
          if (editingOfferId) {
            return o.id === editingOfferId && o.text.trim();
          }
          // Otherwise show all offers with text (this happens in non-editing display mode)
          return o.text.trim();
        }).map((offer: Offer, index: number) => (
          <div key={offer.id} className="p-4 border rounded-lg space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-medium">
                {editingOfferId ? 
                  `Offer ${offers.findIndex(o => o.id === offer.id) + 1}` : 
                  `Offer ${index + 1}`
                }
              </h4>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setOfferToDelete(offer.id)}
                className="text-red-600 hover:text-red-700 hover:bg-red-50"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>

            <div className="space-y-2">
              <Label htmlFor={`offer-text-${offer.id}`}>Offer Description *</Label>
              <Textarea
                id={`offer-text-${offer.id}`}
                value={offer.text}
                onChange={(e) => updateOffer(offer.id, 'text', e.target.value)}
                placeholder="Describe what you're offering..."
                rows={4}
                className="resize-none"
              />
              <div className="text-sm text-muted-foreground text-right">
                {offer.text.length}/260
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor={`offer-photo-${offer.id}`}>Cover Photo URL</Label>
              <div className="relative">
                <Input
                  id={`offer-photo-${offer.id}`}
                  value={offer.cover_photo_url || ''}
                  onChange={(e) => updateOffer(offer.id, 'cover_photo_url', e.target.value)}
                  placeholder="https://example.com/photo.jpg"
                  className="pr-10"
                />
                <Image className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor={`offer-contact-${offer.id}`}>Form or Contact Link</Label>
              <div className="relative">
                <Input
                  id={`offer-contact-${offer.id}`}
                  value={offer.contact_link || ''}
                  onChange={(e) => updateOffer(offer.id, 'contact_link', e.target.value)}
                  placeholder="https://example.com/contact"
                  className="pr-10"
                />
                <ExternalLink className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              </div>
            </div>
          </div>
        ))}
        
        {/* Display pending offer if exists */}
        {pendingOffer && (
          <div className="p-4 border-2 border-green-200 rounded-lg space-y-4 bg-green-50/50">
            <div className="flex items-center justify-between">
              <h4 className="font-medium">New Offer</h4>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={cancelPendingOffer}
                >
                  Cancel
                </Button>
                <Button
                  variant="default"
                  size="sm"
                  onClick={savePendingOffer}
                  disabled={!pendingOffer.text.trim()}
                >
                  Save Offer
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor={`offer-text-${pendingOffer.id}`}>Offer Description *</Label>
              <Textarea
                id={`offer-text-${pendingOffer.id}`}
                value={pendingOffer.text}
                onChange={(e) => updateOffer(pendingOffer.id, 'text', e.target.value)}
                placeholder="Describe what you're offering..."
                rows={4}
                className="resize-none"
              />
              <div className="text-sm text-muted-foreground text-right">
                {pendingOffer.text.length}/260
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor={`offer-photo-${pendingOffer.id}`}>Cover Photo URL</Label>
              <div className="relative">
                <Input
                  id={`offer-photo-${pendingOffer.id}`}
                  value={pendingOffer.cover_photo_url || ''}
                  onChange={(e) => updateOffer(pendingOffer.id, 'cover_photo_url', e.target.value)}
                  placeholder="https://example.com/photo.jpg"
                  className="pr-10"
                />
                <Image className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor={`offer-contact-${pendingOffer.id}`}>Form or Contact Link</Label>
              <div className="relative">
                <Input
                  id={`offer-contact-${pendingOffer.id}`}
                  value={pendingOffer.contact_link || ''}
                  onChange={(e) => updateOffer(pendingOffer.id, 'contact_link', e.target.value)}
                  placeholder="https://example.com/contact"
                  className="pr-10"
                />
                <ExternalLink className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              </div>
            </div>
          </div>
        )}

        {(() => {
          const restriction = getOffersRestriction();
          if (!restriction.isAllowed && !pendingOffer && !autoAddOffer) {
            return <UpgradePrompt reason={restriction.upgradeReason} />;
          }
          
          return null; // Free users can't add offers
        })()}
      </CardContent>
      
      <DeleteConfirmDialog
        open={!!offerToDelete}
        onOpenChange={(open) => !open && setOfferToDelete(null)}
        onConfirm={() => {
          if (offerToDelete) {
            removeOffer(offerToDelete);
            setOfferToDelete(null);
          }
        }}
        itemType="Offer"
        itemName={offerToDelete ? offers.find(offer => offer.id === offerToDelete)?.text?.slice(0, 50) + '...' : undefined}
      />
    </Card>
    );
  }

  if (!showOptional && offers.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Handshake className="w-5 h-5" />
          Make Offers
          {hasChanges && isProfileSaved && (
            <Button
              onClick={handleSave}
              disabled={saving}
              size="sm"
              className="ml-auto flex items-center gap-2"
            >
              <Save className="w-4 h-4" />
              {saving ? "Saving..." : "Save"}
            </Button>
          )}
        </CardTitle>
        <p className="text-sm text-gray-600">
          Share what you're offering to the community. Add up to 3 offers with descriptions and cover photos.
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* ... keep existing code (non-editing display mode) */}
      </CardContent>
    </Card>
  );
};