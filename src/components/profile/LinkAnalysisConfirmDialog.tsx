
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

interface LinkAnalysisConfirmDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  linkUrl: string;
}

export const LinkAnalysisConfirmDialog = ({ 
  open, 
  onOpenChange, 
  onConfirm, 
  linkUrl 
}: LinkAnalysisConfirmDialogProps) => {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Confirm Link Analysis</AlertDialogTitle>
          <AlertDialogDescription className="space-y-3">
            <p>
              By proceeding, you confirm that you allow Aimeo.ai to access and analyze the public data from the link you provided:
            </p>
            <div className="bg-gray-50 p-3 rounded-md">
              <p className="font-medium text-sm break-all">{linkUrl}</p>
            </div>
            <p className="text-sm">
              This may involve scraping public profile information for verification purposes and persona creation.
            </p>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm}>
            Confirm
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
