import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, CreditCard, Download, Star } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { useCredits } from "@/hooks/useCredits";
import { SubscriptionManagement } from "@/components/ui/subscription-management";
import { CreditDisplay } from "@/components/ui/credit-display";
import { PayPalButton } from "@/components/ui/paypal-button";
import { supabase } from "@/integrations/supabase/client";

const Billing = () => {
  const navigate = useNavigate();
  const { credits, loading } = useCredits();
  
  // Get current user
  const [user, setUser] = useState(null);
  
  useEffect(() => {
    const getCurrentUser = async () => {
      const { data: { user } } = await supabase.auth.getUser();
      setUser(user);
    };
    getCurrentUser();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-background to-muted/20 p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="flex items-center gap-4">
          <Button 
            variant="outline" 
            size="sm"
            onClick={() => navigate('/myprofile')}
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Button>
          <div className="flex-1">
            <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              Billing & Subscription
            </h1>
            <p className="text-muted-foreground mt-1">Manage your subscription and billing information</p>
          </div>
          <div className="flex items-center gap-3">
            <CreditDisplay credits={credits} loading={loading} />
          </div>
        </div>

        {/* Current Plan */}
        <Card className="border-2 border-primary/20">
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Star className="h-5 w-5 text-primary" />
                Current Plan
              </span>
              <Badge className="bg-primary/10 text-primary">
                {credits?.tier === 'starter' ? 'Starter Plan' : 'Free Plan'}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <p className="text-sm font-medium">
                {credits?.tier === 'starter' ? 'Starter Tier' : 'Free Tier'}
              </p>
              <p className="text-sm text-muted-foreground">
                {credits?.tier === 'starter' 
                  ? 'Advanced features with generous limits' 
                  : 'Basic features with limited access'
                }
              </p>
              <ul className="text-sm text-muted-foreground space-y-1">
                {credits?.tier === 'starter' ? (
                  <>
                    <li>• 30 Products & 20 Services</li>
                    <li>• 5 Offers & Asks</li>
                    <li>• 110 AI Credits/month</li>
                    <li>• FAQ Section</li>
                  </>
                ) : (
                  <>
                    <li>• 3 Products & Services</li>
                    <li>• 1 Professional Link</li>
                    <li>• 10 AI Credits/month</li>
                    <li>• Basic Profile</li>
                  </>
                )}
              </ul>
            </div>
            {credits?.tier === 'free' && (
              <Button className="bg-gradient-to-r from-primary to-primary/80">
                Upgrade to Starter
              </Button>
            )}
          </CardContent>
        </Card>

        {/* Subscription Management */}
        <SubscriptionManagement credits={credits} />

        {/* Billing Information */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5" />
              Payment Method
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <p className="text-sm text-muted-foreground">
                No payment method on file
              </p>
              <Button variant="outline" size="sm">
                Add Payment Method
              </Button>
            </div>
          </CardContent>
        </Card>

        {/* Billing History */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Download className="h-5 w-5" />
              Billing History
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-center py-8">
              <Download className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-sm text-muted-foreground">No billing history available</p>
              <p className="text-xs text-muted-foreground">
                Your billing history will appear here once you start a subscription
              </p>
            </div>
          </CardContent>
        </Card>

        {/* Upgrade Options */}
        {credits?.tier === 'free' && (
          <Card className="border-2 border-primary/20 relative">
            <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
              <Badge className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-3 py-1">
                50% OFF Launch Sale
              </Badge>
            </div>
            <CardHeader className="pt-6">
              <CardTitle className="text-center">
                <div className="flex items-center justify-center gap-2">
                  <Star className="h-5 w-5 text-primary" />
                  Starter
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center">
                <div className="text-3xl font-bold">$7</div>
                <div className="text-sm text-muted-foreground">per month</div>
                <div className="text-xs text-muted-foreground">Regular price $14/month</div>
              </div>
              <ul className="text-sm space-y-2">
                <li>• 30 Products</li>
                <li>• 20 Services</li>
                <li>• 5 Offers & Asks</li>
                <li>• 30 Projects</li>
                <li>• 110 AI Credits/month</li>
                <li>• FAQ Section</li>
                <li>• Priority Support</li>
              </ul>
              <PayPalButton 
                tier="starter" 
                userId={user?.id}
                onSuccess={() => window.location.reload()}
              />
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
};

export default Billing;