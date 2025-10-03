
import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet';
import { Menu, X } from 'lucide-react';
import { TabType } from '@/components/TabNavigation';

interface MobileNavigationProps {
  activeTab: TabType;
  onTabChange: (tab: TabType) => void;
  onCreateProfileClick: () => void;
}

export const MobileNavigation = ({ 
  activeTab, 
  onTabChange, 
  onCreateProfileClick 
}: MobileNavigationProps) => {
  const [isOpen, setIsOpen] = useState(false);

  const handleTabClick = (tab: TabType, disabled?: boolean) => {
    if (disabled) {
      return; // Don't do anything if disabled
    }
    if (tab === 'profile') {
      // Handle profile navigation with authentication check
      onCreateProfileClick(); // This already has the auth logic
    } else {
      onTabChange(tab);
    }
    setIsOpen(false);
  };

  // Remove navigation items from mobile menu
  const navigationItems: any[] = [];

  return (
    <Sheet open={isOpen} onOpenChange={setIsOpen}>
      <SheetTrigger asChild>
        <Button
          variant="ghost"
          size="sm"
          className="md:hidden p-2"
          aria-label="Open navigation menu"
        >
          <Menu size={20} />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-64 p-0">
        <SheetHeader className="p-4 border-b">
          <SheetTitle className="text-left">Navigation</SheetTitle>
        </SheetHeader>
        <nav className="flex flex-col p-4 space-y-2">
          {navigationItems.map((item) => (
            <div key={item.id} className="flex items-center gap-2">
              <Button
                variant={activeTab === item.tab ? 'default' : 'ghost'}
                onClick={() => handleTabClick(item.tab, item.disabled)}
                className="justify-start text-left flex-1"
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
      </SheetContent>
    </Sheet>
  );
};
