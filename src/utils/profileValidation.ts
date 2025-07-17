
import { ProfileData } from "@/types/profile";

export const validateProfile = (profile: ProfileData): { isValid: boolean; errorMessage?: string } => {
  if (!profile.name) {
    return {
      isValid: false,
      errorMessage: "Please fill in your name."
    };
  }

  return { isValid: true };
};
