import { Alert, AlertDescription } from "@/components/ui/alert";
import { Button } from "@/components/ui/button";
import { AlertTriangle, Bot, Settings } from "lucide-react";
import { useChatbotCredits } from "@/hooks/useChatbotCredits";
import { useNavigate } from "react-router-dom";

export const ChatbotCreditNotification = () => {
  const { allocation, loading } = useChatbotCredits();
  const navigate = useNavigate();

  if (loading || !allocation) return null;

  const remainingCredits = allocation.remaining_credits;
  const allocatedCredits = allocation.allocated_credits;
  const isLowCredits = remainingCredits <= 2 && remainingCredits > 0;
  const isOutOfCredits = remainingCredits === 0 && allocatedCredits > 0;
  const shouldShowNotification = isLowCredits || isOutOfCredits;

  if (!shouldShowNotification) return null;

  const handleManageCredits = () => {
    navigate("/credits");
  };

  return (
    <Alert className={`${isOutOfCredits ? 'border-destructive/50 bg-destructive/10' : 'border-amber-500/50 bg-amber-50'} mb-4`}>
      <div className="flex items-start gap-3">
        <div className="flex items-center gap-2">
          {isOutOfCredits ? (
            <AlertTriangle className="h-4 w-4 text-destructive" />
          ) : (
            <AlertTriangle className="h-4 w-4 text-amber-600" />
          )}
          <Bot className="h-4 w-4 text-violet-600" />
        </div>
        <div className="flex-1">
          <AlertDescription className={`${isOutOfCredits ? 'text-destructive' : 'text-amber-800'}`}>
            {isOutOfCredits ? (
              <span className="font-medium">Your chatbot is out of credits!</span>
            ) : (
              <span className="font-medium">Low chatbot credits warning!</span>
            )}
            {" "}
            {isOutOfCredits 
              ? "Your personal chatbot is currently inactive. Allocate more credits to reactivate it."
              : `You have ${remainingCredits} chatbot credit${remainingCredits === 1 ? '' : 's'} remaining.`
            }
          </AlertDescription>
        </div>
        <Button
          onClick={handleManageCredits}
          size="sm"
          variant={isOutOfCredits ? "destructive" : "default"}
          className="flex items-center gap-2"
        >
          <Settings className="h-3 w-3" />
          Manage Credits
        </Button>
      </div>
    </Alert>
  );
};