// Tier Configuration Constants
// This file contains all tier-related settings that can be easily modified

export interface TierLimits {
  maxProducts: number;
  maxServices: number;
  maxLinks: number;
  maxAnalyzedLinks: number;
  maxOffers: number;
  maxAsks: number;
  maxProjects: number;
  canUseFAQ: boolean;
  creditsPerMonth: number;
  additionalCreditsPerMonth?: number;
}

export interface TierConfig {
  name: string;
  displayName: string;
  price?: number;
  currency: string;
  limits: TierLimits;
  features: string[];
}

// Tier Configuration
export const TIER_CONFIGS: Record<string, TierConfig> = {
  free: {
    name: 'free',
    displayName: 'Free',
    currency: 'USD',
    limits: {
      maxProducts: 3,
      maxServices: 3,
      maxLinks: 1,
      maxAnalyzedLinks: 1,
      maxOffers: 0,
      maxAsks: 0,
      maxProjects: 0,
      canUseFAQ: false,
      creditsPerMonth: 10,
    },
    features: [
      '3 Products',
      '3 Services', 
      '1 Professional Link',
      '10 AI Credits/month',
      'Basic Profile',
    ],
  },
  starter: {
    name: 'starter',
    displayName: 'Starter',
    price: 7,
    currency: 'USD',
    limits: {
      maxProducts: 30,
      maxServices: 20,
      maxLinks: Infinity, // Unlimited links
      maxAnalyzedLinks: 2,
      maxOffers: 5,
      maxAsks: 5,
      maxProjects: 30,
      canUseFAQ: true,
      creditsPerMonth: 10,
      additionalCreditsPerMonth: 100,
    },
    features: [
      '30 Products',
      '20 Services',
      'Unlimited Professional Links',
      '2 AI-Analyzed Links',
      '5 Offers',
      '5 Asks',
      '30 Projects',
      'Custom FAQ Section',
      '110 AI Credits/month (10 base + 100 additional)',
      'Priority Support',
    ],
  },
  paid: {
    name: 'paid',
    displayName: 'Pro',
    price: 19,
    currency: 'USD',
    limits: {
      maxProducts: Infinity,
      maxServices: Infinity,
      maxLinks: Infinity,
      maxAnalyzedLinks: Infinity,
      maxOffers: Infinity,
      maxAsks: Infinity,
      maxProjects: Infinity,
      canUseFAQ: true,
      creditsPerMonth: 10,
      additionalCreditsPerMonth: 500,
    },
    features: [
      'Unlimited Products',
      'Unlimited Services',
      'Unlimited Professional Links',
      'Unlimited AI-Analyzed Links',
      'Unlimited Offers',
      'Unlimited Asks',
      'Unlimited Projects',
      'Custom FAQ Section',
      '510 AI Credits/month (10 base + 500 additional)',
      'Advanced Analytics',
      'Priority Support',
      'Custom Branding',
    ],
  },
};

// Helper functions
export const getTierConfig = (tier: string): TierConfig => {
  return TIER_CONFIGS[tier] || TIER_CONFIGS.free;
};

export const getTierLimits = (tier: string): TierLimits => {
  return getTierConfig(tier).limits;
};

export const getTierPrice = (tier: string): number | undefined => {
  return getTierConfig(tier).price;
};

export const getAllTiers = (): TierConfig[] => {
  return Object.values(TIER_CONFIGS);
};

export const getPaidTiers = (): TierConfig[] => {
  return Object.values(TIER_CONFIGS).filter(tier => tier.price && tier.price > 0);
};

// Tier comparison helpers
export const isUpgrade = (fromTier: string, toTier: string): boolean => {
  const tierOrder = ['free', 'starter', 'paid'];
  const fromIndex = tierOrder.indexOf(fromTier);
  const toIndex = tierOrder.indexOf(toTier);
  return toIndex > fromIndex;
};

export const getNextTier = (currentTier: string): string | null => {
  const tierOrder = ['free', 'starter', 'paid'];
  const currentIndex = tierOrder.indexOf(currentTier);
  return currentIndex < tierOrder.length - 1 ? tierOrder[currentIndex + 1] : null;
};

// PayPal Configuration (to be used in Phase 4)
export const PAYPAL_CONFIG = {
  starter: {
    planId: 'STARTER_PLAN_ID', // To be set later when PayPal integration is implemented
    price: TIER_CONFIGS.starter.price,
  },
  paid: {
    planId: 'PRO_PLAN_ID', // To be set later when PayPal integration is implemented
    price: TIER_CONFIGS.paid.price,
  },
};