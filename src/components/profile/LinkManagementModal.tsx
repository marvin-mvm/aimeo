import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Trash2, CheckCircle, AlertCircle, Loader2, ExternalLink } from "lucide-react";
import { Link } from "@/types/link";
import { LinkStatusDisplay } from "./LinkStatusDisplay";
import { LinkAnalysisConfirmDialog } from "./LinkAnalysisConfirmDialog";
import { DeleteConfirmDialog } from "./DeleteConfirmDialog";

interface LinkManagementModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  links: Link[];
  onAddLink: () => void;
  onUpdateLink: (id: string, field: keyof Link, value: string) => void;
  onRemoveLink: (id: string) => void;
  onAnalyzeLink: (id: string) => void;
  isAnalyzing: (id: string) => boolean;
}

export const LinkManagementModal = ({
  open,
  onOpenChange,
  links,
  onAddLink,
  onUpdateLink,
  onRemoveLink,
  onAnalyzeLink,
  isAnalyzing
}: LinkManagementModalProps) => {
  const [showConfirmDialog, setShowConfirmDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedLinkId, setSelectedLinkId] = useState<string>("");

  const handleAnalyzeClick = (linkId: string) => {
    setSelectedLinkId(linkId);
    setShowConfirmDialog(true);
  };

  const handleDeleteClick = (linkId: string) => {
    setSelectedLinkId(linkId);
    setShowDeleteDialog(true);
  };

  const handleConfirmAnalysis = () => {
    if (selectedLinkId) {
      onAnalyzeLink(selectedLinkId);
    }
    setShowConfirmDialog(false);
    setSelectedLinkId("");
  };

  const handleConfirmDelete = () => {
    if (selectedLinkId) {
      onRemoveLink(selectedLinkId);
    }
    setShowDeleteDialog(false);
    setSelectedLinkId("");
  };

  const getButtonText = (link: Link) => {
    if (isAnalyzing(link.id)) return "Analyzing...";
    if (link.scraping_status === 'completed') return "Re-analyze";
    if (link.scraping_status === 'failed') return "Retry";
    return "Analyze";
  };

  const getButtonIcon = (link: Link) => {
    if (isAnalyzing(link.id)) return <Loader2 className="w-4 h-4 animate-spin" />;
    if (link.scraping_status === 'completed') return <CheckCircle className="w-4 h-4" />;
    if (link.scraping_status === 'failed') return <AlertCircle className="w-4 h-4" />;
    return <ExternalLink className="w-4 h-4" />;
  };

  const selectedLink = links.find(link => link.id === selectedLinkId);

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span>Verify Link</span>
                <span className="text-sm text-muted-foreground">
                  {links.length}/3 links
                </span>
              </div>
            </DialogTitle>
          </DialogHeader>
          
          <div className="space-y-6">
            <p className="text-sm text-muted-foreground">
              Your Shopify, WooCommerce, Bio Site, Company Profile Site, or any website with your domain. 
              Not applicable for links from platform like Amazon, Shopee, Upwork, etc.
            </p>

            {/* Existing Links */}
            {links.map((link, index) => (
              <div key={link.id} className="space-y-4 p-4 border rounded-lg">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor={`url-${link.id}`}>URL</Label>
                    <Input
                      id={`url-${link.id}`}
                      value={link.url}
                      onChange={(e) => onUpdateLink(link.id, 'url', e.target.value)}
                      placeholder="https://example.com"
                    />
                  </div>
                  <div>
                    <Label htmlFor={`title-${link.id}`}>Link Title</Label>
                    <Input
                      id={`title-${link.id}`}
                      value={link.title || ''}
                      onChange={(e) => onUpdateLink(link.id, 'title', e.target.value)}
                      placeholder="e.g., My Portfolio Website"
                    />
                  </div>
                </div>
                
                <div>
                  <Label htmlFor={`type-${link.id}`}>Link Type</Label>
                  <Select
                    value={link.description || ''}
                    onValueChange={(value) => onUpdateLink(link.id, 'description', value)}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select link type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Personal portfolio website">Personal portfolio website</SelectItem>
                      <SelectItem value="Company Profile or website I own">Company Profile or website I own</SelectItem>
                      <SelectItem value="Company website I'm employed">Company website I'm employed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center justify-between">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleAnalyzeClick(link.id)}
                    disabled={isAnalyzing(link.id) || !link.url}
                  >
                    {getButtonIcon(link)}
                    {getButtonText(link)}
                  </Button>
                  
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleDeleteClick(link.id)}
                    disabled={isAnalyzing(link.id)}
                  >
                    <Trash2 className="w-4 h-4" />
                  </Button>
                </div>

                <LinkStatusDisplay link={link} />
              </div>
            ))}

            {/* Add New Link Button */}
            {links.length < 3 && (
              <Button
                variant="outline"
                onClick={onAddLink}
                className="w-full"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Link ({links.length}/3)
              </Button>
            )}

            {links.length >= 3 && (
              <p className="text-sm text-muted-foreground text-center">
                Maximum of 3 links allowed
              </p>
            )}
          </div>
        </DialogContent>
      </Dialog>

      <LinkAnalysisConfirmDialog
        open={showConfirmDialog}
        onOpenChange={setShowConfirmDialog}
        onConfirm={handleConfirmAnalysis}
        linkUrl={selectedLink?.url || ''}
      />

      <DeleteConfirmDialog
        open={showDeleteDialog}
        onOpenChange={setShowDeleteDialog}
        onConfirm={handleConfirmDelete}
        itemType="Link"
        itemName={selectedLink?.title || selectedLink?.url || ''}
      />
    </>
  );
};
