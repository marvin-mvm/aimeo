import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { useNavigate } from "react-router-dom";
import { UserPlus, Zap } from "lucide-react";

interface GuestLimitReachedDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const GuestLimitReachedDialog = ({ open, onOpenChange }: GuestLimitReachedDialogProps) => {
  const navigate = useNavigate();

  const handleSignUp = () => {
    onOpenChange(false);
    navigate("/auth");
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <Zap className="w-5 h-5 text-primary" />
            </div>
            <div>
              <DialogTitle>Daily Search Limit Reached</DialogTitle>
              <DialogDescription>
                You've used all 5 of your daily searches as a guest user.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>
        
        <div className="space-y-4">
          <div className="bg-muted/50 p-4 rounded-lg">
            <h4 className="font-medium mb-2">Get More with a Free Account</h4>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>• 50 searches per month</li>
              <li>• Save conversation history</li>
              <li>• Access to advanced features</li>
              <li>• Priority support</li>
            </ul>
          </div>
          
          <div className="flex flex-col gap-2">
            <Button onClick={handleSignUp} className="w-full">
              <UserPlus className="w-4 h-4 mr-2" />
              Sign Up for Free
            </Button>
            <Button 
              variant="outline" 
              onClick={() => onOpenChange(false)}
              className="w-full"
            >
              Continue Tomorrow
            </Button>
          </div>
          
          <p className="text-xs text-muted-foreground text-center">
            Your search limit resets every day at midnight
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
};