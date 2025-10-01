import React, { createContext, useContext, useMemo, useEffect } from 'react';
import { useCredits } from '@/hooks/useCredits';
import { useTierSync } from '@/hooks/useTierSync';
import { getTierLimits, getTierConfig } from '@/config/tierConfig';
import type { TierLimits } from '@/config/tierConfig';
import { ProfileData } from '@/types/profile';

export interface TierRestriction {
  isAllowed: boolean;
  remainingCount?: number;
  upgradeReason: string;
}

interface TierContextValue {
  credits: any;
  loading: boolean;
  isInitialized: boolean;
  tierLimits: TierLimits;
  isFreeUser: boolean;
  isStarterUser: boolean;
  isPaidUser: boolean;
  currentTier: string;
  
  // Pre-computed restrictions for common use cases
  getProductsRestriction: (profile?: ProfileData) => TierRestriction;
  getServicesRestriction: (profile?: ProfileData) => TierRestriction;
  getLinksRestriction: (profile?: ProfileData) => TierRestriction;
  getAnalyzedLinksRestriction: (profile?: ProfileData) => TierRestriction;
  getOffersRestriction: (profile?: ProfileData) => TierRestriction;
  getAsksRestriction: (profile?: ProfileData) => TierRestriction;
  getProjectsRestriction: (profile?: ProfileData) => TierRestriction;
  getFAQRestriction: () => TierRestriction;
}

const TierContext = createContext<TierContextValue | undefined>(undefined);

export const TierProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { credits, loading } = useCredits();
  const { syncTier } = useTierSync();

  // Auto-sync tier if there seems to be an inconsistency
  useEffect(() => {
    if (!loading && credits) {
      // Check for potential tier inconsistency
      const hasActiveSubscription = credits.subscription_status === 'active';
      const hasAdditionalCredits = credits.additional_credits_total > 0;
      const isStarterTier = credits.tier === 'starter';
      
      if (hasActiveSubscription && hasAdditionalCredits && !isStarterTier) {
        console.log('Detected tier inconsistency, attempting sync...');
        syncTier();
      }
    }
  }, [credits, loading, syncTier]);

  const value = useMemo(() => {
    // Check if we have initialized credits data
    const isInitialized = !loading && credits !== null;
    
    // CRITICAL FIX: Don't assume "free" tier while loading
    // Only use tier data after it's been confirmed from the API
    const userTier = isInitialized ? (credits?.tier || 'free') : null;
    const tierLimits = getTierLimits(userTier || 'free');
    const tierConfig = getTierConfig(userTier || 'free');
    const nextTier = userTier === 'free' ? 'starter' : null;
    const nextTierConfig = nextTier ? getTierConfig(nextTier) : null;
    const isMaxTier = userTier === 'starter';

    // CRITICAL FIX: Only set these flags after initialization
    // This prevents showing upgrade prompts to paid users during loading
    const isFreeUser = isInitialized && credits?.tier === 'free';
    const isStarterUser = isInitialized && credits?.tier === 'starter';
    const isPaidUser = isInitialized && credits?.tier === 'starter';

    // Debug logging for tier detection
    console.log('TierContext Debug:', {
      credits: credits,
      userTier,
      isFreeUser,
      isStarterUser,
      isPaidUser,
      subscriptionStatus: credits?.subscription_status
    });

    // Pre-computed static restrictions for instant display
    const freeUserStaticRestrictions = {
      offers: {
        isAllowed: false,
        upgradeReason: "Free users cannot add offers. Upgrade to Starter to create 5 offers."
      },
      asks: {
        isAllowed: false,
        upgradeReason: "Free users cannot add asks. Upgrade to Starter to create 5 asks."
      },
      projects: {
        isAllowed: false,
        upgradeReason: "Free users cannot add projects. Upgrade to Starter to showcase 30 projects."
      },
      faq: {
        isAllowed: false,
        upgradeReason: "Free users cannot use the FAQ section. Upgrade to Starter to add your custom FAQ."
      }
    };

    // Pre-computed static restrictions for Starter users (instant display)
    const starterUserStaticRestrictions = {
      offers: {
        isAllowed: true,
        upgradeReason: ""
      },
      asks: {
        isAllowed: true,
        upgradeReason: ""
      },
      projects: {
        isAllowed: true,
        upgradeReason: ""
      },
      faq: {
        isAllowed: true,
        upgradeReason: ""
      }
    };

    const createRestriction = (
      type: keyof TierLimits,
      currentCount = 0
    ): TierRestriction => {
      const limit = tierLimits[type];

      switch (type) {
        case 'maxProducts':
          const productLimit = limit as number;
          const productUpgradeText = nextTierConfig ? 
            `Upgrade to ${nextTierConfig.displayName} for ${nextTierConfig.limits.maxProducts === Infinity ? 'unlimited' : nextTierConfig.limits.maxProducts} products.` :
            (isMaxTier ? 'This is the maximum limit for the highest tier.' : 'You have reached the maximum limit for your current tier.');
          return {
            isAllowed: currentCount < productLimit,
            remainingCount: productLimit === Infinity ? Infinity : Math.max(0, productLimit - currentCount),
            upgradeReason: `${tierConfig.displayName} users can only have ${productLimit === Infinity ? 'unlimited' : productLimit} products. ${productUpgradeText}`
          };
        
        case 'maxServices':
          const serviceLimit = limit as number;
          const serviceUpgradeText = nextTierConfig ? 
            `Upgrade to ${nextTierConfig.displayName} for ${nextTierConfig.limits.maxServices === Infinity ? 'unlimited' : nextTierConfig.limits.maxServices} services.` :
            (isMaxTier ? 'This is the maximum limit for the highest tier.' : 'You have reached the maximum limit for your current tier.');
          return {
            isAllowed: currentCount < serviceLimit,
            remainingCount: serviceLimit === Infinity ? Infinity : Math.max(0, serviceLimit - currentCount),
            upgradeReason: `${tierConfig.displayName} users can only have ${serviceLimit === Infinity ? 'unlimited' : serviceLimit} services. ${serviceUpgradeText}`
          };
        
        case 'maxLinks':
          const linkLimit = limit as number;
          const linkUpgradeText = nextTierConfig ? 
            `Upgrade to ${nextTierConfig.displayName} for ${nextTierConfig.limits.maxLinks === Infinity ? 'unlimited' : nextTierConfig.limits.maxLinks} links.` :
            'You have reached the maximum limit for your current tier.';
          return {
            isAllowed: currentCount < linkLimit,
            remainingCount: linkLimit === Infinity ? Infinity : Math.max(0, linkLimit - currentCount),
            upgradeReason: `${tierConfig.displayName} users can only have ${linkLimit === Infinity ? 'unlimited' : linkLimit} ${linkLimit === 1 ? 'link' : 'links'}. ${linkUpgradeText}`
          };
        
        case 'maxAnalyzedLinks':
          const analyzedLinkLimit = limit as number;
          const analyzedLinkUpgradeText = nextTierConfig ? 
            `Upgrade to ${nextTierConfig.displayName} for ${nextTierConfig.limits.maxAnalyzedLinks === Infinity ? 'unlimited' : nextTierConfig.limits.maxAnalyzedLinks} analyzed links.` :
            'You have reached the maximum limit for your current tier.';
          return {
            isAllowed: currentCount < analyzedLinkLimit,
            remainingCount: analyzedLinkLimit === Infinity ? Infinity : Math.max(0, analyzedLinkLimit - currentCount),
            upgradeReason: `${tierConfig.displayName} users can only have ${analyzedLinkLimit === Infinity ? 'unlimited' : analyzedLinkLimit} analyzed ${analyzedLinkLimit === 1 ? 'link' : 'links'}. ${analyzedLinkUpgradeText}`
          };
        
        case 'maxOffers':
          const offerLimit = limit as number;
          const canAddOffers = offerLimit > 0;
          const offerUpgradeText = nextTierConfig ? 
            `Upgrade to ${nextTierConfig.displayName} for ${nextTierConfig.limits.maxOffers === Infinity ? 'unlimited' : nextTierConfig.limits.maxOffers} offers.` :
            (isMaxTier ? 'This is the maximum limit for the highest tier.' : 'You have reached the maximum limit for your current tier.');
          const offerCreateText = nextTierConfig ?
            `Upgrade to ${nextTierConfig.displayName} to create ${nextTierConfig.limits.maxOffers === Infinity ? 'unlimited' : nextTierConfig.limits.maxOffers} offers.` :
            'Upgrade to a higher tier to create offers.';
          return {
            isAllowed: canAddOffers && currentCount < offerLimit,
            remainingCount: offerLimit === Infinity ? Infinity : Math.max(0, offerLimit - currentCount),
            upgradeReason: canAddOffers 
              ? `${tierConfig.displayName} users can only have ${offerLimit === Infinity ? 'unlimited' : offerLimit} offers. ${offerUpgradeText}`
              : `${tierConfig.displayName} users cannot add offers. ${offerCreateText}`
          };
        
        case 'maxAsks':
          const askLimit = limit as number;
          const canAddAsks = askLimit > 0;
          const askUpgradeText = nextTierConfig ? 
            `Upgrade to ${nextTierConfig.displayName} for ${nextTierConfig.limits.maxAsks === Infinity ? 'unlimited' : nextTierConfig.limits.maxAsks} asks.` :
            (isMaxTier ? 'This is the maximum limit for the highest tier.' : 'You have reached the maximum limit for your current tier.');
          const askCreateText = nextTierConfig ?
            `Upgrade to ${nextTierConfig.displayName} to create ${nextTierConfig.limits.maxAsks === Infinity ? 'unlimited' : nextTierConfig.limits.maxAsks} asks.` :
            'Upgrade to a higher tier to create asks.';
          return {
            isAllowed: canAddAsks && currentCount < askLimit,
            remainingCount: askLimit === Infinity ? Infinity : Math.max(0, askLimit - currentCount),
            upgradeReason: canAddAsks
              ? `${tierConfig.displayName} users can only have ${askLimit === Infinity ? 'unlimited' : askLimit} asks. ${askUpgradeText}`
              : `${tierConfig.displayName} users cannot add asks. ${askCreateText}`
          };
        
        case 'maxProjects':
          const projectLimit = limit as number;
          const canAddProjects = projectLimit > 0;
          const projectUpgradeText = nextTierConfig ? 
            `Upgrade to ${nextTierConfig.displayName} for ${nextTierConfig.limits.maxProjects === Infinity ? 'unlimited' : nextTierConfig.limits.maxProjects} projects.` :
            (isMaxTier ? 'This is the maximum limit for the highest tier.' : 'You have reached the maximum limit for your current tier.');
          const projectCreateText = nextTierConfig ?
            `Upgrade to ${nextTierConfig.displayName} to showcase ${nextTierConfig.limits.maxProjects === Infinity ? 'unlimited' : nextTierConfig.limits.maxProjects} projects.` :
            'Upgrade to a higher tier to showcase projects.';
          return {
            isAllowed: canAddProjects && currentCount < projectLimit,
            remainingCount: projectLimit === Infinity ? Infinity : Math.max(0, projectLimit - currentCount),
            upgradeReason: canAddProjects
              ? `${tierConfig.displayName} users can only have ${projectLimit === Infinity ? 'unlimited' : projectLimit} projects. ${projectUpgradeText}`
              : `${tierConfig.displayName} users cannot add projects. ${projectCreateText}`
          };
        
        case 'canUseFAQ':
          const canUseFAQ = limit as boolean;
          const faqUpgradeText = nextTierConfig ?
            `Upgrade to ${nextTierConfig.displayName} to add your custom FAQ.` :
            'Upgrade to a higher tier to use the FAQ section.';
          return {
            isAllowed: canUseFAQ,
            upgradeReason: canUseFAQ
              ? ''
              : `${tierConfig.displayName} users cannot use the FAQ section. ${faqUpgradeText}`
          };
        
        default:
          return { isAllowed: true, upgradeReason: '' };
      }
    };

    return {
      credits,
      loading,
      isInitialized,
      tierLimits,
      isFreeUser,
      isStarterUser,
      isPaidUser,
      currentTier: userTier || 'free',
      
      getProductsRestriction: (profile?: ProfileData) => {
        const currentCount = profile?.products?.filter(p => p.is_active)?.length || 0;
        return createRestriction('maxProducts', currentCount);
      },
      
      getServicesRestriction: (profile?: ProfileData) => {
        const currentCount = profile?.services?.filter(s => s.is_active)?.length || 0;
        return createRestriction('maxServices', currentCount);
      },
      
      getLinksRestriction: (profile?: ProfileData) => {
        const currentCount = profile?.links?.length || 0;
        return createRestriction('maxLinks', currentCount);
      },
      
      getAnalyzedLinksRestriction: (profile?: ProfileData) => {
        const analyzedCount = profile?.links?.filter(link => 
          link.scraped_at && (link.content_analysis || link.scraped_content)
        )?.length || 0;
        return createRestriction('maxAnalyzedLinks', analyzedCount);
      },
      
      getOffersRestriction: (profile?: ProfileData) => {
        // Use pre-computed static restrictions for instant display
        if (isFreeUser) {
          return freeUserStaticRestrictions.offers;
        }
        if (isStarterUser) {
          return starterUserStaticRestrictions.offers;
        }
        const currentCount = profile?.offers?.filter(o => o.is_active)?.length || 0;
        return createRestriction('maxOffers', currentCount);
      },
      
      getAsksRestriction: (profile?: ProfileData) => {
        // Use pre-computed static restrictions for instant display
        if (isFreeUser) {
          return freeUserStaticRestrictions.asks;
        }
        if (isStarterUser) {
          return starterUserStaticRestrictions.asks;
        }
        const currentCount = profile?.asks?.filter(a => a.is_active)?.length || 0;
        return createRestriction('maxAsks', currentCount);
      },
      
      getProjectsRestriction: (profile?: ProfileData) => {
        // Use pre-computed static restrictions for instant display
        if (isFreeUser) {
          return freeUserStaticRestrictions.projects;
        }
        if (isStarterUser) {
          return starterUserStaticRestrictions.projects;
        }
        const currentCount = profile?.projects?.length || 0;
        return createRestriction('maxProjects', currentCount);
      },
      
      getFAQRestriction: () => {
        // Use pre-computed static restrictions for instant display
        if (isFreeUser) {
          return freeUserStaticRestrictions.faq;
        }
        if (isStarterUser) {
          return starterUserStaticRestrictions.faq;
        }
        return createRestriction('canUseFAQ');
      },
    };
  }, [credits, loading]);

  return (
    <TierContext.Provider value={value}>
      {children}
    </TierContext.Provider>
  );
};

export const useTierContext = () => {
  const context = useContext(TierContext);
  if (context === undefined) {
    throw new Error('useTierContext must be used within a TierProvider');
  }
  return context;
};