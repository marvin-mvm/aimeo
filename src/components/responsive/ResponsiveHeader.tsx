
import { Button } from '@/components/ui/button';
import { User } from '@supabase/supabase-js';
import { useNavigate } from 'react-router-dom';
import { User as UserIcon } from 'lucide-react';
import UserDropdown from '@/components/UserDropdown';
import { MobileNavigation } from './MobileNavigation';
import { ResponsiveContainer } from './ResponsiveContainer';
import { TabType } from '@/components/TabNavigation';
import { useResponsive } from '@/hooks/useResponsive';
import { CreditDisplay } from '@/components/ui/credit-display';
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
  const { isMobile } = useResponsive();
  const { credits, loading } = useCredits();

  const handleLogoClick = () => {
    navigate('/');
  };

  const handleNavClick = (tab: TabType) => {
    onTabChange(tab);
  };

  const navigationItems = [
    {
      id: 'search',
      label: 'AI Search',
      tab: 'search' as TabType
    },
    {
      id: 'profiles',
      label: 'Browse',
      tab: 'profiles' as TabType
    }
  ];

  return (
    <header className="bg-white/80 backdrop-blur-sm shadow-sm border-b border-slate-200/50 sticky top-0 z-40">
      <ResponsiveContainer className="py-3 sm:py-4">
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
                  <Button
                    key={item.id}
                    variant={activeTab === item.tab ? 'default' : 'ghost'}
                    onClick={() => handleNavClick(item.tab)}
                    size="sm"
                    className="text-xs sm:text-sm px-2 sm:px-4"
                  >
                    {item.label}
                  </Button>
                ))}
              </nav>
            )}

            {/* Mobile Navigation */}
            {isMobile && (
              <MobileNavigation
                activeTab={activeTab}
                onTabChange={onTabChange}
                onCreateProfileClick={onCreateProfileClick}
              />
            )}

            {/* User Section */}
            {user && (
              <CreditDisplay 
                credits={credits} 
                loading={loading} 
                variant="compact"
                showTooltip={!isMobile}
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
    </header>
  );
};
