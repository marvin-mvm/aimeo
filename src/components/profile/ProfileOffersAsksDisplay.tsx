
import { ProfileData } from "@/types/profile";
import { ProfileOffersAsksTabbed } from "./ProfileOffersAsksTabbed";
import { OfferManagement } from "./OfferManagement";
import { AskManagement } from "./AskManagement";
import { useState } from "react";

interface ProfileOffersAsksDisplayProps {
  profile: ProfileData;
  onUpdate: (updates: Partial<ProfileData>) => void;
  isProfileSaved?: boolean;
  profileId?: string;
}

export const ProfileOffersAsksDisplay = ({ 
  profile, 
  onUpdate, 
  isProfileSaved = false, 
  profileId 
}: ProfileOffersAsksDisplayProps) => {
  const [editingMode, setEditingMode] = useState(false);
  const [currentView, setCurrentView] = useState<'list' | 'edit-offers' | 'edit-asks'>('list');
  const [autoAddOffer, setAutoAddOffer] = useState(false);
  const [autoAddAsk, setAutoAddAsk] = useState(false);
  const [editingOfferId, setEditingOfferId] = useState<string | null>(null);
  const [editingAskId, setEditingAskId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'offers' | 'asks'>('offers');

  const handleEditOffers = () => {
    setActiveTab('offers');
    setCurrentView('edit-offers');
    setEditingMode(true);
    setAutoAddOffer(true);
    setEditingOfferId(null);
  };

  const handleEditAsks = () => {
    setActiveTab('asks');
    setCurrentView('edit-asks');
    setEditingMode(true);
    setAutoAddAsk(true);
    setEditingAskId(null);
  };

  const handleEditOffer = (offerId: string) => {
    setActiveTab('offers');
    setEditingOfferId(offerId);
    setCurrentView('edit-offers');
    setEditingMode(true);
    setAutoAddOffer(false);
  };

  const handleEditAsk = (askId: string) => {
    setActiveTab('asks');
    setEditingAskId(askId);
    setCurrentView('edit-asks');
    setEditingMode(true);
    setAutoAddAsk(false);
  };

  const handleBackToList = () => {
    setCurrentView('list');
    setEditingMode(false);
    setAutoAddOffer(false);
    setAutoAddAsk(false);
    setEditingOfferId(null);
    setEditingAskId(null);
  };

  if (currentView === 'edit-offers') {
    return (
      <OfferManagement
        profile={profile}
        onUpdate={onUpdate}
        isProfileSaved={isProfileSaved}
        profileId={profileId}
        hideHeader={true}
        onBackToList={handleBackToList}
        editingMode={editingMode}
        setEditingMode={setEditingMode}
        autoAddOffer={autoAddOffer}
        editingOfferId={editingOfferId || undefined}
      />
    );
  }

  if (currentView === 'edit-asks') {
    return (
      <AskManagement
        profile={profile}
        onUpdate={onUpdate}
        isProfileSaved={isProfileSaved}
        profileId={profileId}
        hideHeader={true}
        onBackToList={handleBackToList}
        editingMode={editingMode}
        setEditingMode={setEditingMode}
        autoAddAsk={autoAddAsk}
        editingAskId={editingAskId || undefined}
      />
    );
  }

  return (
    <ProfileOffersAsksTabbed
      profile={profile}
      onEditOffers={handleEditOffers}
      onEditAsks={handleEditAsks}
      onEditOffer={handleEditOffer}
      onEditAsk={handleEditAsk}
      activeTab={activeTab}
      onTabChange={setActiveTab}
    />
  );
};
