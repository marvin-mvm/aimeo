import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Slider } from '@/components/ui/slider';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Badge } from '@/components/ui/badge';
import { Bot, Calendar, Zap, Info } from 'lucide-react';
import { useChatbotCredits } from '@/hooks/useChatbotCredits';
import { useCredits } from '@/hooks/useCredits';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';

export const ChatbotCreditAllocation = () => {
  const { allocation, loading, updating, updateAllocation, getResetDateFormatted, getDaysUntilReset } = useChatbotCredits();
  const { credits } = useCredits();
  const [pendingAllocation, setPendingAllocation] = useState<number>(0);

  // Initialize pending allocation when allocation loads
  useState(() => {
    if (allocation && pendingAllocation === 0) {
      setPendingAllocation(allocation.allocated_credits);
    }
  });

  const handleSliderChange = (value: number[]) => {
    setPendingAllocation(value[0]);
  };

  const handleInputChange = (value: string) => {
    const numValue = parseInt(value) || 0;
    const maxCredits = credits?.credits_remaining || 0;
    setPendingAllocation(Math.min(Math.max(0, numValue), maxCredits));
  };

  const handleUpdateAllocation = async () => {
    const success = await updateAllocation(pendingAllocation);
    if (success) {
      // No need to update pendingAllocation since it will be updated from the response
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Bot className="h-5 w-5" />
            Personal Chatbot Credits
          </CardTitle>
          <CardDescription>
            Allocate credits for visitors to chat with your AI persona
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          <Skeleton className="h-4 w-full" />
          <Skeleton className="h-8 w-full" />
          <Skeleton className="h-10 w-32" />
        </CardContent>
      </Card>
    );
  }

  const maxCredits = credits?.credits_remaining || 0;
  const hasChanges = allocation ? pendingAllocation !== allocation.allocated_credits : pendingAllocation > 0;

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Bot className="h-5 w-5 text-primary" />
          Personal Chatbot Credits
        </CardTitle>
        <CardDescription>
          Allocate credits for visitors to chat with your AI persona on your profile page
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Current Status */}
        {allocation && (
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-1">
              <Label className="text-xs font-medium text-muted-foreground">Allocated</Label>
              <div className="flex items-center gap-2">
                <Zap className="h-4 w-4 text-primary" />
                <span className="font-medium">{allocation.allocated_credits} credits</span>
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs font-medium text-muted-foreground">Remaining</Label>
              <div className="flex items-center gap-2">
                <Badge variant={allocation.remaining_credits > 0 ? "default" : "secondary"}>
                  {allocation.remaining_credits} left
                </Badge>
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs font-medium text-muted-foreground">Used this month</Label>
              <span className="font-medium">{allocation.consumed_credits} credits</span>
            </div>
            <div className="space-y-1">
              <Label className="text-xs font-medium text-muted-foreground">Resets in</Label>
              <div className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">{getDaysUntilReset()} days</span>
              </div>
            </div>
          </div>
        )}

        <Separator />

        {/* Allocation Controls */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <Label htmlFor="allocation-slider" className="font-medium">
              Credit Allocation
            </Label>
            <Badge variant="outline">
              Available: {maxCredits} credits
            </Badge>
          </div>

          {maxCredits > 0 ? (
            <>
              <div className="space-y-3">
                <Slider
                  id="allocation-slider"
                  min={0}
                  max={maxCredits}
                  step={1}
                  value={[pendingAllocation]}
                  onValueChange={handleSliderChange}
                  className="w-full"
                />
                <div className="flex items-center gap-2">
                  <Input
                    type="number"
                    min={0}
                    max={maxCredits}
                    value={pendingAllocation}
                    onChange={(e) => handleInputChange(e.target.value)}
                    className="w-24"
                  />
                  <span className="text-sm text-muted-foreground">credits</span>
                </div>
              </div>

              <Button 
                onClick={handleUpdateAllocation}
                disabled={!hasChanges || updating}
                className="w-full"
              >
                {updating ? "Updating..." : "Update Allocation"}
              </Button>
            </>
          ) : (
            <Alert>
              <Info className="h-4 w-4" />
              <AlertDescription>
                You don't have any credits available to allocate. Visit the billing section to upgrade your plan.
              </AlertDescription>
            </Alert>
          )}
        </div>

        <Separator />

        {/* Info */}
        <div className="text-xs text-muted-foreground space-y-1">
          <p>• Allocated credits are consumed when visitors chat with your AI persona</p>
          <p>• Each message costs 1 credit from your allocated amount</p>
          <p>• Unused allocated credits remain in your main balance</p>
          <p>• Allocation resets monthly on {getResetDateFormatted()}</p>
        </div>
      </CardContent>
    </Card>
  );
};