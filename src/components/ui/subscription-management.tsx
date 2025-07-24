import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { UserCredits } from "@/hooks/useCredits";
import { Settings, Calendar, CreditCard, AlertTriangle, ExternalLink } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";

interface SubscriptionManagementProps {
  credits: UserCredits | null;
}

export const SubscriptionManagement: React.FC<SubscriptionManagementProps> = ({ credits }) => {
  const { toast } = useToast();
  
  if (!credits || credits.tier === 'free') {
    return null;
  }

  const isActiveSubscription = credits.subscription_status === 'active';
  const tierDisplayName = credits.tier === 'starter' ? 'Starter' : credits.tier === 'paid' ? 'Pro' : 'Free';
  
  const additionalResetDate = credits.additional_credits_reset_date 
    ? new Date(credits.additional_credits_reset_date).toLocaleDateString('en-US', {
        month: 'long',
        day: 'numeric',
        year: 'numeric'
      })
    : null;

  const handleManageSubscription = async () => {
    try {
      // PayPal customer portal URL - this would typically be provided by PayPal API
      // For now, redirect to PayPal account management
      const paypalManageUrl = 'https://www.paypal.com/myaccount/autopay/';
      window.open(paypalManageUrl, '_blank');
      
      toast({
        title: "Redirecting to PayPal",
        description: "You'll be taken to PayPal to manage your subscription.",
      });
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to open subscription management. Please visit PayPal directly.",
        variant: "destructive",
      });
    }
  };

  const handleCancelSubscription = async () => {
    if (!credits.paypal_subscription_id) {
      toast({
        title: "Error",
        description: "No subscription ID found. Please contact support.",
        variant: "destructive",
      });
      return;
    }

    try {
      const { error } = await supabase.functions.invoke('cancel-paypal-subscription', {
        body: { subscriptionId: credits.paypal_subscription_id }
      });

      if (error) throw error;

      toast({
        title: "Subscription Cancelled",
        description: "Your subscription has been cancelled. You'll continue to have access until the end of your current billing period.",
      });

      // Refresh the page to update the subscription status
      window.location.reload();
    } catch (error) {
      console.error('Cancel subscription error:', error);
      toast({
        title: "Error",
        description: "Failed to cancel subscription. Please try again or contact support.",
        variant: "destructive",
      });
    }
  };

  return (
    <Card className="border-2 border-primary/20">
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span className="flex items-center gap-2">
            <Settings className="h-5 w-5 text-primary" />
            Subscription Management
          </span>
          <Badge 
            variant={isActiveSubscription ? "default" : "destructive"}
            className={isActiveSubscription ? "bg-green-100 text-green-800" : ""}
          >
            {isActiveSubscription ? 'Active' : 'Inactive'}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Current Subscription Info */}
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Current Plan</span>
            <span className="text-sm text-muted-foreground">{tierDisplayName} Tier</span>
          </div>
          
          {additionalResetDate && (
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium flex items-center gap-1">
                <Calendar className="h-4 w-4" />
                Next Billing Date
              </span>
              <span className="text-sm text-muted-foreground">{additionalResetDate}</span>
            </div>
          )}

          {credits.additional_credits_total > 0 && (
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">Subscription Credits</span>
              <span className="text-sm text-muted-foreground">
                {credits.additional_credits_remaining}/{credits.additional_credits_total} remaining
              </span>
            </div>
          )}
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col sm:flex-row gap-3">
          <Button 
            variant="outline" 
            className="flex-1 flex items-center gap-2"
            onClick={handleManageSubscription}
          >
            <ExternalLink className="h-4 w-4" />
            Manage at PayPal
          </Button>
          
          {isActiveSubscription && (
            <Button 
              variant="outline" 
              className="flex-1 flex items-center gap-2 border-destructive text-destructive hover:bg-destructive hover:text-destructive-foreground"
              onClick={handleCancelSubscription}
            >
              <AlertTriangle className="h-4 w-4" />
              Cancel Subscription
            </Button>
          )}
        </div>

        {/* Warning for inactive subscriptions */}
        {!isActiveSubscription && credits.tier !== 'free' && (
          <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg">
            <div className="flex items-start space-x-2">
              <AlertTriangle className="h-4 w-4 text-amber-600 mt-0.5" />
              <div className="text-sm">
                <p className="text-amber-800 font-medium">Subscription Issue</p>
                <p className="text-amber-700">
                  Your subscription appears to be inactive. Please check your payment method or contact support.
                </p>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
};