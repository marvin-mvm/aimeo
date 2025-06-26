
import { Info, Clock, AlertTriangle, Copy, Check } from "lucide-react";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { SocialLink } from "@/types/profile";

interface VerificationInstructionsProps {
  link: SocialLink;
  onUpdate?: (field: keyof SocialLink, value: string) => void;
}

export const VerificationInstructions = ({ link, onUpdate }: VerificationInstructionsProps) => {
  const [copied, setCopied] = useState(false);
  const { toast } = useToast();
  
  const showCodeInstructions = link.verification_status === 'code_generated' && link.verification_code;
  const showPendingMessage = link.verification_status === 'pending';
  const showFailedMessage = link.verification_status === 'failed';

  const copyToClipboard = async (text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
      toast({
        title: "Copied!",
        description: "Verification code copied to clipboard",
      });
    } catch (err) {
      toast({
        title: "Copy failed",
        description: "Please manually copy the code",
        variant: "destructive"
      });
    }
  };

  if (!showCodeInstructions && !showPendingMessage && !showFailedMessage) {
    return null;
  }

  if (showCodeInstructions) {
    return (
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 space-y-4">
        <div className="flex items-start space-x-2">
          <Info className="w-5 h-5 text-blue-600 mt-0.5 flex-shrink-0" />
          <div className="flex-1">
            <p className="text-blue-800 font-medium mb-3">Complete verification in 2 steps:</p>
            
            {/* Step 1: Copy and use verification code */}
            <div className="space-y-2 mb-4">
              <p className="text-blue-700 text-sm font-medium">
                1. Copy this code and add it as a comment on any public Facebook post:
              </p>
              <div className="flex items-center space-x-2">
                <code className="bg-white px-3 py-2 rounded font-mono text-sm flex-1 border">
                  {link.verification_code}
                </code>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => copyToClipboard(link.verification_code!)}
                  className="flex items-center space-x-1"
                >
                  {copied ? (
                    <Check className="w-4 h-4 text-green-600" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                  <span>{copied ? "Copied!" : "Copy"}</span>
                </Button>
              </div>
            </div>

            {/* Step 2: Instructions for post URL */}
            <div className="space-y-2">
              <p className="text-blue-700 text-sm font-medium">
                2. After adding the comment, paste the post URL above and click "Verify"
              </p>
              <p className="text-blue-600 text-xs">
                💡 Tip: Copy the URL of the Facebook post where you added the verification code comment
              </p>
            </div>

            <div className="flex items-center mt-3 text-blue-600 text-xs">
              <Clock className="w-3 h-3 mr-1" />
              <span>Code expires in 24 hours</span>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (showPendingMessage) {
    return (
      <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-sm">
        <div className="flex items-start space-x-2">
          <Loader className="w-4 h-4 text-yellow-600 mt-0.5 flex-shrink-0 animate-spin" />
          <div>
            <p className="text-yellow-800 font-medium">Verification in progress</p>
            <p className="text-yellow-700 mt-1">
              We're checking for your verification code. This may take a few minutes.
            </p>
          </div>
        </div>
      </div>
    );
  }

  if (showFailedMessage) {
    return (
      <div className="bg-red-50 border border-red-200 rounded-lg p-3 text-sm">
        <div className="flex items-start space-x-2">
          <AlertTriangle className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" />
          <div>
            <p className="text-red-800 font-medium">Verification failed</p>
            <p className="text-red-700 mt-1">
              We couldn't find the verification code. Please make sure:
            </p>
            <ul className="text-red-600 text-xs mt-2 ml-2 space-y-1">
              <li>• The code is added as a comment on your public Facebook post</li>
              <li>• Your post and profile are publicly visible</li>
              <li>• You're using the correct Facebook URLs</li>
              <li>• The code hasn't expired (24 hour limit)</li>
            </ul>
          </div>
        </div>
      </div>
    );
  }

  return null;
};
