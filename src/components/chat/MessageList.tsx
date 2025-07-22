
import { forwardRef } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Message } from "@/types/chat";
import { ProfileCard } from "./ProfileCard";
import { ProductCard } from "./ProductCard";
import { ServiceCard } from "./ServiceCard";
import { AskCard } from "./AskCard";
import { OfferCard } from "./OfferCard";
import { IndividualAskCard } from "./IndividualAskCard";
import { IndividualOfferCard } from "./IndividualOfferCard";
import { PublicProductCard } from "@/components/profile/public/PublicProductCard";
import { PublicServiceCard } from "@/components/profile/public/PublicServiceCard";

interface MessageListProps {
  messages: Message[];
  isLoading: boolean;
  onViewProfile: (profileId: string) => void;
}

export const MessageList = forwardRef<HTMLDivElement, MessageListProps>(
  ({ messages, isLoading, onViewProfile }, ref) => {
    return (
      <ScrollArea ref={ref} className="h-full p-4"> {/* Changed from flex-1 to h-full for explicit height */}
        <div className="max-w-4xl mx-auto space-y-6 pb-48">{/* Increased padding to account for floating chat */}
          {messages.map((message) => (
            <div key={message.id}>
              <div className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'} mb-4`}>
                <div className={`max-w-[80%] p-4 rounded-2xl ${
                  message.type === 'user' 
                    ? 'bg-blue-600 text-white ml-auto' 
                    : 'bg-gray-100 text-gray-900'
                }`}>
                  <div className="whitespace-pre-wrap text-sm leading-relaxed">
                    {message.content}
                  </div>
                  <div className="text-xs opacity-70 mt-2">
                    {message.timestamp.toLocaleTimeString()}
                  </div>
                </div>
              </div>
              
              {/* Profile cards section */}
              {message.profiles && message.profiles.length > 0 && (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mb-4">
                  {message.profiles.map((profile) => {
                    // Use appropriate card component based on search type
                    if (message.searchType === 'products') {
                      // Render individual product cards instead of profile cards
                      const activeProducts = profile.products?.filter(product => product.is_active !== false) || [];
                      return activeProducts.map((product) => (
                        <PublicProductCard
                          key={`${profile.id}-${product.id}`}
                          product={product}
                          profile={profile}
                          onViewProfile={onViewProfile}
                        />
                      ));
                    } else if (message.searchType === 'services') {
                      // Render individual service cards instead of profile cards
                      const activeServices = profile.services?.filter(service => service.is_active !== false) || [];
                      return activeServices.map((service) => (
                        <PublicServiceCard
                          key={`${profile.id}-${service.id}`}
                          service={service}
                          profile={profile}
                          onViewProfile={onViewProfile}
                        />
                      ));
                    } else if (message.searchType === 'asks') {
                      // Render individual ask cards instead of profile cards
                      const activeAsks = profile.asks?.filter(ask => ask.is_active !== false) || [];
                      return activeAsks.map((ask) => (
                        <IndividualAskCard
                          key={`${profile.id}-${ask.id}`}
                          ask={ask}
                          profile={profile}
                          onViewProfile={onViewProfile}
                        />
                      ));
                    } else if (message.searchType === 'offers') {
                      // Render individual offer cards instead of profile cards
                      const activeOffers = profile.offers?.filter(offer => offer.is_active !== false) || [];
                      return activeOffers.map((offer) => (
                        <IndividualOfferCard
                          key={`${profile.id}-${offer.id}`}
                          offer={offer}
                          profile={profile}
                          onViewProfile={onViewProfile}
                        />
                      ));
                    } else {
                      return (
                        <ProfileCard
                          key={profile.id}
                          profile={profile}
                          onViewProfile={onViewProfile}
                        />
                      );
                    }
                  })}
                </div>
              )}
            </div>
          ))}
        </div>
      </ScrollArea>
    );
  }
);

MessageList.displayName = "MessageList";
