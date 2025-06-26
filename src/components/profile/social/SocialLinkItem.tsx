
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { X } from "lucide-react";
import { SocialLink } from "@/types/profile";
import { VerificationStatus } from "./VerificationStatus";
import { VerificationInstructions } from "./VerificationInstructions";

const SOCIAL_PLATFORMS = [
  'Facebook', 'Instagram', 'LinkedIn', 'YouTube', 'TikTok', 'Twitter/X', 'Discord', 'Telegram', 'WhatsApp', 'Snapchat'
];

interface SocialLinkItemProps {
  link: SocialLink;
  isGenerating: boolean;
  isVerifying: boolean;
  onUpdate: (field: keyof SocialLink, value: string) => void;
  onRemove: () => void;
  onGenerateCode: () => void;
  onVerify: () => void;
}

export const SocialLinkItem = ({ 
  link, 
  isGenerating,
  isVerifying, 
  onUpdate, 
  onRemove, 
  onGenerateCode,
  onVerify 
}: SocialLinkItemProps) => {
  const isFacebook = link.platform === 'Facebook';
  const showPostUrlInput = isFacebook && link.verification_code;
  
  return (
    <div className="space-y-3">
      <div className="flex items-center space-x-2">
        <select
          value={link.platform}
          onChange={(e) => onUpdate('platform', e.target.value)}
          className="px-3 py-2 border rounded-md min-w-[120px]"
        >
          <option value="">Select Platform</option>
          {SOCIAL_PLATFORMS.map(platform => (
            <option key={platform} value={platform}>{platform}</option>
          ))}
        </select>
        <Input
          value={link.url}
          onChange={(e) => onUpdate('url', e.target.value)}
          placeholder={isFacebook ? "https://facebook.com/yourprofile" : "https://platform.com/yourprofile"}
          className="flex-1"
        />
        <Button
          variant="outline"
          size="icon"
          onClick={onRemove}
        >
          <X className="w-4 h-4" />
        </Button>
      </div>

      {showPostUrlInput && (
        <div className="space-y-2">
          <label className="text-sm font-medium text-gray-700">
            Post URL (where you added the verification code comment)
          </label>
          <Input
            value={link.post_url || ''}
            onChange={(e) => onUpdate('post_url', e.target.value)}
            placeholder="https://facebook.com/yourpost"
            className="w-full"
          />
        </div>
      )}
      
      <VerificationStatus
        link={link}
        isGenerating={isGenerating}
        isVerifying={isVerifying}
        onGenerateCode={onGenerateCode}
        onVerify={onVerify}
      />

      <VerificationInstructions 
        link={link} 
        onUpdate={onUpdate}
      />
    </div>
  );
};
