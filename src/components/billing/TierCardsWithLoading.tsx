import React from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { TierCards } from "./TierCards";

interface TierCardsWithLoadingProps {
  isLoading: boolean;
  userId?: string;
  onSuccess: () => void;
}

const TierCardSkeleton = () => (
  <Card className="border-2 border-primary/20 h-full">
    <CardHeader className="pt-6">
      <Skeleton className="h-6 w-32 mx-auto" />
    </CardHeader>
    <CardContent className="space-y-4">
      <div className="text-center">
        <Skeleton className="h-8 w-16 mx-auto mb-2" />
        <Skeleton className="h-4 w-24 mx-auto mb-1" />
        <Skeleton className="h-3 w-32 mx-auto" />
      </div>
      <div className="space-y-2">
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-3/4" />
        <Skeleton className="h-4 w-5/6" />
      </div>
      <Skeleton className="h-10 w-full" />
    </CardContent>
  </Card>
);

export const TierCardsWithLoading = React.memo(({ 
  isLoading, 
  userId, 
  onSuccess 
}: TierCardsWithLoadingProps) => {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <TierCardSkeleton />
        <TierCardSkeleton />
      </div>
    );
  }

  return <TierCards userId={userId} onSuccess={onSuccess} />;
});