
import { Check, Loader, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SocialLink } from "@/types/profile";

interface VerificationStatusProps {
  link: SocialLink;
  isGenerating: boolean;
  isVerifying: boolean;
  onGenerateCode: () => void;
  onVerify: () => void;
}

export const VerificationStatus = ({ 
  link, 
  isGenerating, 
  isVerifying, 
  onGenerateCode, 
  onVerify 
}: VerificationStatusProps) => {
  const getVerificationIcon = (status?: string) => {
    switch (status) {
      case 'verified':
        return <Check className="w-4 h-4 text-green-500" />;
      case 'pending':
        return <Loader className="w-4 h-4 text-yellow-500 animate-spin" />;
      case 'failed':
        return <AlertCircle className="w-4 h-4 text-red-500" />;
      default:
        return null;
    }
  };

  const getVerificationText = (status?: string) => {
    switch (status) {
      case 'verified':
        return 'Verified';
      case 'pending':
        return 'Verification in progress...';
      case 'failed':
        return 'Failed - Try again';
      case 'code_generated':
        return 'Code generated - Add to post';
      default:
        return 'Unverified';
    }
  };

  const canGenerateCode = () => {
    return link.platform === 'Facebook' && 
           link.url && 
           !link.verification_code &&
           link.verification_status !== 'verified' &&
           !isGenerating &&
           !isVerifying;
  };

  const canVerify = () => {
    return link.platform === 'Facebook' && 
           link.verification_code && 
           link.post_url &&
           link.verification_status !== 'verified' &&
           !isGenerating &&
           !isVerifying;
  };

  return (
    <div className="flex items-center justify-between pl-2">
      <div className="flex items-center space-x-2 text-sm">
        {getVerificationIcon(link.verification_status)}
        <span className={`
          ${link.verification_status === 'verified' ? 'text-green-700' : 
            link.verification_status === 'pending' ? 'text-yellow-700' : 
            link.verification_status === 'failed' ? 'text-red-700' : 
            link.verification_status === 'code_generated' ? 'text-blue-700' : 'text-gray-500'}
        `}>
          {getVerificationText(link.verification_status)}
        </span>
      </div>
      
      <div className="flex space-x-2">
        {canGenerateCode() && (
          <Button
            variant="outline"
            size="sm"
            onClick={onGenerateCode}
            disabled={isGenerating}
            className="text-xs"
          >
            {isGenerating ? (
              <>
                <Loader className="w-3 h-3 mr-1 animate-spin" />
                Generating...
              </>
            ) : (
              'Generate Code'
            )}
          </Button>
        )}

        {canVerify() && (
          <Button
            variant="default"
            size="sm"
            onClick={onVerify}
            disabled={isVerifying}
            className="text-xs"
          >
            {isVerifying ? (
              <>
                <Loader className="w-3 h-3 mr-1 animate-spin" />
                Verifying...
              </>
            ) : (
              'Verify'
            )}
          </Button>
        )}
      </div>
    </div>
  );
};
