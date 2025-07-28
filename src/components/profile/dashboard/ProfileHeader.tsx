
import { UserInfoDisplay } from "@/components/ui/user-info-display";
import { useCredits } from "@/hooks/useCredits";
import { useResponsive } from "@/hooks/useResponsive";
import { useUserProfile } from "@/hooks/useUserProfile";
import UserDropdown from "@/components/UserDropdown";

export const ProfileHeader = () => {
  const { credits, loading } = useCredits();
  const { isMobile } = useResponsive();
  const { user, userProfile } = useUserProfile();
  
  const handleCreateProfileClick = () => {
    // This function can be empty since we're already on the profile page
  };
  
  return (
    <div className="flex items-center justify-between">
      <div className={isMobile ? "flex-1 min-w-0" : ""}>
        <h1 className={`${isMobile ? "text-xl" : "text-3xl"} font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent tracking-tight`}>
          {isMobile ? "Dashboard" : "My Dashboard"}
        </h1>
        {!isMobile && (
          <p className="text-slate-600 mt-1">Manage your professional persona and offerings</p>
        )}
      </div>
      <div className="flex items-center gap-2">
        {user && (
          <UserInfoDisplay 
            credits={credits} 
            loading={loading} 
            variant={isMobile ? "compact" : "default"}
          />
        )}
        
        {user && (
          <UserDropdown
            user={user}
            userProfile={userProfile}
            onCreateProfileClick={handleCreateProfileClick}
          />
        )}
      </div>
    </div>
  );
};
