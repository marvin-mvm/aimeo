import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Handshake, MessageCircleQuestion, Plus, Edit } from "lucide-react";
import { ProfileData } from "@/types/profile";
import { Offer } from "@/types/offer";
import { Ask } from "@/types/ask";
import { useTierRestrictions } from "@/hooks/useTierRestrictions";
import { UpgradePrompt } from "@/components/ui/upgrade-prompt";

interface ProfileOffersAsksTabbedProps {
  profile: ProfileData;
  onEditOffers: () => void;
  onEditAsks: () => void;
  onEditOffer?: (offerId: string) => void;
  onEditAsk?: (askId: string) => void;
  activeTab?: 'offers' | 'asks';
  onTabChange?: (tab: 'offers' | 'asks') => void;
}

export const ProfileOffersAsksTabbed = ({ profile, onEditOffers, onEditAsks, onEditOffer, onEditAsk, activeTab = 'offers', onTabChange }: ProfileOffersAsksTabbedProps) => {
  const offers = (profile as any).offers || [];
  const asks = (profile as any).asks || [];
  const activeOffers = offers.filter((offer: Offer) => offer.is_active !== false && offer.text.trim());
  const activeAsks = asks.filter((ask: Ask) => ask.is_active !== false && ask.text.trim());
  const { getOffersRestriction, getAsksRestriction } = useTierRestrictions(profile);

  const renderOffersList = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="font-medium text-sm">Offers ({activeOffers.length})</h4>
      </div>
      
      {activeOffers.length > 0 ? (
        <div className="space-y-3">
          {activeOffers.map((offer: Offer) => (
            <div key={offer.id} className="flex items-start gap-3 p-3 border rounded-lg">
              {offer.cover_photo_url && (
                <div className="w-12 h-12 bg-gray-100 rounded-md overflow-hidden flex-shrink-0">
                  <img 
                    src={offer.cover_photo_url} 
                    alt="Offer cover" 
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                </div>
              )}
              
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <h5 className="font-medium text-sm truncate">{offer.text}</h5>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <Badge variant="secondary" className="text-xs">
                      Offer
                    </Badge>
                    {onEditOffer && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onEditOffer(offer.id)}
                        className="h-6 w-6 p-0"
                      >
                        <Edit className="w-3 h-3" />
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        (() => {
          const restriction = getOffersRestriction();
          // For free users who can't add offers, don't show empty state message
          if (!restriction.isAllowed) {
            return null;
          }
          
          return (
            <div className="text-center py-6">
              <Handshake className="w-8 h-8 text-gray-300 mx-auto mb-2" />
              <p className="text-gray-500 text-sm mb-3">No offers yet</p>
            </div>
          );
        })()
      )}
      
      <div className="pt-4">
        {(() => {
          const restriction = getOffersRestriction();
          if (!restriction.isAllowed) {
            return <UpgradePrompt reason={restriction.upgradeReason} />;
          }
          
          return (
            <Button onClick={onEditOffers} variant="outline" size="sm" className="w-full">
              <Plus className="w-4 h-4 mr-2" />
              Add Offer
            </Button>
          );
        })()}
      </div>
    </div>
  );

  const renderAsksList = () => (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h4 className="font-medium text-sm">Asks ({activeAsks.length})</h4>
      </div>
      
      {activeAsks.length > 0 ? (
        <div className="space-y-3">
          {activeAsks.map((ask: Ask) => (
            <div key={ask.id} className="flex items-start gap-3 p-3 border rounded-lg">
              {ask.cover_photo_url && (
                <div className="w-12 h-12 bg-gray-100 rounded-md overflow-hidden flex-shrink-0">
                  <img 
                    src={ask.cover_photo_url} 
                    alt="Ask cover" 
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                </div>
              )}
              
              <div className="flex-1 min-w-0">
                <div className="flex items-start justify-between gap-2">
                  <h5 className="font-medium text-sm truncate">{ask.text}</h5>
                  <div className="flex items-center gap-2 flex-shrink-0">
                    <Badge variant="secondary" className="text-xs">
                      Ask
                    </Badge>
                    {onEditAsk && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onEditAsk(ask.id)}
                        className="h-6 w-6 p-0"
                      >
                        <Edit className="w-3 h-3" />
                      </Button>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        (() => {
          const restriction = getAsksRestriction();
          // For free users who can't add asks, don't show empty state message
          if (!restriction.isAllowed) {
            return null;
          }
          
          return (
            <div className="text-center py-6">
              <MessageCircleQuestion className="w-8 h-8 text-gray-300 mx-auto mb-2" />
              <p className="text-gray-500 text-sm mb-3">No asks yet</p>
            </div>
          );
        })()
      )}
      
      <div className="pt-4">
        {(() => {
          const restriction = getAsksRestriction();
          if (!restriction.isAllowed) {
            return <UpgradePrompt reason={restriction.upgradeReason} />;
          }
          
          return (
            <Button onClick={onEditAsks} variant="outline" size="sm" className="w-full">
              <Plus className="w-4 h-4 mr-2" />
              Add Ask
            </Button>
          );
        })()}
      </div>
    </div>
  );

  return (
    <Card>
      <CardContent className="p-6">
        <Tabs value={activeTab} onValueChange={onTabChange} className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="offers" className="flex items-center gap-2">
              <Handshake className="w-4 h-4" />
              Offers
            </TabsTrigger>
            <TabsTrigger value="asks" className="flex items-center gap-2">
              <MessageCircleQuestion className="w-4 h-4" />
              Asks
            </TabsTrigger>
          </TabsList>
          
          <TabsContent value="offers" className="mt-4">
            {renderOffersList()}
          </TabsContent>
          
          <TabsContent value="asks" className="mt-4">
            {renderAsksList()}
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
};