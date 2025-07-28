
import { ResponsiveHeader } from '@/components/responsive/ResponsiveHeader';
import { User } from "@supabase/supabase-js";

interface HeaderProps {
  user: User | null;
  userProfile: { name?: string; points?: number } | null;
  activeTab: 'search' | 'profile';
  onTabChange: (tab: 'search' | 'profile') => void;
  onCreateProfileClick: () => void;
}

const Header = (props: HeaderProps) => {
  return <ResponsiveHeader {...props} />;
};

export default Header;
