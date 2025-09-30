import React from "react";
import { FreeTierCard } from "./FreeTierCard";
import { StarterTierCard } from "./StarterTierCard";

interface TierCardsProps {
  userId?: string;
  onSuccess: () => void;
}

export const TierCards = React.memo(({ userId, onSuccess }: TierCardsProps) => {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <FreeTierCard />
      <StarterTierCard userId={userId} onSuccess={onSuccess} />
    </div>
  );
});