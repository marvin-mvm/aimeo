
import { forwardRef } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Message } from "@/types/chat";
import { ProfileShowcaseCard } from "@/components/profile/ProfileShowcaseCard";
import { ProductCard } from "./ProductCard";
import { ServiceCard } from "./ServiceCard";
import { AskCard } from "./AskCard";
import { OfferCard } from "./OfferCard";
import { IndividualAskCard } from "./IndividualAskCard";
import { IndividualOfferCard } from "./IndividualOfferCard";
import { IndividualServiceCard } from "./IndividualServiceCard";
import { IndividualProductCard } from "./IndividualProductCard";
import { PublicProductCard } from "@/components/profile/public/PublicProductCard";
import { PublicServiceCard } from "@/components/profile/public/PublicServiceCard";
import { PublicAskCard } from "@/components/profile/public/PublicAskCard";
import { PublicOfferCard } from "@/components/profile/public/PublicOfferCard";

interface MessageListProps {
  messages: Message[];
  isLoading: boolean;
  onViewProfile: (profileId: string) => void;
}

export const MessageList = forwardRef<HTMLDivElement, MessageListProps>(
  ({ messages, isLoading, onViewProfile }, ref) => {
    return (
      <ScrollArea ref={ref} className="h-full p-4"> {/* Changed from flex-1 to h-full for explicit height */}
        <div className="max-w-4xl mx-auto space-y-6 pt-8 pb-48">{/* Added top padding and increased bottom padding for floating chat */}
          {messages.map((message) => (
            <div key={message.id}>
              <div className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'} mb-4`}>
                <div className={`max-w-[80%] p-4 rounded-2xl ${
                  message.type === 'user' 
                    ? 'bg-indigo-600 text-white ml-auto' 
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
                      return activeProducts.map((product) => {
                        // Normalize data structure to match profile page format
                        const normalizedProduct = {
                          id: product.id,
                          title: product.title,
                          description: product.description,
                          price: product.price,
                          currency: product.currency,
                          image_url: product.image_url,
                          external_link: product.external_link,
                          is_active: product.is_active
                        };
                        return (
                          <PublicProductCard
                            key={`${profile.id}-${product.id}`}
                            product={normalizedProduct}
                          />
                        );
                      });
                    } else if (message.searchType === 'services') {
                      // Render individual service cards instead of profile cards
                      const activeServices = profile.services?.filter(service => service.is_active !== false) || [];
                      return activeServices.map((service) => {
                        // Normalize data structure to match profile page format
                        const normalizedService = {
                          id: service.id,
                          title: service.title,
                          description: service.description,
                          price: service.price,
                          currency: service.currency,
                          image_url: service.image_url,
                          external_link: service.external_link,
                          is_active: service.is_active
                        };
                        return (
                          <PublicServiceCard
                            key={`${profile.id}-${service.id}`}
                            service={normalizedService}
                          />
                        );
                      });
                    } else if (message.searchType === 'asks') {
                      // This should not be called for asks anymore since they have their own array
                      return null;
                    } else if (message.searchType === 'offers') {
                      // This should not be called for offers anymore since they have their own array
                      return null;
                    } else {
                      return (
                        <ProfileShowcaseCard
                          key={profile.id}
                          profile={{
                            name: profile.name,
                            surname: profile.surname || '',
                            age: 0,
                            country: profile.country || '',
                            bio: profile.bio || '',
                            socialLinks: [],
                            workPlatformLinks: [],
                            links: profile.links || [], // Use actual links from search results
                            projects: [],
                            products: [],
                            services: [],
                            offers: [],
                            asks: [],
                            avatar_url: '',
                            workDescription: profile.bio || '',
                            aiSummary: profile.ai_summary || ''
                          }}
                          mockStats={{
                            totalProducts: 0,
                            totalOffers: 0,
                            totalAsks: 0,
                            totalProjects: 0
                          }}
                          isMinimalist={true}
                          onViewProfile={onViewProfile}
                          profileId={profile.id}
                        />
                      );
                    }
                  })}
                </div>
              )}
              
              {/* Individual asks section - for asks search */}
              {message.asks && message.asks.length > 0 && (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mb-4">
                  {message.asks.map((ask) => {
                    // Extract profile data from search result
                    const profile = ask.profile ? {
                      id: ask.profile.id,
                      name: ask.profile.name,
                      surname: ask.profile.surname
                    } : undefined;
                    
                    const normalizedAsk = {
                      id: ask.id,
                      text: ask.text,
                      cover_photo_url: ask.cover_photo_url,
                      contact_link: ask.contact_link,
                      is_active: ask.is_active
                    };
                    return (
                      <PublicAskCard
                        key={ask.id}
                        ask={normalizedAsk}
                        profile={profile}
                        onViewProfile={onViewProfile}
                      />
                    );
                  })}
                </div>
              )}
              {/* Individual offers section - for offers search */}
              {message.offers && message.offers.length > 0 && (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mb-4">
                  {message.offers.map((offer) => {
                    // Extract profile data from search result
                    const profile = offer.profile ? {
                      id: offer.profile.id,
                      name: offer.profile.name,
                      surname: offer.profile.surname
                    } : undefined;
                    
                    const normalizedOffer = {
                      id: offer.id,
                      text: offer.text,
                      cover_photo_url: offer.cover_photo_url,
                      contact_link: offer.contact_link,
                      is_active: offer.is_active
                    };
                    return (
                      <PublicOfferCard
                        key={offer.id}
                        offer={normalizedOffer}
                        profile={profile}
                        onViewProfile={onViewProfile}
                      />
                    );
                  })}
                </div>
              )}
              {/* Individual services section - for services search */}
              {message.services && message.services.length > 0 && (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mb-4">
                  {message.services.map((service) => {
                    // Extract profile data from search result
                    const profile = service.profile ? {
                      id: service.profile.id,
                      name: service.profile.name,
                      surname: service.profile.surname
                    } : undefined;
                    
                    const normalizedService = {
                      id: service.id,
                      title: service.title,
                      description: service.description,
                      price: service.price,
                      currency: service.currency,
                      image_url: service.image_url,
                      external_link: service.external_link,
                      is_active: service.is_active
                    };
                    return (
                      <PublicServiceCard
                        key={service.id}
                        service={normalizedService}
                        profile={profile}
                        onViewProfile={onViewProfile}
                      />
                    );
                  })}
                </div>
              )}
              {/* Individual products section - for products search */}
              {message.products && message.products.length > 0 && (
                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 mb-4">
                  {message.products.map((product) => {
                    // Extract profile data from search result
                    const profile = product.profile ? {
                      id: product.profile.id,
                      name: product.profile.name,
                      surname: product.profile.surname
                    } : undefined;
                    
                    const normalizedProduct = {
                      id: product.id,
                      title: product.title,
                      description: product.description,
                      price: product.price,
                      currency: product.currency,
                      image_url: product.image_url,
                      external_link: product.external_link,
                      is_active: product.is_active
                    };
                    return (
                      <PublicProductCard
                        key={product.id}
                        product={normalizedProduct}
                        profile={profile}
                        onViewProfile={onViewProfile}
                      />
                    );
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
