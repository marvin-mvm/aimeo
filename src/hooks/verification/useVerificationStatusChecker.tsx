
import { useState } from "react";
import { SocialLink } from "@/types/profile";

export const useVerificationStatusChecker = (
  socialLinks: SocialLink[], 
  updateSocialLink: (id: string, updates: Partial<SocialLink>) => void
) => {
  const [checkingStatus, setCheckingStatus] = useState<Set<string>>(new Set());

  // Since the database no longer supports social link verification,
  // this hook is kept for compatibility but doesn't perform any actual checking
  
  return { checkingStatus };
};
