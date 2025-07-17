
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle, CheckCircle, Clock, ExternalLink, Copy } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

interface VerificationInstructionsProps {
  status: string;
  code?: string;
  platform: string;
}

export const VerificationInstructions = ({ status, code, platform }: VerificationInstructionsProps) => {
  const { toast } = useToast();

  console.log('VerificationInstructions render:', {
    linkId: Math.random().toString(36).substring(7),
    status,
    hasCode: !!code,
    code,
    platform
  });

  const copyCode = () => {
    if (code) {
      navigator.clipboard.writeText(code);
      toast({
        title: "Code Copied!",
        description: "Verification code copied to clipboard",
      });
    }
  };

  const showCodeInstructions = status === 'code_generated' && code;
  const showPendingMessage = status === 'pending';
  const showFailedMessage = status === 'failed';

  console.log('Should show instructions?', {
    showCodeInstructions,
    showPendingMessage,
    showFailedMessage,
    hasCode: !!code,
    status
  });

  if (showCodeInstructions) {
    return (
      <div className="space-y-4">
        <Alert>
          <CheckCircle className="h-4 w-4" />
          <AlertDescription>
            <div className="space-y-3">
              <p className="font-medium">Verification code generated successfully!</p>
              
              <div className="bg-gray-50 p-3 rounded-lg border">
                <div className="flex items-center justify-between">
                  <code className="text-sm font-mono bg-white px-2 py-1 rounded border">
                    {code}
                  </code>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={copyCode}
                    className="ml-2"
                  >
                    <Copy className="w-3 h-3 mr-1" />
                    Copy
                  </Button>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-sm font-medium">Next steps:</p>
                <ol className="text-sm space-y-1 list-decimal list-inside text-gray-600">
                  <li>Copy the verification code above</li>
                  <li>Go to your Facebook profile or create a public post</li>
                  <li>Add the code as a comment on your post</li>
                  <li>Make sure your post is set to "Public" visibility</li>
                  <li>Return here and paste the post URL to verify</li>
                </ol>
              </div>

              <Alert className="bg-amber-50 border-amber-200">
                <AlertCircle className="h-4 w-4 text-amber-600" />
                <AlertDescription className="text-amber-800">
                  <strong>Important:</strong> Due to Facebook's security measures, automated verification may not always work. 
                  If verification fails, please contact support with your verification code for manual review.
                </AlertDescription>
              </Alert>
            </div>
          </AlertDescription>
        </Alert>
      </div>
    );
  }

  if (showPendingMessage) {
    return (
      <Alert className="bg-blue-50 border-blue-200">
        <Clock className="h-4 w-4 text-blue-600" />
        <AlertDescription className="text-blue-800">
          <div className="space-y-2">
            <p className="font-medium">Verification in progress...</p>
            <p className="text-sm">
              We're checking your Facebook post for the verification code. This may take a few minutes.
              Please keep this page open and wait for the result.
            </p>
          </div>
        </AlertDescription>
      </Alert>
    );
  }

  if (showFailedMessage) {
    return (
      <Alert variant="destructive" className="bg-red-50 border-red-200">
        <AlertCircle className="h-4 w-4" />
        <AlertDescription>
          <div className="space-y-3">
            <p className="font-medium">Verification failed</p>
            <p className="text-sm">
              We couldn't automatically verify your Facebook profile due to Facebook's security measures.
            </p>
            
            <div className="space-y-2">
              <p className="text-sm font-medium">Alternative options:</p>
              <ul className="text-sm space-y-1 list-disc list-inside text-gray-600">
                <li>Try verifying again with a different public post</li>
                <li>Ensure your post visibility is set to "Public"</li>
                <li>Contact support for manual verification with your code: <code className="bg-white px-1 rounded text-xs">{code}</code></li>
              </ul>
            </div>

            <div className="pt-2">
              <Button
                variant="outline"
                size="sm"
                onClick={() => window.open('https://www.facebook.com/help/contact', '_blank')}
              >
                <ExternalLink className="w-3 h-3 mr-1" />
                Contact Support
              </Button>
            </div>
          </div>
        </AlertDescription>
      </Alert>
    );
  }

  console.log('Not showing any instructions');
  return null;
};
