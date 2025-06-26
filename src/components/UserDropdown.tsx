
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
import { User as UserIcon } from "lucide-react";
import { useIsMobile } from "@/hooks/use-mobile";

interface UserDropdownProps {
  user: User;
  userProfile: { name?: string; points?: number } | null;
}

const UserDropdown = ({ user, userProfile }: UserDropdownProps) => {
  const [isOpen, setIsOpen] = useState(false);
  const navigate = useNavigate();
  const isMobile = useIsMobile();

  const handleSignOut = async () => {
    try {
      await supabase.auth.signOut();
      // Force page reload to reset all state
      window.location.href = '/';
    } catch (error) {
      console.error('Error signing out:', error);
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

  const getPoints = () => {
    return userProfile?.points || 0;
  };

  const handlePersonaClick = async () => {
    try {
      const { data: profile, error } = await supabase
        .from('profiles')
        .select('id')
        .eq('user_id', user.id)
        .single();

      if (profile) {
        navigate(`/profile/${profile.id}`);
      } else {
        console.error('Profile not found');
      }
    } catch (error) {
      console.error('Error navigating to profile:', error);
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
            <>
              <span className="text-sm text-slate-600">{getGreeting()}</span>
              <span className="text-xs text-purple-600 bg-purple-100 px-2 py-1 rounded-full font-medium">
                {getPoints()} pts
              </span>
            </>
          )}
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-48 bg-white shadow-lg border z-50">
        {isMobile && (
          <>
            <div className="px-3 py-2 border-b">
              <div className="flex items-center justify-between">
                <p className="text-sm text-slate-600">{getGreeting()}</p>
                <p className="text-xs text-purple-600 font-medium">{getPoints()} pts</p>
              </div>
            </div>
          </>
        )}
        <DropdownMenuItem onClick={handlePersonaClick} className="cursor-pointer">
          Persona
        </DropdownMenuItem>
        <DropdownMenuItem disabled className="text-slate-400">
          AI Credits
        </DropdownMenuItem>
        <DropdownMenuItem disabled className="text-slate-400">
          Posts
        </DropdownMenuItem>
        <DropdownMenuItem disabled className="text-slate-400">
          Stats
        </DropdownMenuItem>
        <DropdownMenuItem disabled className="text-slate-400">
          Subscriptions
        </DropdownMenuItem>
        <DropdownMenuItem disabled className="text-slate-400">
          Settings
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleSignOut} className="cursor-pointer">
          Sign Out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default UserDropdown;
