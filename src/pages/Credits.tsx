import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import Header from "@/components/Header";
import { useCredits } from "@/hooks/useCredits";
import { useUserProfile } from "@/hooks/useUserProfile";
import { useProfileData } from "@/hooks/useProfileData";
import { CreditConsumptionHistory } from "@/components/billing/CreditConsumptionHistory";
import { ChatbotCreditAllocation } from "@/components/billing/ChatbotCreditAllocation";
import { ChatbotSettingsCard } from "@/components/profile/ChatbotSettingsCard";

type TabType = 'search' | 'profile';

const Credits = () => {
  const navigate = useNavigate();
  const { credits } = useCredits();
  const { userProfile, user } = useUserProfile();
  const { profile } = useProfileData();

  const handleCreateProfileClick = () => {
    if (user) {
      navigate('/myprofile');
    } else {
      navigate('/auth');
    }
  };

  const handleTabChange = (tab: TabType) => {
    if (tab === 'search') {
      navigate('/ai-search');
    }
  };

  return (
    <>
      <Header
        user={user}
        userProfile={userProfile}
        activeTab="search"
        onTabChange={handleTabChange}
        onCreateProfileClick={handleCreateProfileClick}
      />
      <div className="min-h-screen bg-background">
        <div className="container max-w-4xl mx-auto px-4 py-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-foreground mb-2">Credits</h1>
            <p className="text-muted-foreground">
              Manage your credits and view your consumption history
            </p>
          </div>

          <div className="space-y-6">
            <ChatbotCreditAllocation />
            
            {/* Personal Chatbot Settings - Only show if user is authenticated and has a profile */}
            {user && (profile as any)?.id && (
              <ChatbotSettingsCard profileId={(profile as any).id} />
            )}
            
            <CreditConsumptionHistory />
          </div>
        </div>
      </div>
    </>
  );
};

export default Credits;