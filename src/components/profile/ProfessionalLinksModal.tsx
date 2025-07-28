import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ExternalLink, Sparkles, CheckCircle, Clock, XCircle, AlertCircle, Trash2 } from 'lucide-react';
import { Link } from '@/types/link';
import { ProfileData } from '@/types/profile';
import { DeleteConfirmDialog } from './DeleteConfirmDialog';

interface ProfessionalLinksModalProps {
  isOpen: boolean;
  onClose: () => void;
  link: Link | null;
  onUpdateLink: (id: string, field: keyof Link, value: string) => void;
  onAnalyzeLink: (id: string) => void;
  onDeleteLink: (id: string) => void;
  onSaveLinks?: () => Promise<boolean>;
  isAnalyzing: boolean;
  profile: ProfileData;
}

export const ProfessionalLinksModal = ({ 
  isOpen, 
  onClose, 
  link,
  onUpdateLink,
  onAnalyzeLink,
  onDeleteLink,
  onSaveLinks,
  isAnalyzing,
  profile
}: ProfessionalLinksModalProps) => {
  console.log('ProfessionalLinksModal: render called');
  console.log('ProfessionalLinksModal: isOpen:', isOpen);
  console.log('ProfessionalLinksModal: link:', link ? { id: link.id, url: link.url, title: link.title, status: link.scraping_status } : null);
  
  const [localUrl, setLocalUrl] = useState('');
  const [localTitle, setLocalTitle] = useState('');
  const [localLinkType, setLocalLinkType] = useState('Personal portfolio website');
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);

  // Update local state when link changes or modal opens
  useEffect(() => {
    console.log('ProfessionalLinksModal: useEffect triggered');
    console.log('ProfessionalLinksModal: link:', link);
    console.log('ProfessionalLinksModal: isOpen:', isOpen);
    
    if (link && isOpen) {
      console.log('ProfessionalLinksModal: Setting local state from link data');
      setLocalUrl(link.url || '');
      setLocalTitle(link.title || '');
      setLocalLinkType(link.description || 'Personal portfolio website');
      console.log('ProfessionalLinksModal: Local state set:', {
        url: link.url || '',
        title: link.title || '',
        type: link.description || 'Personal portfolio website'
      });
    } else if (!isOpen) {
      console.log('ProfessionalLinksModal: Modal closed, resetting local state');
      // Reset local state when modal closes
      setLocalUrl('');
      setLocalTitle('');
      setLocalLinkType('Personal portfolio website');
    }
  }, [link, isOpen]);

  // Removed individual save functions - now using onBlur and immediate save for select

  const handleAnalyze = () => {
    if (link && localUrl.trim() && localLinkType) {
      // Save any pending changes before analysis
      if (localUrl.trim() !== link.url) {
        onUpdateLink(link.id, 'url', localUrl.trim());
      }
      if (localTitle.trim() !== link.title) {
        onUpdateLink(link.id, 'title', localTitle.trim());
      }
      if (localLinkType !== link.description) {
        onUpdateLink(link.id, 'description', localLinkType);
      }
      onAnalyzeLink(link.id);
    }
  };

  const getStatusDisplay = () => {
    if (!link) return null;

    const status = link.scraping_status;
    switch (status) {
      case 'completed':
        return (
          <div className="flex items-center gap-2 text-green-600">
            <CheckCircle className="w-4 h-4" />
            <span className="text-sm">Analysis completed</span>
          </div>
        );
      case 'processing':
        return (
          <div className="flex items-center gap-2 text-blue-600">
            <Clock className="w-4 h-4 animate-spin" />
            <span className="text-sm">Analyzing...</span>
          </div>
        );
      case 'failed':
        return (
          <div className="flex items-center gap-2 text-red-600">
            <XCircle className="w-4 h-4" />
            <span className="text-sm">Analysis failed</span>
          </div>
        );
      default:
        return (
          <div className="flex items-center gap-2 text-muted-foreground">
            <AlertCircle className="w-4 h-4" />
            <span className="text-sm">Ready for analysis</span>
          </div>
        );
    }
  };

  const handleDeleteClick = () => {
    setShowDeleteDialog(true);
  };

  const handleConfirmDelete = () => {
    if (link) {
      onDeleteLink(link.id);
      setShowDeleteDialog(false);
      onClose();
    }
  };

  const canAnalyze = Boolean(link && localUrl.trim() && localLinkType && !isAnalyzing && 
    link.scraping_status !== 'processing');
  
  console.log('ProfessionalLinksModal: canAnalyze check:', {
    hasLink: !!link,
    hasUrl: !!localUrl.trim(),
    hasLinkType: !!localLinkType,
    isAnalyzingFlag: isAnalyzing,
    scrapingStatus: link?.scraping_status,
    finalCanAnalyze: canAnalyze
  });

  return (
    <>
      <Dialog open={isOpen} onOpenChange={(open) => {
        console.log('ProfessionalLinksModal: Dialog onOpenChange called with:', open);
        if (!open) {
          console.log('ProfessionalLinksModal: Closing modal via dialog');
          onClose();
        }
      }}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto [&>button]:hidden">
          <DialogHeader>
            <DialogTitle className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <ExternalLink className="w-5 h-5" />
                Professional Link Management
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleDeleteClick}
                className="text-red-600 hover:text-red-700 hover:bg-red-50"
              >
                <Trash2 className="w-4 h-4" />
              </Button>
            </DialogTitle>
            <DialogDescription>
              Add and analyze your professional links to enhance your AI persona.
            </DialogDescription>
          </DialogHeader>
        
        <div className="space-y-4">
          {/* Link Input Form */}
          <Card>
            <CardContent className="p-4">
              <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="link-url">Website URL *</Label>
                    <div className="flex gap-2">
                      <Input
                        id="link-url"
                        type="url"
                        value={localUrl}
                        onChange={(e) => {
                          console.log('ProfessionalLinksModal: URL input changed:', e.target.value);
                          setLocalUrl(e.target.value);
                        }}
                        onBlur={() => {
                          if (link && localUrl.trim() !== (link.url || '')) {
                            console.log('ProfessionalLinksModal: Saving URL on blur:', localUrl.trim());
                            onUpdateLink(link.id, 'url', localUrl.trim());
                          }
                        }}
                        placeholder="https://your-website.com"
                        className="flex-1"
                      />
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Enter your Shopify, WooCommerce, Bio Site, Company Profile, or any professional website
                    </p>
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="link-title">Link Title</Label>
                    <Input
                      id="link-title"
                      type="text"
                      value={localTitle}
                      onChange={(e) => {
                        console.log('ProfessionalLinksModal: Title input changed:', e.target.value);
                        setLocalTitle(e.target.value);
                      }}
                      onBlur={() => {
                        if (link && localTitle.trim() !== (link.title || '')) {
                          console.log('ProfessionalLinksModal: Saving title on blur:', localTitle.trim());
                          onUpdateLink(link.id, 'title', localTitle.trim());
                        }
                      }}
                      placeholder="My Portfolio Website"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="link-type">Link Type *</Label>
                    <Select value={localLinkType} onValueChange={(value) => {
                      console.log('ProfessionalLinksModal: Link type changed:', value);
                      setLocalLinkType(value);
                      if (link) {
                        console.log('ProfessionalLinksModal: Auto-saving link type:', value);
                        onUpdateLink(link.id, 'description', value);
                      }
                    }}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select link type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="Personal portfolio website">Personal portfolio website</SelectItem>
                        <SelectItem value="Company Profile or website I own">Company Profile or website I own</SelectItem>
                        <SelectItem value="Company website I'm employed">Company website I'm employed</SelectItem>
                      </SelectContent>
                    </Select>
                    <p className="text-xs text-muted-foreground">
                      This helps our AI understand your relationship to the website
                    </p>
                  </div>

                {/* Status Display */}
                <div className="pt-2">
                  {getStatusDisplay()}
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Analysis Results */}
          {link?.scraping_status === 'completed' && link?.content_summary && (
            <Card className="border-2 border-green-200 bg-gradient-to-br from-green-50 to-emerald-50">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-3">
                  <CheckCircle className="w-5 h-5 text-green-600" />
                  <h3 className="font-semibold text-green-900">Analysis Complete</h3>
                </div>
                <div className="text-sm text-green-800">
                  <p>{link?.content_summary}</p>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Error Display */}
          {link?.scraping_status === 'failed' && link?.error_message && (
            <Card className="border-2 border-red-200 bg-gradient-to-br from-red-50 to-pink-50">
              <CardContent className="p-4">
                <div className="flex items-center gap-2 mb-3">
                  <XCircle className="w-5 h-5 text-red-600" />
                  <h3 className="font-semibold text-red-900">Analysis Failed</h3>
                </div>
                <div className="text-sm text-red-800">
                  <p>{link?.error_message}</p>
                </div>
              </CardContent>
            </Card>
          )}
          
          {/* Action Buttons */}
          <div className="flex gap-3 justify-end">
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
            <Button 
              onClick={() => {
                console.log('ProfessionalLinksModal: Analyze button clicked');
                console.log('ProfessionalLinksModal: canAnalyze:', canAnalyze);
                if (canAnalyze) {
                  handleAnalyze();
                } else {
                  console.log('ProfessionalLinksModal: Analysis blocked - requirements not met');
                }
              }}
              disabled={!canAnalyze}
              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
            >
              {isAnalyzing ? (
                <>
                  <Sparkles className="w-4 h-4 mr-2 animate-spin" />
                  Analyzing...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 mr-2" />
                  Analyze Link
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>

    <DeleteConfirmDialog
      open={showDeleteDialog}
      onOpenChange={setShowDeleteDialog}
      onConfirm={handleConfirmDelete}
      itemType="Link"
      itemName={link?.title || link?.url || ''}
    />
  </>
  );
};