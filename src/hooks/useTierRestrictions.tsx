import { useMemo } from 'react';
import { ProfileData } from '@/types/profile';
import { useCredits } from './useCredits';
import { getTierLimits, getTierConfig, TIER_CONFIGS } from '@/config/tierConfig';
import type { TierLimits } from '@/config/tierConfig';

export interface TierRestriction {
  isAllowed: boolean;
  remainingCount?: number;
  upgradeReason: string;
}

export const useTierRestrictions = (profile?: ProfileData) => {
  const { credits } = useCredits();
  
  const tierLimits: TierLimits = useMemo(() => {
    const userTier = credits?.tier || 'free';
    return getTierLimits(userTier);
  }, [credits]);

  const checkRestriction = (type: keyof TierLimits, currentCount = 0): TierRestriction => {
    const userTier = credits?.tier || 'free';
    const tierConfig = getTierConfig(userTier);
    const limit = tierLimits[type];
    const nextTier = userTier === 'free' ? 'starter' : 'paid';
    const nextTierConfig = getTierConfig(nextTier);
    
    switch (type) {
      case 'maxProducts':
        const productLimit = limit as number;
        return {
          isAllowed: currentCount < productLimit,
          remainingCount: productLimit === Infinity ? Infinity : Math.max(0, productLimit - currentCount),
          upgradeReason: `${tierConfig.displayName} users can only have ${productLimit === Infinity ? 'unlimited' : productLimit} products. Upgrade to ${nextTierConfig.displayName} for ${nextTierConfig.limits.maxProducts === Infinity ? 'unlimited' : nextTierConfig.limits.maxProducts} products.`
        };
      
      case 'maxServices':
        const serviceLimit = limit as number;
        return {
          isAllowed: currentCount < serviceLimit,
          remainingCount: serviceLimit === Infinity ? Infinity : Math.max(0, serviceLimit - currentCount),
          upgradeReason: `${tierConfig.displayName} users can only have ${serviceLimit === Infinity ? 'unlimited' : serviceLimit} services. Upgrade to ${nextTierConfig.displayName} for ${nextTierConfig.limits.maxServices === Infinity ? 'unlimited' : nextTierConfig.limits.maxServices} services.`
        };
      
      case 'maxLinks':
        const linkLimit = limit as number;
        return {
          isAllowed: currentCount < linkLimit,
          remainingCount: linkLimit === Infinity ? Infinity : Math.max(0, linkLimit - currentCount),
          upgradeReason: `${tierConfig.displayName} users can only have ${linkLimit === Infinity ? 'unlimited' : linkLimit} ${linkLimit === 1 ? 'link' : 'links'}. Upgrade to ${nextTierConfig.displayName} for ${nextTierConfig.limits.maxLinks === Infinity ? 'unlimited' : nextTierConfig.limits.maxLinks} links.`
        };
      
      case 'maxAnalyzedLinks':
        const analyzedLinkLimit = limit as number;
        return {
          isAllowed: currentCount < analyzedLinkLimit,
          remainingCount: analyzedLinkLimit === Infinity ? Infinity : Math.max(0, analyzedLinkLimit - currentCount),
          upgradeReason: `${tierConfig.displayName} users can only have ${analyzedLinkLimit === Infinity ? 'unlimited' : analyzedLinkLimit} analyzed ${analyzedLinkLimit === 1 ? 'link' : 'links'}. Upgrade to ${nextTierConfig.displayName} for ${nextTierConfig.limits.maxAnalyzedLinks === Infinity ? 'unlimited' : nextTierConfig.limits.maxAnalyzedLinks} analyzed links.`
        };
      
      case 'maxOffers':
        const offerLimit = limit as number;
        const canAddOffers = offerLimit > 0;
        return {
          isAllowed: canAddOffers && currentCount < offerLimit,
          remainingCount: offerLimit === Infinity ? Infinity : Math.max(0, offerLimit - currentCount),
          upgradeReason: canAddOffers 
            ? `${tierConfig.displayName} users can only have ${offerLimit === Infinity ? 'unlimited' : offerLimit} offers. Upgrade to ${nextTierConfig.displayName} for ${nextTierConfig.limits.maxOffers === Infinity ? 'unlimited' : nextTierConfig.limits.maxOffers} offers.`
            : `${tierConfig.displayName} users cannot add offers. Upgrade to ${nextTierConfig.displayName} to create ${nextTierConfig.limits.maxOffers === Infinity ? 'unlimited' : nextTierConfig.limits.maxOffers} offers.`
        };
      
      case 'maxAsks':
        const askLimit = limit as number;
        const canAddAsks = askLimit > 0;
        return {
          isAllowed: canAddAsks && currentCount < askLimit,
          remainingCount: askLimit === Infinity ? Infinity : Math.max(0, askLimit - currentCount),
          upgradeReason: canAddAsks
            ? `${tierConfig.displayName} users can only have ${askLimit === Infinity ? 'unlimited' : askLimit} asks. Upgrade to ${nextTierConfig.displayName} for ${nextTierConfig.limits.maxAsks === Infinity ? 'unlimited' : nextTierConfig.limits.maxAsks} asks.`
            : `${tierConfig.displayName} users cannot add asks. Upgrade to ${nextTierConfig.displayName} to create ${nextTierConfig.limits.maxAsks === Infinity ? 'unlimited' : nextTierConfig.limits.maxAsks} asks.`
        };
      
      case 'maxProjects':
        const projectLimit = limit as number;
        const canAddProjects = projectLimit > 0;
        return {
          isAllowed: canAddProjects && currentCount < projectLimit,
          remainingCount: projectLimit === Infinity ? Infinity : Math.max(0, projectLimit - currentCount),
          upgradeReason: canAddProjects
            ? `${tierConfig.displayName} users can only have ${projectLimit === Infinity ? 'unlimited' : projectLimit} projects. Upgrade to ${nextTierConfig.displayName} for ${nextTierConfig.limits.maxProjects === Infinity ? 'unlimited' : nextTierConfig.limits.maxProjects} projects.`
            : `${tierConfig.displayName} users cannot add projects. Upgrade to ${nextTierConfig.displayName} to showcase ${nextTierConfig.limits.maxProjects === Infinity ? 'unlimited' : nextTierConfig.limits.maxProjects} projects.`
        };
      
      case 'canUseFAQ':
        const canUseFAQ = limit as boolean;
        return {
          isAllowed: canUseFAQ,
          upgradeReason: canUseFAQ
            ? ''
            : `${tierConfig.displayName} users cannot use the FAQ section. Upgrade to ${nextTierConfig.displayName} to add your custom FAQ.`
        };
      
      default:
        return { isAllowed: true, upgradeReason: '' };
    }
  };

  const getProductsRestriction = () => {
    const currentCount = profile?.products?.filter(p => p.is_active)?.length || 0;
    return checkRestriction('maxProducts', currentCount);
  };

  const getServicesRestriction = () => {
    const currentCount = profile?.services?.filter(s => s.is_active)?.length || 0;
    return checkRestriction('maxServices', currentCount);
  };

  const getLinksRestriction = () => {
    const currentCount = profile?.links?.length || 0;
    return checkRestriction('maxLinks', currentCount);
  };

  const getAnalyzedLinksRestriction = () => {
    const analyzedCount = profile?.links?.filter(link => 
      link.scraped_at && (link.content_analysis || link.scraped_content)
    )?.length || 0;
    return checkRestriction('maxAnalyzedLinks', analyzedCount);
  };

  const getOffersRestriction = () => {
    const currentCount = profile?.offers?.filter(o => o.is_active)?.length || 0;
    return checkRestriction('maxOffers', currentCount);
  };

  const getAsksRestriction = () => {
    const currentCount = profile?.asks?.filter(a => a.is_active)?.length || 0;
    return checkRestriction('maxAsks', currentCount);
  };

  const getProjectsRestriction = () => {
    const currentCount = profile?.projects?.length || 0;
    return checkRestriction('maxProjects', currentCount);
  };

  const getFAQRestriction = () => checkRestriction('canUseFAQ');

  const isFreeUser = !credits || credits.tier === 'free';
  const isStarterUser = credits?.tier === 'starter';
  const isPaidUser = credits?.tier === 'paid';
  const currentTier = credits?.tier || 'free';

  return {
    tierLimits,
    isFreeUser,
    isStarterUser,
    isPaidUser,
    currentTier,
    getProductsRestriction,
    getServicesRestriction,
    getLinksRestriction,
    getAnalyzedLinksRestriction,
    getOffersRestriction,
    getAsksRestriction,
    getProjectsRestriction,
    getFAQRestriction,
  };
};