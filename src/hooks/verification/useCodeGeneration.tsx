
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { SocialLink } from "@/types/profile";

export const useCodeGeneration = (
  updateSocialLink: (id: string, updates: Partial<SocialLink>) => void
) => {
  const [generatingCodes, setGeneratingCodes] = useState<Set<string>>(new Set());
  const { toast } = useToast();

  const handleGenerateCode = async (link: SocialLink) => {
    toast({
      title: "Code Generation Not Available",
      description: "Social link verification is currently not supported in this version.",
      variant: "destructive"
    });
  };

  return { generatingCodes, handleGenerateCode };
};
