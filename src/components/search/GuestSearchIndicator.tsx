import { useGuestSearchLimit } from "@/hooks/useGuestSearchLimit";
import { useUserProfile } from "@/hooks/useUserProfile";
import { useResponsive } from "@/hooks/useResponsive";
import { Badge } from "@/components/ui/badge";
import { Search, UserPlus } from "lucide-react";

export const GuestSearchIndicator = () => {
  const { user } = useUserProfile();
  const { getRemainingSearches, loading, maxSearches } = useGuestSearchLimit();
  const { isMobile } = useResponsive();

  // Only show for guest users
  if (user || loading) {
    return null;
  }

  const remaining = getRemainingSearches();
  const isLow = remaining <= 2;
  const used = maxSearches - remaining;

  return (
    <div className="flex items-center justify-center gap-2 py-2">
      <Badge variant={isLow ? "destructive" : "secondary"} className="gap-1">
        <Search className="w-3 h-3" />
        {isMobile ? `${used}/${maxSearches}` : `${remaining} searches remaining today`}
      </Badge>
      {isLow && (
        <Badge variant="outline" className="gap-1">
          <UserPlus className="w-3 h-3" />
          Get Free account with 50 credits /month & personal chatbot
        </Badge>
      )}
    </div>
  );
};