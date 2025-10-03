import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Separator } from '@/components/ui/separator';
import { Bot, Zap, Info, AlertCircle, RefreshCw } from 'lucide-react';
import { useChatbotCredits } from '@/hooks/useChatbotCredits';
import { useCredits } from '@/hooks/useCredits';
import { Skeleton } from '@/components/ui/skeleton';
import { Alert, AlertDescription } from '@/components/ui/alert';

export const ChatbotCreditAllocation = () => {
  const { allocation, loading, updating, updateAllocation, refreshAllocation, getResetDateFormatted, getDaysUntilReset } = useChatbotCredits();
  const { credits, refreshCredits } = useCredits();
  const [inputValue, setInputValue] = useState<string>('');
  const [validationError, setValidationError] = useState<string>('');

  // Initialize input value when allocation loads
  useEffect(() => {
    if (allocation) {
      setInputValue(allocation.allocated_credits.toString());
    }
  }, [allocation?.allocated_credits]);

  const maxCredits = credits?.credits_remaining || 0;
  const maxAllowedAllocation = Math.floor(maxCredits * 0.9); // 90% limit

  const handleInputChange = (value: string) => {
    setInputValue(value);
    setValidationError('');

    const numValue = parseInt(value);
    
    if (isNaN(numValue) && value !== '') {
      setValidationError('Please enter a valid number');
      return;
    }

    if (value === '') {
      return;
    }

    if (numValue < 0) {
      setValidationError('Credits cannot be negative');
      return;
    }
    
    // Note: Server-side validation is primary, this is just UX hint
    if (numValue > maxAllowedAllocation) {
      setValidationError(`Maximum ${maxAllowedAllocation} credits (90% of your ${maxCredits} total credits)`);
      return;
    }
  };

  const handleSaveAllocation = async () => {
    const numValue = parseInt(inputValue) || 0;

    const success = await updateAllocation(numValue);
    if (success) {
      setValidationError('');
      // Refresh main credits - allocation response may include updated balance
      if (allocation?.main_balance_after !== undefined) {
        // Use the returned balance for instant UI update
        await refreshCredits();
      } else {
        // Fallback to separate fetch
        await refreshCredits();
      }
    }
  };

  // Compare against remaining_credits (not allocated_credits) so users can re-allocate after consumption
  const hasChanges = allocation ? inputValue !== allocation.remaining_credits.toString() : inputValue !== '0';
  const isValid = validationError === '';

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

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Bot className="h-5 w-5 text-primary" />
              Personal Chatbot Credits
            </CardTitle>
            <CardDescription>
              Allocate credits for visitors to chat with your AI persona on your profile page
            </CardDescription>
          </div>
          <Button 
            variant="outline" 
            size="sm"
            onClick={refreshAllocation}
            disabled={loading}
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Current Status */}
        {allocation && (
          <div className="grid grid-cols-2 gap-6">
            <div className="space-y-1">
              <Label className="text-xs font-medium text-muted-foreground">Available Now</Label>
              <div className="flex items-center gap-2">
                <Zap className="h-4 w-4 text-primary" />
                <span className="text-2xl font-bold">{allocation.remaining_credits}</span>
              </div>
            </div>
            <div className="space-y-1">
              <Label className="text-xs font-medium text-muted-foreground">This Month's Usage</Label>
              <div className="flex items-center gap-2">
                <span className="text-2xl font-bold">{allocation.monthly_usage || 0}</span>
                <span className="text-sm text-muted-foreground">used</span>
              </div>
            </div>
          </div>
        )}

        <Separator />

        {/* Allocation Controls */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label htmlFor="credit-allocation-input" className="font-medium text-base">
                Set Chatbot Credits
              </Label>
              <p className="text-xs text-muted-foreground mt-1">
                Enter the total credits to allocate (replaces current allocation)
              </p>
            </div>
          </div>

          {maxCredits > 0 ? (
            <>
              <Alert>
                <Info className="h-4 w-4" />
                <AlertDescription className="text-xs">
                  <strong>Your main balance:</strong> {maxCredits} credits
                  <br />
                  <strong>Maximum you can allocate:</strong> {maxAllowedAllocation} credits (90% limit)
                </AlertDescription>
              </Alert>

              <div className="space-y-3">
                <div className="flex items-start gap-3">
                  <div className="flex-1">
                    <Input
                      id="credit-allocation-input"
                      type="number"
                      min={0}
                      max={maxAllowedAllocation}
                      value={inputValue}
                      onChange={(e) => handleInputChange(e.target.value)}
                      placeholder="0"
                      className={`text-lg font-medium h-12 ${validationError ? 'border-destructive' : ''}`}
                    />
                    {validationError && (
                      <p className="text-xs text-destructive flex items-center gap-1 mt-1">
                        <AlertCircle className="h-3 w-3" />
                        {validationError}
                      </p>
                    )}
                  </div>
                  <Button 
                    onClick={handleSaveAllocation}
                    disabled={!hasChanges || !isValid || updating}
                    size="lg"
                    className="h-12 px-8"
                  >
                    {updating ? "Saving..." : "Save"}
                  </Button>
                </div>

                <div className="bg-muted/50 rounded-lg p-3 space-y-2">
                  <p className="text-xs font-medium text-foreground">How it works:</p>
                  <ul className="text-xs text-muted-foreground space-y-1 list-disc list-inside">
                    <li>Credits move from your main balance to your <strong>chatbot allocation</strong></li>
                    <li>Each visitor message costs <strong>1 credit</strong> from the allocation</li>
                    <li>Set to <strong>0</strong> to disable the chatbot</li>
                  </ul>
                </div>
              </div>
            </>
          ) : (
            <Alert>
              <Info className="h-4 w-4" />
              <AlertDescription>
                You don't have any credits available. Upgrade your plan to allocate credits for your personal chatbot.
              </AlertDescription>
            </Alert>
          )}
        </div>
      </CardContent>
    </Card>
  );
};