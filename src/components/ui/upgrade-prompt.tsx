import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Crown, ArrowRight } from "lucide-react";
import { useTierContext } from "@/contexts/TierContext";
import { tierLogger } from "@/utils/tierLogger";

interface UpgradePromptProps {
  reason: string;
  compact?: boolean;
  className?: string;
}

export const UpgradePrompt = ({ reason, compact = false, className = "" }: UpgradePromptProps) => {
  const { credits, loading, isStarterUser, isInitialized } = useTierContext();
  
  // Debug logging
  console.log('UpgradePrompt Debug:', {
    tier: credits?.tier,
    isStarterUser,
    loading,
    isInitialized,
    compact,
    reason: reason?.substring(0, 50) + '...'
  });
  
  // CRITICAL FIX: Don't show upgrade prompts until tier status is confirmed
  // This prevents showing prompts to paid users during initial loading
  if (!isInitialized) {
    console.log('UpgradePrompt: Waiting for tier initialization');
    tierLogger.trackUpgradePromptSuppressed('waiting_for_initialization', credits?.tier || 'unknown');
    return null;
  }
  
  // Don't show upgrade prompts for Starter users since they're already at the highest tier
  if (isStarterUser) {
    console.log('UpgradePrompt: Hiding prompt for Starter user');
    tierLogger.trackUpgradePromptSuppressed('already_starter_user', 'starter');
    return null;
  }
  
  // Check for recently upgraded users (suppress prompts temporarily)
  const recentlyUpgraded = sessionStorage.getItem('freshLogin') === 'true';
  if (recentlyUpgraded && credits?.tier === 'starter') {
    console.log('UpgradePrompt: Recently upgraded user, suppressing prompt');
    tierLogger.trackUpgradePromptSuppressed('recently_upgraded', 'starter');
    sessionStorage.removeItem('freshLogin'); // Clear flag after check
    return null;
  }

  // Log that we're showing the upgrade prompt
  tierLogger.trackUpgradePromptShown(reason, credits?.tier || 'unknown');
  
  const handleUpgrade = () => {
    window.open('/billing', '_blank');
  };

  if (compact) {
    return (
      <div className={`flex items-center justify-between p-3 bg-gradient-to-r from-primary/10 to-primary/5 border border-primary/20 rounded-lg ${className}`}>
        <div className="flex items-center gap-2">
          <Crown className="h-4 w-4 text-primary" />
          <span className="text-sm text-muted-foreground">{reason}</span>
        </div>
        <Button 
          size="sm" 
          variant="outline" 
          onClick={handleUpgrade}
          className="border-primary text-primary hover:bg-primary hover:text-primary-foreground"
        >
          Upgrade
          <ArrowRight className="h-3 w-3 ml-1" />
        </Button>
      </div>
    );
  }

  return (
    <Card className={`border-primary/20 bg-gradient-to-br from-primary/5 to-primary/10 ${className}`}>
      <CardContent className="p-6 text-center">
        <div className="flex justify-center mb-4">
          <div className="p-3 rounded-full bg-primary/10">
            <Crown className="h-8 w-8 text-primary" />
          </div>
        </div>
        <h3 className="text-lg font-semibold mb-2">Upgrade to Starter</h3>
        <p className="text-muted-foreground mb-4">{reason}</p>
        <Button 
          onClick={handleUpgrade}
          className="bg-primary hover:bg-primary/90"
        >
          Upgrade Now
          <ArrowRight className="h-4 w-4 ml-2" />
        </Button>
      </CardContent>
    </Card>
  );
};