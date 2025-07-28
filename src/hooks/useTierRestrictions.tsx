import { useTierContext } from '@/contexts/TierContext';
import { ProfileData } from '@/types/profile';

export const useTierRestrictions = (profile?: ProfileData) => {
  const context = useTierContext();
  
  return {
    ...context,
    getProductsRestriction: () => context.getProductsRestriction(profile),
    getServicesRestriction: () => context.getServicesRestriction(profile),
    getLinksRestriction: () => context.getLinksRestriction(profile),
    getAnalyzedLinksRestriction: () => context.getAnalyzedLinksRestriction(profile),
    getOffersRestriction: () => context.getOffersRestriction(profile),
    getAsksRestriction: () => context.getAsksRestriction(profile),
    getProjectsRestriction: () => context.getProjectsRestriction(profile),
    getFAQRestriction: () => context.getFAQRestriction(),
  };
};