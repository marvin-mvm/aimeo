import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Star } from "lucide-react";
import { PayPalButton } from "@/components/ui/paypal-button";

interface StarterTierCardProps {
  userId?: string;
  onSuccess: () => void;
}

export const StarterTierCard = React.memo(({ userId, onSuccess }: StarterTierCardProps) => {
  return (
    <Card className="border-2 border-primary/20 relative h-full">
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
          <div className="text-3xl font-bold">$5</div>
          <div className="text-sm text-muted-foreground">per month</div>
          <div className="text-xs text-muted-foreground">Regular price $10/month</div>
        </div>
        <ul className="text-sm space-y-2">
          <li>• 30 Products</li>
          <li>• 20 Services</li>
          <li>• 5 Offers & Asks</li>
          <li>• 30 Projects</li>
          <li>• 550 AI Credits/month</li>
          <li>• FAQ Section</li>
          <li>• Priority Support</li>
        </ul>
        <p className="text-xs text-muted-foreground italic mt-2">(Image Generation is not included)</p>
        <PayPalButton 
          tier="starter" 
          userId={userId}
          onSuccess={onSuccess}
        />
      </CardContent>
    </Card>
  );
});