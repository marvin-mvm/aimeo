import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, CreditCard, Download, Star, CheckCircle, XCircle, Clock, RefreshCw } from "lucide-react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useCredits } from "@/hooks/useCredits";
import { SubscriptionManagement } from "@/components/ui/subscription-management";
import { PayPalButton } from "@/components/ui/paypal-button";
import { BillingHistory } from "@/components/billing/BillingHistory";
import { TierCardsWithLoading } from "@/components/billing/TierCardsWithLoading";
import { supabase } from "@/integrations/supabase/client";
import { useUserProfile } from "@/hooks/useUserProfile";
import Header from "@/components/Header";
import { TabType } from "@/components/TabNavigation";
import { useToast } from "@/hooks/use-toast";
import { useTierSync } from "@/hooks/useTierSync";
import { TierSyncIndicator } from "@/components/ui/tier-sync-indicator";

const Billing = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { credits, loading, fetchCredits } = useCredits();
  const { user, userProfile } = useUserProfile();
  const { toast } = useToast();
  const { syncTier, syncing } = useTierSync();
  const [paymentStatus, setPaymentStatus] = useState<string | null>(null);
  const [isManualSyncing, setIsManualSyncing] = useState(false);
  
  // Handle PayPal return
  useEffect(() => {
    const paypalReturn = searchParams.get('paypal_return');
    const status = searchParams.get('status');
    
    if (paypalReturn === 'true' && status) {
      setPaymentStatus(status);
      
      // Clear URL parameters
      const newUrl = new URL(window.location.href);
      newUrl.searchParams.delete('paypal_return');
      newUrl.searchParams.delete('status');
      window.history.replaceState({}, '', newUrl);
      
      // Show appropriate message
      if (status === 'pending') {
        toast({
          title: "Payment Processing",
          description: "Your payment is being processed. You'll be upgraded once the payment is confirmed.",
          variant: "default",
        });
        
        // Refresh credits to check for any updates
        setTimeout(() => {
          fetchCredits();
        }, 2000);
      } else if (status === 'cancelled') {
        toast({
          title: "Payment Cancelled",
          description: "Your subscription payment was cancelled. You can try again anytime.",
          variant: "destructive",
        });
      }
    }
  }, [searchParams, toast, fetchCredits]);
  
  const handleCreateProfileClick = () => {
    if (user) {
      navigate('/myprofile');
    } else {
      navigate('/auth');
    }
  };

  const handleTabChange = (tab: TabType) => {
    if (tab === 'search') {
      navigate('/ai-search');
    }
  };

  const handleManualSync = async () => {
    setIsManualSyncing(true);
    try {
      const result = await syncTier();
      if (result) {
        // Refresh credits after sync
        await fetchCredits();
      }
    } catch (error) {
      console.error('Manual sync failed:', error);
      toast({
        title: "Sync Failed",
        description: "Unable to sync tier status. Please try again later.",
        variant: "destructive",
      });
    } finally {
      setIsManualSyncing(false);
    }
  };

  // Auto-sync on page load for all users to catch inconsistencies
  useEffect(() => {
    if (!loading && credits) {
      // Sync tier on mount to catch any inconsistencies
      console.log('Billing page mounted, checking tier consistency');
      
      // Check for any potential issues
      const hasInconsistency = 
        (credits.subscription_status === 'pending_payment') ||
        (credits.subscription_status === 'active' && credits.additional_credits_total > 0 && credits.tier !== 'starter');
      
      if (hasInconsistency) {
        console.log('Detected tier inconsistency on billing page, auto-syncing');
        syncTier().then((result) => {
          if (result?.synced) {
            fetchCredits();
          }
        });
      }
    }
  }, [loading]); // Only run when loading completes

  return (
    <div className="min-h-screen bg-[hsl(var(--tt-background))]">
      <TierSyncIndicator syncing={syncing || isManualSyncing} />
      <Header
        user={user}
        userProfile={userProfile}
        activeTab="profile"
        onTabChange={handleTabChange}
        onCreateProfileClick={handleCreateProfileClick}
      />
      <div className="p-6">
        <div className="max-w-4xl mx-auto space-y-6">
          {/* Page Header */}
          <div>
            <h1 className="text-3xl font-bold text-[hsl(var(--tt-primary-dark))]">
              Billing & Subscription
            </h1>
            <p className="text-[hsl(var(--tt-muted-text))] mt-1">Manage your subscription and billing information</p>
          </div>

        {/* Tier Cards - Side by side for Free tier users */}
        {(loading || credits?.tier === 'free') ? (
          <TierCardsWithLoading 
            isLoading={loading}
            userId={user?.id}
            onSuccess={() => window.location.reload()}
          />
        ) : (
          /* Current Plan for non-free tiers */
          <Card className="border-2 border-[hsl(var(--tt-border))]">
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Star className="h-5 w-5 text-[hsl(var(--tt-accent))]" />
                  Current Plan
                </span>
                <div className="flex items-center gap-2">
                  {credits?.subscription_status === 'pending_payment' ? (
                    <Badge className="bg-yellow-100 text-yellow-800 flex items-center gap-1">
                      <Clock className="h-3 w-3" />
                      Payment Pending
                    </Badge>
                  ) : (
                    <Badge className="bg-[hsl(var(--tt-accent))]/10 text-[hsl(var(--tt-accent))]">
                      Starter Plan
                    </Badge>
                  )}
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {credits?.subscription_status === 'pending_payment' && (
                <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Clock className="h-4 w-4 text-yellow-600" />
                      <p className="text-sm font-medium text-yellow-800">Payment Processing</p>
                    </div>
                    <Button
                      onClick={handleManualSync}
                      disabled={isManualSyncing}
                      variant="outline"
                      size="sm"
                      className="text-yellow-800 border-yellow-300 hover:bg-yellow-100"
                    >
                      {isManualSyncing ? (
                        <>
                          <RefreshCw className="h-3 w-3 mr-1 animate-spin" />
                          Syncing...
                        </>
                      ) : (
                        <>
                          <RefreshCw className="h-3 w-3 mr-1" />
                          Check Status
                        </>
                      )}
                    </Button>
                  </div>
                  <p className="text-sm text-yellow-700 mt-2">
                    Your payment is being processed. Once confirmed, you'll receive full access to Starter tier features.
                    If your payment has been completed, click "Check Status" to refresh.
                  </p>
                </div>
              )}
              
              {credits?.subscription_status === 'active' && (
                <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <p className="text-sm font-medium text-green-800">Subscription Active</p>
                  </div>
                  <p className="text-sm text-green-700 mt-2">
                    Your Starter tier subscription is active and all features are available.
                  </p>
                </div>
              )}
              <div className="space-y-2">
                <p className="text-sm font-medium text-[hsl(var(--tt-primary-dark))]">Starter Tier</p>
                <p className="text-sm text-[hsl(var(--tt-muted-text))]">
                  Advanced features with generous limits
                </p>
                <ul className="text-sm text-[hsl(var(--tt-muted-text))] space-y-1">
                  <li>• 30 Products & 20 Services</li>
                  <li>• 5 Offers & Asks</li>
                  <li>• 550 AI Credits/month</li>
                  <li>• FAQ Section</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Subscription Management - Only for non-free tiers */}
        {credits?.tier !== 'free' && <SubscriptionManagement credits={credits} />}

        {/* Billing History */}
        <BillingHistory />
        </div>
      </div>
    </div>
  );
};

export default Billing;