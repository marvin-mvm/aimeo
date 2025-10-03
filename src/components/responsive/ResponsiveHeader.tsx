
import { Button } from '@/components/ui/button';
import { User } from '@supabase/supabase-js';
import { useNavigate, useLocation } from 'react-router-dom';
import { User as UserIcon } from 'lucide-react';
import UserDropdown from '@/components/UserDropdown';
import { ResponsiveContainer } from './ResponsiveContainer';
import { TabType } from '@/components/TabNavigation';
import { useResponsive } from '@/hooks/useResponsive';
import { UserInfoDisplay } from '@/components/ui/user-info-display';
import { useCredits } from '@/hooks/useCredits';

interface ResponsiveHeaderProps {
  user: User | null;
  userProfile: {
    name?: string;
    points?: number;
  } | null;
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
  onCreateProfileClick: () => void;
}

export const ResponsiveHeader = ({
  user,
  userProfile,
  activeTab,
  onTabChange,
  onCreateProfileClick
}: ResponsiveHeaderProps) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { isMobile } = useResponsive();
  const { credits, loading } = useCredits();

  const handleLogoClick = () => {
    navigate('/');
  };

  const handleNavClick = (tab: TabType) => {
    if (tab === 'profile') {
      // Handle profile navigation with authentication check
      if (user) {
        navigate('/myprofile');
      } else {
        navigate('/auth');
      }
    } else {
      onTabChange(tab);
    }
  };

  // Remove navigation items from header
  const navigationItems: any[] = [];

  // Scale down header by 10% on specific pages for consistency
  const shouldScaleDown = ['/', '/billing', '/settings', '/myprofile', '/ai-search', '/search'].includes(location.pathname) || 
                         location.pathname.startsWith('/profile/');

  return (
    <header className="bg-white/80 backdrop-blur-sm shadow-sm border-b border-slate-200/50 sticky top-0 z-40">
      <div className={shouldScaleDown ? "transform scale-90 origin-top" : ""}>
        <ResponsiveContainer className={shouldScaleDown ? "py-2 sm:py-3" : "py-3 sm:py-4"}>
          <div className="flex items-center justify-between">
            {/* Logo Section - Now clickable */}
            <button 
              onClick={handleLogoClick} 
              className="flex items-center space-x-2 sm:space-x-3 hover:opacity-80 transition-opacity"
            >
              <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                aimeo
              </h1>
            </button>

            {/* Navigation Section */}
            <div className="flex items-center space-x-2 sm:space-x-4">
              {/* Desktop Navigation */}
              {!isMobile && (
                <nav className="flex space-x-1 sm:space-x-2">
                  {navigationItems.map((item) => (
                    <div key={item.id} className="flex items-center gap-2">
                      <Button
                        variant={activeTab === item.tab ? 'default' : 'ghost'}
                        onClick={() => !item.disabled && handleNavClick(item.tab)}
                        size="sm"
                        className="text-xs sm:text-sm px-2 sm:px-4"
                        disabled={item.disabled}
                      >
                        {item.label}
                      </Button>
                      {item.comingSoon && (
                        <span className="text-xs text-muted-foreground whitespace-nowrap">Coming soon</span>
                      )}
                    </div>
                  ))}
                </nav>
              )}


              {/* User Section */}
              {user && (
                <UserInfoDisplay 
                  credits={credits} 
                  loading={loading} 
                  variant="compact"
                />
              )}
              
              {user ? (
                <UserDropdown
                  user={user}
                  userProfile={userProfile}
                  onCreateProfileClick={onCreateProfileClick}
                />
              ) : (
                <Button
                  variant="ghost"
                  onClick={() => navigate("/auth")}
                  size="sm"
                  className="text-xs sm:text-sm px-2 sm:px-4"
                >
                  <UserIcon size={18} />
                </Button>
              )}
            </div>
          </div>
        </ResponsiveContainer>
      </div>
    </header>
  );
};
