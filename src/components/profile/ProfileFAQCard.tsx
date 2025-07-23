
import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Edit2, Save, X } from "lucide-react";
import { ProfileData } from "@/types/profile";
import { useTierRestrictions } from "@/hooks/useTierRestrictions";
import { UpgradePrompt } from "@/components/ui/upgrade-prompt";

interface ProfileFAQCardProps {
  profile: ProfileData;
  onUpdate: (updates: Partial<ProfileData>) => void;
  isProfileSaved: boolean;
}

export const ProfileFAQCard = ({ profile, onUpdate, isProfileSaved }: ProfileFAQCardProps) => {
  const [isEditing, setIsEditing] = useState(false);
  const [faqText, setFaqText] = useState((profile as any).faq || '');
  const { getFAQRestriction } = useTierRestrictions(profile);
  
  const characterLimit = 1500;
  const remainingChars = characterLimit - faqText.length;

  const handleSave = () => {
    const restriction = getFAQRestriction();
    if (!restriction.isAllowed) return;
    
    onUpdate({ faq: faqText } as any);
    setIsEditing(false);
  };

  const handleCancel = () => {
    setFaqText((profile as any).faq || '');
    setIsEditing(false);
  };

  const handleTextChange = (value: string) => {
    if (value.length <= characterLimit) {
      setFaqText(value);
    }
  };

  const handleEditClick = () => {
    const restriction = getFAQRestriction();
    if (!restriction.isAllowed) return;
    setIsEditing(true);
  };

  return (
    <Card className="w-full h-[600px] overflow-hidden bg-white border border-slate-200 shadow-lg">
      <CardHeader className="bg-gradient-to-r from-slate-50 to-blue-50 border-b border-slate-200">
        <div className="flex items-center justify-between">
          <div className="flex flex-col gap-1">
            <CardTitle className="text-xl font-bold text-slate-800 flex items-center gap-2">
              My FAQ
            </CardTitle>
            <div className="text-xs text-slate-500">
              {faqText.length}/1500 characters
            </div>
          </div>
          {!isEditing ? (
            (() => {
              const restriction = getFAQRestriction();
              if (!restriction.isAllowed) {
                return <UpgradePrompt reason={restriction.upgradeReason} compact />;
              }
              
              return (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleEditClick}
                  className="text-slate-600 hover:text-slate-800"
                >
                  <Edit2 className="h-4 w-4" />
                </Button>
              );
            })()
          ) : (
            <div className="flex gap-2">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleCancel}
                className="text-slate-600 hover:text-slate-800"
              >
                <X className="h-4 w-4" />
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleSave}
                className="text-blue-600 hover:text-blue-800"
              >
                <Save className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>
      </CardHeader>
      
      <CardContent className="p-6 h-full flex flex-col">
        {isEditing ? (
          <div className="flex flex-col h-full">
            <Textarea
              value={faqText}
              onChange={(e) => handleTextChange(e.target.value)}
              placeholder="Add your frequently asked questions and answers here..."
              className="flex-1 resize-none border-slate-200 focus:border-blue-300 focus:ring-blue-100"
            />
            <div className="flex justify-between items-center mt-2 text-sm">
              <span className={`${remainingChars < 0 ? 'text-red-500' : 'text-slate-500'}`}>
                {remainingChars} characters remaining
              </span>
              <span className="text-xs text-slate-400">
                {faqText.length} / {characterLimit}
              </span>
            </div>
          </div>
        ) : (
          <div className="flex-1 overflow-y-auto">
            {(profile as any).faq ? (
              <div className="prose prose-sm max-w-none text-slate-700 leading-relaxed">
                <pre className="whitespace-pre-wrap font-sans text-sm">
                  {(profile as any).faq}
                </pre>
              </div>
            ) : (
              <div className="flex items-center justify-center h-full text-slate-400">
                <div className="text-center">
                  <p className="text-lg mb-2">No FAQ added yet</p>
                  <p className="text-sm">Click the edit button to add your frequently asked questions</p>
                </div>
              </div>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
};
