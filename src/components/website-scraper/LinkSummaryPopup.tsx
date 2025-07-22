
import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { ExternalLink, Sparkles, User, Eye, Lock } from 'lucide-react';

interface ScrapedData {
  title: string;
  description: string;
  content: string;
  url: string;
}

interface LinkSummaryPopupProps {
  isOpen: boolean;
  onClose: () => void;
  scrapedData: ScrapedData | null;
  onGeneratePersona: (name: string, surname: string, linkType: string) => void;
  isGenerating: boolean;
  name: string;
  setName: (name: string) => void;
  surname: string;
  setSurname: (surname: string) => void;
  linkType: string;
  setLinkType: (type: string) => void;
  generatedPersona: string | null;
  onCompleteProfile: () => void;
}

export const LinkSummaryPopup = ({ 
  isOpen, 
  onClose, 
  scrapedData, 
  onGeneratePersona, 
  isGenerating,
  name,
  setName,
  surname,
  setSurname,
  linkType,
  setLinkType,
  generatedPersona,
  onCompleteProfile
}: LinkSummaryPopupProps) => {
  if (!scrapedData) return null;

  const handleGeneratePersona = () => {
    onGeneratePersona(name, surname, linkType);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ExternalLink className="w-5 h-5" />
            Website Content Summary
          </DialogTitle>
          <DialogDescription>
            We've analyzed your website. Review the content below and generate your AI persona.
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4">
          <Card>
            <CardContent className="p-4">
              <div className="space-y-3">
                <div>
                  <h3 className="font-semibold text-lg">{scrapedData.title}</h3>
                  <a 
                    href={scrapedData.url} 
                    target="_blank" 
                    rel="noopener noreferrer"
                    className="text-sm text-blue-600 hover:underline"
                  >
                    {scrapedData.url}
                  </a>
                </div>
                
                {scrapedData.description && (
                  <div>
                    <h4 className="font-medium text-sm text-slate-600 mb-1">Description:</h4>
                    <p className="text-sm">{scrapedData.description}</p>
                  </div>
                )}
                
                <div>
                  <h4 className="font-medium text-sm text-slate-600 mb-1">Content Preview:</h4>
                  <div className="text-sm text-slate-700 bg-slate-50 p-3 rounded-md max-h-40 overflow-y-auto">
                    {scrapedData.content.substring(0, 500)}
                    {scrapedData.content.length > 500 && '...'}
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
          
          {/* User Input Form */}
          <Card>
            <CardContent className="p-4">
              <div className="space-y-4">
                <div className="flex items-center gap-2 mb-3">
                  <User className="w-4 h-4 text-muted-foreground" />
                  <h3 className="font-medium">Persona Details</h3>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="user-name">Name</Label>
                    <Input
                      id="user-name"
                      type="text"
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your first name"
                      required
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="user-surname">Surname</Label>
                    <Input
                      id="user-surname"
                      type="text"
                      value={surname}
                      onChange={(e) => setSurname(e.target.value)}
                      placeholder="Enter your last name"
                    />
                  </div>
                  
                  <div className="space-y-2">
                    <Label htmlFor="link-type">Link Type</Label>
                    <Select value={linkType} onValueChange={setLinkType}>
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
                </div>
              </div>
            </CardContent>
          </Card>
          
          {/* Generated Persona Display */}
          {generatedPersona && (
            <Card className="border-2 border-purple-200 bg-gradient-to-br from-purple-50 to-pink-50">
              <CardContent className="p-6 relative">
                <div className="flex items-center gap-2 mb-4">
                  <Sparkles className="w-5 h-5 text-purple-600" />
                  <h3 className="font-semibold text-lg text-purple-900">Your AI Persona</h3>
                </div>
                
                <div className="relative">
                  {/* Persona Content */}
                  <div className="space-y-4 text-sm leading-relaxed">
                    {/* Show more content clearly - first 75% instead of 60% */}
                    <div className="text-slate-700 pb-8">
                      {generatedPersona.substring(0, Math.floor(generatedPersona.length * 0.75))}
                    </div>
                    
                    {/* Blurred remaining content */}
                    <div className="relative min-h-[120px]">
                      <div className="text-slate-700 filter blur-sm select-none">
                        {generatedPersona.substring(Math.floor(generatedPersona.length * 0.75))}
                      </div>
                      
                      {/* Signup Overlay - positioned lower and with better gradient */}
                      <div className="absolute inset-0 bg-gradient-to-t from-white/95 via-white/60 to-transparent flex items-end justify-center pb-4">
                        <div className="text-center space-y-3 max-w-sm animate-fade-in">
                          <div className="flex items-center justify-center gap-2 text-purple-600">
                            <Lock className="w-4 h-4" />
                            <span className="font-medium text-sm">Complete Profile to View Full Persona</span>
                          </div>
                          <Button 
                            onClick={onCompleteProfile}
                            className="w-full bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white font-medium transition-all duration-200 hover-scale"
                          >
                            <Eye className="w-4 h-4 mr-2" />
                            Complete Your Profile
                          </Button>
                          <p className="text-xs text-slate-600">
                            Sign up to unlock your full AI persona and create your professional profile
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
          
          {/* Action buttons - only show if no persona generated */}
          {!generatedPersona && (
            <div className="flex gap-3 justify-end">
              <Button variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button 
                onClick={handleGeneratePersona}
                disabled={isGenerating || !name.trim() || !linkType}
                className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
              >
                {isGenerating ? (
                  <>
                    <Sparkles className="w-4 h-4 mr-2 animate-spin" />
                    Generating...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 mr-2" />
                    Generate AI Persona
                  </>
                )}
              </Button>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};
