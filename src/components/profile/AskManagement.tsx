import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Trash2, Plus, MessageCircleQuestion, Image, Save, ExternalLink } from "lucide-react";
import { ProfileData } from "@/types/profile";
import { Ask } from "@/types/ask";
import { useState, useEffect, useRef } from "react";
import { useAsksDatabase } from "@/hooks/useAsksDatabase";
import { useToast } from "@/hooks/use-toast";
import { DeleteConfirmDialog } from "./DeleteConfirmDialog";
import { useTierRestrictions } from "@/hooks/useTierRestrictions";
import { UpgradePrompt } from "@/components/ui/upgrade-prompt";

interface AskManagementProps {
  profile: ProfileData;
  onUpdate: (updates: Partial<ProfileData>) => void;
  showOptional?: boolean;
  isProfileSaved?: boolean;
  profileId?: string;
  hideHeader?: boolean;
  onBackToList?: () => void;
  editingMode?: boolean;
  setEditingMode?: (editing: boolean) => void;
  autoAddAsk?: boolean;
  editingAskId?: string;
}

export const AskManagement = ({ 
  profile, 
  onUpdate, 
  showOptional = false,
  isProfileSaved = false,
  profileId,
  hideHeader = false,
  onBackToList,
  editingMode = false,
  setEditingMode,
  autoAddAsk = false,
  editingAskId
}: AskManagementProps) => {
  const asks = (profile as any).asks || [];
  const [hasChanges, setHasChanges] = useState(false);
  const [saving, setSaving] = useState(false);
  const [pendingAsk, setPendingAsk] = useState<Ask | null>(null);
  const [askToDelete, setAskToDelete] = useState<string | null>(null);
  const originalAsksRef = useRef<any[]>([]);
  const { saveAsksToDatabase } = useAsksDatabase();
  const { toast } = useToast();
  const { getAsksRestriction } = useTierRestrictions(profile);

  // Initialize and detect changes
  useEffect(() => {
    if (isProfileSaved && originalAsksRef.current.length === 0 && asks.length > 0) {
      originalAsksRef.current = JSON.parse(JSON.stringify(asks));
    }
    
    if (isProfileSaved) {
      const hasChanged = JSON.stringify(asks) !== JSON.stringify(originalAsksRef.current);
      setHasChanges(hasChanged);
    } else {
      setHasChanges(false);
    }
  }, [asks, isProfileSaved]);

  // Auto-trigger add ask when entering from "+Add Ask" button
  useEffect(() => {
    const restriction = getAsksRestriction();
    if (autoAddAsk && !pendingAsk && restriction.isAllowed) {
      console.log('Auto-triggering new ask creation');
      const newAsk: Ask = {
        id: crypto.randomUUID(),
        text: '',
        cover_photo_url: '',
        contact_link: '',
        is_active: true
      };
      
      setPendingAsk(newAsk);
      setEditingMode?.(true);
    }
  }, [autoAddAsk, pendingAsk, asks.length, setEditingMode]);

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
      await saveAsksToDatabase(asks, profileId);
      originalAsksRef.current = JSON.parse(JSON.stringify(asks));
      setHasChanges(false);
      toast({
        title: "Success!",
        description: "Asks saved successfully.",
      });
    } catch (error: any) {
      console.error('Error saving asks:', error);
      toast({
        title: "Error",
        description: error.message || "Failed to save asks. Please try again.",
        variant: "destructive"
      });
    } finally {
      setSaving(false);
    }
  };

  const addAsk = () => {
    const restriction = getAsksRestriction();
    if (!restriction.isAllowed) return;
    
    const newAsk: Ask = {
      id: crypto.randomUUID(),
      text: '',
      cover_photo_url: '',
      contact_link: '',
      is_active: true
    };
    
    setPendingAsk(newAsk);
    setEditingMode?.(true);
  };

  const savePendingAsk = async () => {
    if (!pendingAsk || !pendingAsk.text.trim()) {
      cancelPendingAsk();
      return;
    }
    
    const updatedAsks = [...asks, pendingAsk];
    onUpdate({
      ...profile,
      asks: updatedAsks
    } as any);
    
    // Save to database
    if (isProfileSaved && profileId) {
      setSaving(true);
      try {
        await saveAsksToDatabase(updatedAsks, profileId);
        toast({
          title: "Success!",
          description: "Ask saved successfully.",
        });
      } catch (error: any) {
        console.error('Error saving ask:', error);
        toast({
          title: "Error",
          description: error.message || "Failed to save ask. Please try again.",
          variant: "destructive"
        });
      } finally {
        setSaving(false);
      }
    }
    
    setPendingAsk(null);
    setEditingMode?.(false);
    onBackToList?.();
  };

  const cancelPendingAsk = () => {
    setPendingAsk(null);
    setEditingMode?.(false);
  };

  const updateAsk = (id: string, field: keyof Ask, value: string | boolean) => {
    // Apply character limits for text field (treat as title)
    if (field === 'text' && typeof value === 'string' && value.length > 260) {
      value = value.substring(0, 260);
    }
    
    // Check if updating pending ask
    if (pendingAsk?.id === id) {
      setPendingAsk({ ...pendingAsk, [field]: value });
      return;
    }
    
    const updatedAsks = asks.map((ask: Ask) =>
      ask.id === id ? { ...ask, [field]: value } : ask
    );
    
    onUpdate({
      ...profile,
      asks: updatedAsks
    } as any);
  };

  const removeAsk = (id: string) => {
    // Check if removing pending ask
    if (pendingAsk?.id === id) {
      cancelPendingAsk();
      return;
    }
    
    const updatedAsks = asks.filter((ask: Ask) => ask.id !== id);
    onUpdate({
      ...profile,
      asks: updatedAsks
    } as any);
  };

  if (hideHeader) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageCircleQuestion className="w-5 h-5" />
            Asks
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
            Showcase what kind of help or services you're looking for from others.
          </p>
        </CardHeader>
        <CardContent className="space-y-6">
        
        {asks.length === 0 && !pendingAsk && (
          <div className="text-center py-8 border-2 border-dashed border-gray-300 rounded-lg bg-gray-50/50">
            <MessageCircleQuestion className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="font-medium text-gray-900 mb-2">Start making asks</h3>
            <p className="text-sm text-gray-600 mb-4 max-w-sm mx-auto">
              Share what you're looking for from the community - help, collaboration, or resources.
            </p>
          </div>
        )}
        
        {/* Display asks - filter based on editing mode */}
        {!pendingAsk && asks.filter((a: Ask) => {
          // If auto-adding an ask (from "+Add Ask" button), don't show any existing asks
          if (autoAddAsk) {
            return false;
          }
          // If editing a specific ask, only show that one
          if (editingAskId) {
            return a.id === editingAskId && a.text.trim();
          }
          // Otherwise show all asks with text (this happens in non-editing display mode)
          return a.text.trim();
        }).map((ask: Ask, index: number) => (
          <div key={ask.id} className="p-4 border rounded-lg space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-medium">
                {editingAskId ? 
                  `Ask ${asks.findIndex(a => a.id === ask.id) + 1}` : 
                  `Ask ${index + 1}`
                }
              </h4>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setAskToDelete(ask.id)}
                className="text-red-600 hover:text-red-700 hover:bg-red-50"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </div>

            <div className="space-y-2">
              <Label htmlFor={`ask-text-${ask.id}`}>Ask Description *</Label>
              <Textarea
                id={`ask-text-${ask.id}`}
                value={ask.text}
                onChange={(e) => updateAsk(ask.id, 'text', e.target.value)}
                placeholder="Describe what you're looking for..."
                rows={4}
                className="resize-none"
              />
              <div className="text-sm text-muted-foreground text-right">
                {ask.text.length}/260
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor={`ask-photo-${ask.id}`}>Cover Photo URL</Label>
              <div className="relative">
                <Input
                  id={`ask-photo-${ask.id}`}
                  value={ask.cover_photo_url || ''}
                  onChange={(e) => updateAsk(ask.id, 'cover_photo_url', e.target.value)}
                  placeholder="https://example.com/photo.jpg"
                  className="pr-10"
                />
                <Image className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor={`ask-contact-${ask.id}`}>Form or Contact Link</Label>
              <div className="relative">
                <Input
                  id={`ask-contact-${ask.id}`}
                  value={ask.contact_link || ''}
                  onChange={(e) => updateAsk(ask.id, 'contact_link', e.target.value)}
                  placeholder="https://example.com/contact"
                  className="pr-10"
                />
                <ExternalLink className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              </div>
            </div>
          </div>
        ))}
        
        {/* Display pending ask if exists */}
        {pendingAsk && (
          <div className="p-4 border-2 border-indigo-200 rounded-lg space-y-4 bg-indigo-50/50">
            <div className="flex items-center justify-between">
              <h4 className="font-medium">New Ask</h4>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={cancelPendingAsk}
                >
                  Cancel
                </Button>
                <Button
                  variant="default"
                  size="sm"
                  onClick={savePendingAsk}
                  disabled={!pendingAsk.text.trim()}
                >
                  Save Ask
                </Button>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor={`ask-text-${pendingAsk.id}`}>Ask Description *</Label>
              <Textarea
                id={`ask-text-${pendingAsk.id}`}
                value={pendingAsk.text}
                onChange={(e) => updateAsk(pendingAsk.id, 'text', e.target.value)}
                placeholder="Describe what you're looking for..."
                rows={4}
                className="resize-none"
              />
              <div className="text-sm text-muted-foreground text-right">
                {pendingAsk.text.length}/260
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor={`ask-photo-${pendingAsk.id}`}>Cover Photo URL</Label>
              <div className="relative">
                <Input
                  id={`ask-photo-${pendingAsk.id}`}
                  value={pendingAsk.cover_photo_url || ''}
                  onChange={(e) => updateAsk(pendingAsk.id, 'cover_photo_url', e.target.value)}
                  placeholder="https://example.com/photo.jpg"
                  className="pr-10"
                />
                <Image className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor={`ask-contact-${pendingAsk.id}`}>Form or Contact Link</Label>
              <div className="relative">
                <Input
                  id={`ask-contact-${pendingAsk.id}`}
                  value={pendingAsk.contact_link || ''}
                  onChange={(e) => updateAsk(pendingAsk.id, 'contact_link', e.target.value)}
                  placeholder="https://example.com/contact"
                  className="pr-10"
                />
                <ExternalLink className="absolute right-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
              </div>
            </div>
          </div>
        )}

        {(() => {
          const restriction = getAsksRestriction();
          if (!restriction.isAllowed && !pendingAsk && !autoAddAsk) {
            return <UpgradePrompt reason={restriction.upgradeReason} />;
          }
          
          return null; // Free users can't add asks
        })()}
      </CardContent>
      
      <DeleteConfirmDialog
        open={!!askToDelete}
        onOpenChange={(open) => !open && setAskToDelete(null)}
        onConfirm={() => {
          if (askToDelete) {
            removeAsk(askToDelete);
            setAskToDelete(null);
          }
        }}
        itemType="Ask"
        itemName={askToDelete ? asks.find(ask => ask.id === askToDelete)?.text?.slice(0, 50) + '...' : undefined}
      />
    </Card>
    );
  }

  if (!showOptional && asks.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageCircleQuestion className="w-5 h-5" />
          Make Asks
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
          Share what you're looking for from the community. Add up to 3 asks with descriptions and cover photos.
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* ... keep existing code (non-editing display mode) */}
      </CardContent>
    </Card>
  );
};