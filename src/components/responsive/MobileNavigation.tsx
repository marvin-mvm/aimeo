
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

  const handleTabClick = (tab: TabType) => {
    if (tab === 'profile') {
      // Handle profile navigation with authentication check
      onCreateProfileClick(); // This already has the auth logic
    } else {
      onTabChange(tab);
    }
    setIsOpen(false);
  };

  const navigationItems = [
    { id: 'search', label: 'AI Search', tab: 'search' as TabType },
    { id: 'chats', label: 'Chats', tab: 'search' as TabType },
  ];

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
            <Button
              key={item.id}
              variant={activeTab === item.tab ? 'default' : 'ghost'}
              onClick={() => handleTabClick(item.tab)}
              className="justify-start text-left w-full"
            >
              {item.label}
            </Button>
          ))}
        </nav>
      </SheetContent>
    </Sheet>
  );
};
