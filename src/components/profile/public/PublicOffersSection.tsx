import { PublicOfferCard } from "./PublicOfferCard";
import { Gift } from "lucide-react";

interface Offer {
  id: string;
  text: string;
  cover_photo_url?: string;
  is_active?: boolean;
}

interface PublicOffersSectionProps {
  offers: Offer[];
}

export const PublicOffersSection = ({ offers }: PublicOffersSectionProps) => {
  if (!offers || offers.length === 0) {
    return null;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-orange-100 rounded-lg">
          <Gift className="w-5 h-5 text-orange-600" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">What I Offer</h2>
          <p className="text-gray-600 text-sm">{offers.length} offer{offers.length !== 1 ? 's' : ''} available</p>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {offers.map((offer) => (
          <PublicOfferCard key={offer.id} offer={offer} />
        ))}
      </div>
    </div>
  );
};