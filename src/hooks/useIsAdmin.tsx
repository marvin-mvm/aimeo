import { useUserProfile } from './useUserProfile';

// Admin email - update this to your actual email
const ADMIN_EMAIL = 'admin@example.com';

export const useIsAdmin = () => {
  const { user } = useUserProfile();
  
  const isAdmin = user?.email === ADMIN_EMAIL;
  
  return {
    isAdmin,
    adminEmail: ADMIN_EMAIL
  };
};
