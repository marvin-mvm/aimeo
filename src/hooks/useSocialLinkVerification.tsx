
import { SocialLink } from "@/types/profile";
import { useVerificationStatusChecker } from "./verification/useVerificationStatusChecker";
import { useCodeGeneration } from "./verification/useCodeGeneration";
import { useVerificationProcess } from "./verification/useVerificationProcess";

export const useSocialLinkVerification = (
  socialLinks: SocialLink[], 
  updateSocialLink: (id: string, updates: Partial<SocialLink>) => void
) => {
  const { checkingStatus } = useVerificationStatusChecker(socialLinks, updateSocialLink);
  const { generatingCodes, handleGenerateCode } = useCodeGeneration(updateSocialLink);
  const { verifyingLinks, handleVerification } = useVerificationProcess(updateSocialLink);

  return {
    generatingCodes,
    verifyingLinks,
    handleGenerateCode,
    handleVerification
  };
};
