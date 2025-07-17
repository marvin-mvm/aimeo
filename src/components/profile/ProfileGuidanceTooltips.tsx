import { useState, useEffect } from 'react';
import { OnboardingTooltip } from './OnboardingTooltip';
import { useProfileCompletion } from '@/hooks/useProfileCompletion';

interface ProfileGuidanceTooltipsProps {
  currentSection?: string | null;
}

export const ProfileGuidanceTooltips = ({ currentSection }: ProfileGuidanceTooltipsProps) => {
  const { isNewUser, percentage, missingSections } = useProfileCompletion();
  const [activeTooltip, setActiveTooltip] = useState<string | null>(null);
  const [dismissedTooltips, setDismissedTooltips] = useState<Set<string>>(new Set());

  useEffect(() => {
    // Show guidance tooltips for new users
    if (isNewUser && percentage < 30) {
      const timer = setTimeout(() => {
        if (!dismissedTooltips.has('welcome') && !activeTooltip) {
          setActiveTooltip('welcome');
        }
      }, 2000);
      return () => clearTimeout(timer);
    }
  }, [isNewUser, percentage, dismissedTooltips, activeTooltip]);

  const handleDismissTooltip = (tooltipId: string) => {
    setDismissedTooltips(prev => new Set([...prev, tooltipId]));
    setActiveTooltip(null);
    
    // Show next tooltip in sequence
    if (tooltipId === 'welcome' && missingSections.includes('basic-info')) {
      setTimeout(() => setActiveTooltip('basic-info'), 1000);
    }
  };

  const tooltips = {
    welcome: {
      title: "Welcome to Your Profile! 👋",
      description: "Let's get started building your professional profile. We'll guide you through each step to create an amazing presence."
    },
    'basic-info': {
      title: "Start with Basic Info 📝",
      description: "Add your name and professional bio to help people understand who you are and what you do."
    },
    links: {
      title: "Add Your Portfolio 🔗", 
      description: "Showcase your work by adding links to your website, LinkedIn, GitHub, or other professional profiles."
    },
    products: {
      title: "Showcase Your Products 📦",
      description: "List the products or services you offer to attract potential clients and collaborators."
    },
    'ai-summary': {
      title: "Generate AI Summary ✨",
      description: "Once you've added your content, generate an AI-powered summary that highlights your unique strengths."
    }
  };

  if (!activeTooltip || !tooltips[activeTooltip as keyof typeof tooltips]) {
    return null;
  }

  const tooltip = tooltips[activeTooltip as keyof typeof tooltips];

  return (
    <div className="relative">
      <OnboardingTooltip
        isVisible={!!activeTooltip}
        onDismiss={() => handleDismissTooltip(activeTooltip)}
        title={tooltip.title}
        description={tooltip.description}
        position="bottom"
      />
    </div>
  );
};