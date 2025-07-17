import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, CreditCard, Download, Star } from "lucide-react";
import { useNavigate } from "react-router-dom";

const Billing = () => {
  const navigate = useNavigate();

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
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent">
              Billing & Subscription
            </h1>
            <p className="text-muted-foreground mt-1">Manage your subscription and billing information</p>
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
                Free Plan
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <p className="text-sm font-medium">Free Tier</p>
              <p className="text-sm text-muted-foreground">
                Basic features with limited access
              </p>
              <ul className="text-sm text-muted-foreground space-y-1">
                <li>• Basic profile creation</li>
                <li>• Limited AI summaries</li>
                <li>• Basic portfolio links</li>
              </ul>
            </div>
            <Button className="bg-gradient-to-r from-primary to-primary/80">
              Upgrade to Premium
            </Button>
          </CardContent>
        </Card>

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
        <div className="grid md:grid-cols-2 gap-6">
          <Card className="border-2 border-primary/20">
            <CardHeader>
              <CardTitle className="text-center">
                <div className="flex items-center justify-center gap-2">
                  <Star className="h-5 w-5 text-primary" />
                  Premium
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center">
                <div className="text-3xl font-bold">$9.99</div>
                <div className="text-sm text-muted-foreground">per month</div>
              </div>
              <ul className="text-sm space-y-2">
                <li>• Unlimited AI summaries</li>
                <li>• Advanced portfolio features</li>
                <li>• Priority support</li>
                <li>• Custom branding</li>
              </ul>
              <Button className="w-full bg-gradient-to-r from-primary to-primary/80">
                Upgrade Now
              </Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-center">
                <div className="flex items-center justify-center gap-2">
                  <Star className="h-5 w-5 text-orange-500" />
                  Enterprise
                </div>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="text-center">
                <div className="text-3xl font-bold">$29.99</div>
                <div className="text-sm text-muted-foreground">per month</div>
              </div>
              <ul className="text-sm space-y-2">
                <li>• Everything in Premium</li>
                <li>• Team collaboration</li>
                <li>• Advanced analytics</li>
                <li>• White-label solutions</li>
              </ul>
              <Button variant="outline" className="w-full">
                Contact Sales
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
};

export default Billing;