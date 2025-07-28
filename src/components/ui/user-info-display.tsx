import React from "react";
import { Coins } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { UserCredits } from "@/hooks/useCredits";

interface UserInfoDisplayProps {
  credits: UserCredits | null;
  loading?: boolean;
  variant?: 'default' | 'compact';
}

export const UserInfoDisplay = React.forwardRef<HTMLDivElement, UserInfoDisplayProps>(({ 
  credits, 
  loading = false, 
  variant = 'default'
}, ref) => {
  if (loading) {
    return (
      <div ref={ref} className="flex items-center gap-2">
        <Badge variant="outline" className="animate-pulse">
          <Coins className="w-3 h-3 mr-1" />
          <span className="w-8 h-3 bg-muted rounded"></span>
        </Badge>
      </div>
    );
  }

  if (!credits) {
    return null;
  }

  const tierDisplayName = credits.tier === 'starter' ? 'Starter' : 'Free';

  return (
    <div ref={ref} className="flex items-center">
      <Badge 
        variant={credits.credits_remaining <= 2 ? "destructive" : "outline"}
        className="flex items-center gap-1"
      >
        <Coins className="w-3 h-3" />
        <span className="font-medium">{credits.credits_remaining}</span>
        <span className="text-xs">{tierDisplayName}</span>
      </Badge>
    </div>
  );
});

UserInfoDisplay.displayName = "UserInfoDisplay";