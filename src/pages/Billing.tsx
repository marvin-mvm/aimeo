import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, CreditCard, Download, Star } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useCredits } from "@/hooks/useCredits";
import { SubscriptionManagement } from "@/components/ui/subscription-management";
import { PayPalButton } from "@/components/ui/paypal-button";
import { BillingHistory } from "@/components/billing/BillingHistory";
import { TierCards } from "@/components/billing/TierCards";
import { supabase } from "@/integrations/supabase/client";
import { useUserProfile } from "@/hooks/useUserProfile";
import Header from "@/components/Header";
import { TabType } from "@/components/TabNavigation";

const Billing = () => {
  const navigate = useNavigate();
  const { credits, loading } = useCredits();
  const { user, userProfile } = useUserProfile();
  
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

  return (
    <div className="min-h-screen bg-[hsl(var(--tt-background))]">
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
        {credits?.tier === 'free' ? (
          <TierCards 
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
                <Badge className="bg-[hsl(var(--tt-accent))]/10 text-[hsl(var(--tt-accent))]">
                  Starter Plan
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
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