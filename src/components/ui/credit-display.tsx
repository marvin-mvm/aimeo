
import React from "react";
import { Coins, Clock, AlertCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { UserCredits } from "@/hooks/useCredits";

interface CreditDisplayProps {
  credits: UserCredits | null;
  loading?: boolean;
  variant?: 'default' | 'compact';
  showTooltip?: boolean;
}

export const CreditDisplay = React.forwardRef<HTMLDivElement, CreditDisplayProps>(({ 
  credits, 
  loading = false, 
  variant = 'default',
  showTooltip = true 
}, ref) => {
  if (loading) {
    return (
      <Badge variant="outline" className="animate-pulse">
        <Coins className="w-3 h-3 mr-1" />
        <span className="w-6 h-3 bg-muted rounded"></span>
      </Badge>
    );
  }

  if (!credits) {
    return (
      <Badge variant="outline" className="opacity-50">
        <AlertCircle className="w-3 h-3 mr-1" />
        <span className="text-xs">--</span>
      </Badge>
    );
  }

  const resetDate = new Date(credits.credits_reset_date).toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric'
  });

  const hasAdditionalCredits = credits.additional_credits_total > 0;
  const tierDisplayName = credits.tier === 'starter' ? 'Starter' : credits.tier === 'paid' ? 'Pro' : 'Free';

  const creditContent = (
    <Badge 
      variant={credits.credits_remaining <= 2 ? "destructive" : "outline"}
      className="flex items-center gap-1"
    >
      <Coins className="w-3 h-3" />
      {variant === 'compact' ? (
        <span className="font-medium">{credits.credits_remaining}</span>
      ) : (
        <span className="font-medium">
          {credits.credits_remaining}/{credits.total_credits}
        </span>
      )}
      {hasAdditionalCredits && (
        <span className="text-xs text-primary ml-1">{tierDisplayName}</span>
      )}
    </Badge>
  );

  if (!showTooltip) {
    return creditContent;
  }

  return (
    <TooltipProvider>
      <Tooltip>
        <TooltipTrigger asChild>
          {creditContent}
        </TooltipTrigger>
        <TooltipContent>
          <div className="text-sm space-y-2">
            <div className="font-medium">
              {credits.credits_remaining} of {credits.total_credits} credits remaining
            </div>
            
            {hasAdditionalCredits && (
              <div className="space-y-1 border-t pt-2">
                <div className="text-xs font-medium text-muted-foreground">Credit Breakdown:</div>
                <div className="text-xs">
                  Base: {credits.base_credits_remaining}/{credits.base_credits_total}
                </div>
                <div className="text-xs">
                  {tierDisplayName}: {credits.additional_credits_remaining}/{credits.additional_credits_total}
                </div>
              </div>
            )}
            
            <div className="text-muted-foreground flex items-center gap-1">
              <Clock className="w-3 h-3" />
              Resets on {resetDate}
            </div>
            <div className="text-xs text-muted-foreground">
              Credits are used for AI features and searches
            </div>
          </div>
        </TooltipContent>
      </Tooltip>
    </TooltipProvider>
  );
});

CreditDisplay.displayName = "CreditDisplay";
