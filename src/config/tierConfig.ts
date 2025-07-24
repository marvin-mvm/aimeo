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
  const tierOrder = ['free', 'starter'];
  const fromIndex = tierOrder.indexOf(fromTier);
  const toIndex = tierOrder.indexOf(toTier);
  return toIndex > fromIndex;
};

export const getNextTier = (currentTier: string): string | null => {
  const tierOrder = ['free', 'starter'];
  const currentIndex = tierOrder.indexOf(currentTier);
  return currentIndex < tierOrder.length - 1 ? tierOrder[currentIndex + 1] : null;
};

// PayPal Configuration
export const PAYPAL_CONFIG = {
  // Environment configuration
  environment: 'production', // Change to 'sandbox' for testing
  
  // Plan IDs - Create these in your PayPal dashboard for production
  plans: {
    starter: {
      sandbox: 'P-STARTER-SANDBOX-PLAN-ID',
      production: 'P-7TC32355LF948341BNCASIXA' // Update this with your actual production plan ID
    },
    paid: {
      sandbox: 'P-PRO-SANDBOX-PLAN-ID', 
      production: 'P-PRO-PRODUCTION-PLAN-ID' // Update this with your actual production plan ID
    }
  },
  
  // URLs
  urls: {
    sandbox: {
      oauth: 'https://api-m.sandbox.paypal.com/v1/oauth2/token',
      subscriptions: 'https://api-m.sandbox.paypal.com/v1/billing/subscriptions'
    },
    production: {
      oauth: 'https://api-m.paypal.com/v1/oauth2/token',
      subscriptions: 'https://api-m.paypal.com/v1/billing/subscriptions'
    }
  }
};

// Helper functions
export const getPayPalPlanId = (tier: 'starter' | 'paid'): string => {
  const env = PAYPAL_CONFIG.environment;
  return PAYPAL_CONFIG.plans[tier][env];
};

export const getPayPalUrls = () => {
  const env = PAYPAL_CONFIG.environment;
  return PAYPAL_CONFIG.urls[env];
};