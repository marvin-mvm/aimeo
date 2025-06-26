
import { Button } from '@/components/ui/button';
import { User } from '@supabase/supabase-js';
import { useNavigate } from 'react-router-dom';
import { User as UserIcon, ExternalLink } from 'lucide-react';
import UserDropdown from '@/components/UserDropdown';
import { MobileNavigation } from './MobileNavigation';
import { ResponsiveContainer } from './ResponsiveContainer';
import { TabType } from '@/components/TabNavigation';
import { useResponsive } from '@/hooks/useResponsive';

interface ResponsiveHeaderProps {
  user: User | null;
  userProfile: { name?: string; points?: number } | null;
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

  const handleLogoClick = () => {
    onTabChange('search');
  };

  const handleNavClick = (tab: TabType) => {
    if (tab === 'create') {
      onCreateProfileClick();
    } else {
      onTabChange(tab);
    }
  };

  const navigationItems = [
    { id: 'search', label: 'AI Search', tab: 'search' as TabType },
    { id: 'create', label: 'Create Persona', tab: 'create' as TabType },
    { id: 'profiles', label: 'Browse', tab: 'profiles' as TabType },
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
            <span className="hidden lg:block text-sm text-slate-500 font-medium">
              AI Persona Search Engine
            </span>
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
            {user ? (
              <UserDropdown user={user} userProfile={userProfile} />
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

            {/* Waitlist Button - Now positioned after user section */}
            {!isMobile && (
              <Button
                asChild
                variant="outline"
                size="sm"
                className="text-xs sm:text-sm px-2 sm:px-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white border-none hover:from-blue-700 hover:to-purple-700"
              >
                <a
                  href="https://tally.so/r/waXqGy"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1"
                >
                  Join Waitlist
                  <ExternalLink className="w-3 h-3" />
                </a>
              </Button>
            )}
          </div>
        </div>
      </ResponsiveContainer>
    </header>
  );
};
