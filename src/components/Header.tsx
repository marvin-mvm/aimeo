
import { ResponsiveHeader } from '@/components/responsive/ResponsiveHeader';
import { User } from "@supabase/supabase-js";

interface HeaderProps {
  user: User | null;
  userProfile: { name?: string; points?: number } | null;
  activeTab: 'search' | 'profiles';
  onTabChange: (tab: 'search' | 'profiles') => void;
  onCreateProfileClick: () => void;
}

const Header = (props: HeaderProps) => {
  return <ResponsiveHeader {...props} />;
};

export default Header;
