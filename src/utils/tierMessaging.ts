import { getTierConfig } from '@/config/tierConfig';

export interface TierMessage {
  title: string;
  description: string;
  action: string;
  variant: 'info' | 'warning' | 'success';
}

export const getTierUpgradeMessage = (currentTier: string, feature?: string): TierMessage => {
  const nextTier = currentTier === 'free' ? 'starter' : 'paid';
  const nextTierConfig = getTierConfig(nextTier);
  
  const baseMessage = {
    free: {
      title: 'Upgrade to Starter',
      description: feature 
        ? `This feature requires a Starter subscription. Get ${nextTierConfig.features.join(', ')} and more.`
        : `Unlock more features with Starter tier. Only $${nextTierConfig.price}/month.`,
      action: 'Subscribe to Starter',
      variant: 'info' as const
    },
    starter: {
      title: 'Upgrade to Pro',
      description: feature
        ? `This feature requires a Pro subscription. Get unlimited access to everything.`
        : `Get unlimited access with Pro tier. Only $${nextTierConfig.price}/month.`,
      action: 'Upgrade to Pro',
      variant: 'info' as const
    }
  };

  return baseMessage[currentTier as keyof typeof baseMessage] || baseMessage.free;
};

export const getTierDisplayName = (tier: string): string => {
  switch (tier) {
    case 'starter':
      return 'Starter';
    case 'paid':
      return 'Pro';
    default:
      return 'Free';
  }
};

export const getTierFeatureStatus = (tier: string, feature: string): 'available' | 'limited' | 'unavailable' => {
  const config = getTierConfig(tier);
  
  // Define feature availability based on tier limits
  const featureMap: Record<string, keyof typeof config.limits> = {
    'products': 'maxProducts',
    'services': 'maxServices',
    'offers': 'maxOffers',
    'asks': 'maxAsks',
    'projects': 'maxProjects',
    'faq': 'canUseFAQ',
    'analyzed_links': 'maxAnalyzedLinks'
  };

  const limitKey = featureMap[feature];
  if (!limitKey) return 'available';

  const limit = config.limits[limitKey];
  
  if (typeof limit === 'boolean') {
    return limit ? 'available' : 'unavailable';
  }
  
  if (typeof limit === 'number') {
    if (limit === 0) return 'unavailable';
    if (limit === Infinity) return 'available';
    return 'limited';
  }
  
  return 'available';
};

export const getCreditsDisplayText = (baseCredits: number, additionalCredits: number, tier: string): string => {
  const total = baseCredits + additionalCredits;
  
  if (additionalCredits > 0) {
    return `${total} credits (${baseCredits} base + ${additionalCredits} ${getTierDisplayName(tier)})`;
  }
  
  return `${total} credits`;
};