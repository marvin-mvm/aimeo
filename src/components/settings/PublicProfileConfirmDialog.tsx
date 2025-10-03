import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { AlertTriangle } from "lucide-react";

interface PublicProfileConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
}

export const PublicProfileConfirmDialog = ({
  open,
  onOpenChange,
  onConfirm,
}: PublicProfileConfirmDialogProps) => {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <AlertDialogHeader>
          <AlertDialogTitle className="flex items-center gap-2 text-destructive">
            <AlertTriangle className="h-5 w-5" />
            Make Profile Public - Important Risk Acknowledgment
          </AlertDialogTitle>
          <AlertDialogDescription asChild>
            <div className="space-y-4 text-left">
              <p className="font-semibold text-foreground">
                By making your profile public, you explicitly acknowledge and accept the following risks:
              </p>

              <div className="bg-destructive/10 border border-destructive rounded-lg p-4">
                <h4 className="font-semibold text-destructive mb-2">⚠️ Data Exposure Risks:</h4>
                <ul className="list-disc pl-5 space-y-2 text-sm">
                  <li><strong>Data Mining & Web Scraping:</strong> Your information will be freely available for automated collection by third parties</li>
                  <li><strong>AI/LLM Training:</strong> Your data may be used to train artificial intelligence and machine learning models without compensation</li>
                  <li><strong>Public API Access:</strong> Anyone can access your profile data through our public API without authentication</li>
                  <li><strong>Search Engine Indexing:</strong> Your profile will appear in search results and be permanently cached</li>
                </ul>
              </div>

              <div className="bg-yellow-50 border border-yellow-300 rounded-lg p-4">
                <h4 className="font-semibold text-yellow-800 mb-2">🚨 Security & Safety Risks:</h4>
                <ul className="list-disc pl-5 space-y-2 text-sm text-yellow-900">
                  <li><strong>Social Engineering:</strong> Scammers may use your information to manipulate you or others</li>
                  <li><strong>Identity Theft & Impersonation:</strong> Others may pretend to be you using your public information</li>
                  <li><strong>Stalking & Harassment:</strong> Your information could be used to track or harass you</li>
                  <li><strong>Phishing Attacks:</strong> Targeted scams based on your public data</li>
                  <li><strong>Privacy Violations:</strong> Unauthorized use of your personal information</li>
                </ul>
              </div>

              <div className="bg-red-50 border border-red-300 rounded-lg p-4">
                <h4 className="font-semibold text-red-800 mb-2">❌ Zero Liability:</h4>
                <p className="text-sm text-red-900 font-semibold">
                  aimeo.ai and its operators bear <span className="underline">NO LIABILITY</span> for any harm, 
                  financial loss, reputational damage, or security incidents resulting from making your profile public. 
                  You assume all risks.
                </p>
              </div>

              <div className="border-t pt-4">
                <p className="text-sm font-semibold text-foreground">
                  Once public data is scraped by third parties, it cannot be fully removed even if you later make your profile private.
                </p>
              </div>

              <div className="bg-blue-50 border border-blue-300 rounded-lg p-4">
                <p className="text-sm text-blue-900">
                  <strong>✓ I understand</strong> that my profile information will be publicly accessible for data mining, 
                  AI training, and third-party use, and I accept all associated risks including potential scams, 
                  impersonation, and harassment.
                </p>
              </div>
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel - Keep Private</AlertDialogCancel>
          <AlertDialogAction 
            onClick={onConfirm}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            I Accept All Risks - Make Public
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
