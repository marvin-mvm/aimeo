
import { ProfileData } from "@/types/profile";

export const calculateProfilePoints = (profile: ProfileData): number => {
  const linksCount = (profile as any).links?.length || 0;
  const projectsCount = (profile as any).projects?.length || 0;
  const productsCount = (profile as any).products?.length || 0;
  const servicesCount = (profile as any).services?.length || 0;
  return linksCount * 10 + projectsCount * 15 + productsCount * 20 + servicesCount * 20;
};
