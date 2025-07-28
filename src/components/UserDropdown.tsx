
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";
import { User as UserIcon, Settings, CreditCard, LogOut, Search, Briefcase, MessageCircle, Coins } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";
import { useToast } from "@/hooks/use-toast";

interface UserDropdownProps {
  user: User;
  userProfile: { name?: string; points?: number } | null;
  onCreateProfileClick: () => void;
}

const UserDropdown = ({ user, userProfile, onCreateProfileClick }: UserDropdownProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const { toast } = useToast();

  const handleSignOut = async () => {
    setIsLoggingOut(true);
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
      
      // Clear any cached data
      localStorage.clear();
      sessionStorage.clear();
      
      toast({
        title: "Logged out successfully",
        description: "You have been logged out of your account.",
      });
      
      // Redirect to auth page
      window.location.href = "/auth";
    } catch (error: any) {
      console.error("Error logging out:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to log out. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoggingOut(false);
    }
  };

  const getDisplayName = () => {
    if (userProfile?.name) {
      return userProfile.name;
    }
    return user.email?.split('@')[0] || 'User';
  };

  const getGreeting = () => {
    if (userProfile?.name) {
      return `Hi, ${userProfile.name}`;
    }
    return `Hi, ${user.email?.split('@')[0] || 'User'}`;
  };

  const handleSettings = () => {
    navigate('/settings');
  };

  const handleBilling = () => {
    navigate('/billing');
  };

  const handleCredits = () => {
    navigate('/credits');
  };

  const handleChats = () => {
    navigate('/search');
  };

  const handleAISearch = () => {
    navigate('/ai-search');
  };

  const handleProfile = () => {
    navigate('/myprofile');
  };

  const handleMyPage = async () => {
    if (!user?.id) return;
    
    try {
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('id, slug')
        .eq('user_id', user.id)
        .single();

      if (profile) {
        const identifier = profile.slug || profile.id;
        navigate(`/profile/${identifier}`);
      } else {
        navigate('/myprofile');
      }
    } catch (error) {
      console.error('Error navigating to profile:', error);
      navigate('/myprofile');
    }
  };

  // Only show dropdown if userProfile is loaded (to prevent flickering)
  if (!userProfile) {
    return (
      <Button 
        variant="ghost" 
        size="sm"
        className="text-xs sm:text-sm px-2 sm:px-4"
        disabled
      >
        {isMobile ? <UserIcon size={18} /> : "Loading..."}
      </Button>
    );
  }

  return (
    <DropdownMenu open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button 
          variant="ghost" 
          className="flex items-center space-x-2 hover:bg-accent hover:text-accent-foreground px-2 py-1 h-auto"
        >
          {isMobile ? (
            <UserIcon size={18} />
          ) : (
            <span className="text-sm">{getGreeting()}</span>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48 bg-white shadow-lg border z-50">
        {isMobile && (
          <div className="px-3 py-2 border-b">
            <p className="text-sm text-slate-600">{getGreeting()}</p>
          </div>
        )}
        <DropdownMenuItem onClick={handleAISearch} className="cursor-pointer">
          <Search className="mr-2 h-4 w-4" />
          AI Search
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleChats} className="cursor-pointer">
          <MessageCircle className="mr-2 h-4 w-4" />
          Chats
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleProfile} className="cursor-pointer">
          <UserIcon className="mr-2 h-4 w-4" />
          Profile
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleMyPage} className="cursor-pointer">
          <Briefcase className="mr-2 h-4 w-4" />
          My Page
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleCredits} className="cursor-pointer">
          <Coins className="mr-2 h-4 w-4" />
          Credits
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleSettings} className="cursor-pointer">
          <Settings className="mr-2 h-4 w-4" />
          Settings
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleBilling} className="cursor-pointer">
          <CreditCard className="mr-2 h-4 w-4" />
          Billing
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem 
          onClick={handleSignOut} 
          className="cursor-pointer text-red-600 hover:!text-white focus:text-red-600"
          disabled={isLoggingOut}
        >
          <LogOut className="mr-2 h-4 w-4" />
          {isLoggingOut ? "Logging out..." : "Log Out"}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default UserDropdown;
