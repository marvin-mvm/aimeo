import { PersonalChatMessage as MessageType } from '@/hooks/usePersonalChat';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { User, Bot } from 'lucide-react';
import { PublicProductCard } from '@/components/profile/public/PublicProductCard';
import { PublicServiceCard } from '@/components/profile/public/PublicServiceCard';
import { PublicOfferCard } from '@/components/profile/public/PublicOfferCard';
import { PublicAskCard } from '@/components/profile/public/PublicAskCard';
import { useNavigate } from 'react-router-dom';

interface PersonalChatMessageProps {
  message: MessageType;
}

export const PersonalChatMessage = ({ message }: PersonalChatMessageProps) => {
  const navigate = useNavigate();

  const handleViewProfile = (profileId: string) => {
    navigate(`/profile/${profileId}`);
  };

  return (
    <div className="space-y-2">
      <div className={`flex gap-3 ${message.isUser ? 'justify-end' : 'justify-start'}`}>
        {!message.isUser && (
          <Avatar className="h-8 w-8 flex-shrink-0">
            <AvatarFallback className="bg-primary/10">
              <Bot className="h-4 w-4" />
            </AvatarFallback>
          </Avatar>
        )}
        
        <div className={`max-w-[80%] ${message.isUser ? 'order-first' : ''}`}>
          <div
            className={`px-3 py-2 rounded-lg text-sm ${
              message.isUser
                ? 'bg-primary text-primary-foreground ml-auto'
                : 'bg-muted'
            }`}
          >
            {message.content}
          </div>
          <div className={`text-xs text-muted-foreground mt-1 ${
            message.isUser ? 'text-right' : 'text-left'
          }`}>
            {message.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
          </div>
        </div>

        {message.isUser && (
          <Avatar className="h-8 w-8 flex-shrink-0">
            <AvatarFallback className="bg-primary/10">
              <User className="h-4 w-4" />
            </AvatarFallback>
          </Avatar>
        )}
      </div>

      {/* Render products if available */}
      {!message.isUser && message.products && message.products.length > 0 && (
        <div className="space-y-4 mt-3">
          {message.products.map((product) => (
            <PublicProductCard
              key={product.id}
              product={product}
              profile={product.profile}
              onViewProfile={handleViewProfile}
            />
          ))}
        </div>
      )}

      {/* Render services if available */}
      {!message.isUser && message.services && message.services.length > 0 && (
        <div className="space-y-4 mt-3">
          {message.services.map((service) => (
            <PublicServiceCard
              key={service.id}
              service={service}
              profile={service.profile}
              onViewProfile={handleViewProfile}
            />
          ))}
        </div>
      )}

      {/* Render offers if available */}
      {!message.isUser && message.offers && message.offers.length > 0 && (
        <div className="space-y-4 mt-3">
          {message.offers.map((offer) => (
            <PublicOfferCard
              key={offer.id}
              offer={offer}
              profile={offer.profile}
              onViewProfile={handleViewProfile}
            />
          ))}
        </div>
      )}

      {/* Render asks if available */}
      {!message.isUser && message.asks && message.asks.length > 0 && (
        <div className="space-y-4 mt-3">
          {message.asks.map((ask) => (
            <PublicAskCard
              key={ask.id}
              ask={ask}
              profile={ask.profile}
              onViewProfile={handleViewProfile}
            />
          ))}
        </div>
      )}
    </div>
  );
};