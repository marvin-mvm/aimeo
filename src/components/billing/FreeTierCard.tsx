import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Star } from "lucide-react";

export const FreeTierCard = React.memo(() => {
  return (
    <Card className="border-2 border-primary/20 h-full">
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
            <li>• 3 Products & Services</li>
            <li>• 1 Professional Link</li>
            <li>• 50 AI Credits/month</li>
            <li>• Basic Profile</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
});