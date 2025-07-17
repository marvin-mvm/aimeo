import { Handshake } from "lucide-react";
import { Offer } from "@/types/offer";
import { ResponsiveHeading } from "@/components/responsive/ResponsiveText";

interface ProfileOffersSectionProps {
  offers?: Offer[];
}

export const ProfileOffersSection = ({ offers }: ProfileOffersSectionProps) => {
  const activeOffers = offers?.filter(offer => offer.is_active !== false) || [];

  if (activeOffers.length === 0) {
    return null;
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
          <Handshake className="w-4 h-4 text-green-600" />
        </div>
        <ResponsiveHeading level={3} className="text-lg font-semibold text-gray-900">
          {activeOffers.length === 1 ? 'Offer' : 'Offers'} ({activeOffers.length})
        </ResponsiveHeading>
      </div>
      
      <div className="space-y-4">
        {activeOffers.map((offer) => (
          <div key={offer.id} className="bg-green-50 border border-green-200 rounded-lg p-4">
            <p className="text-sm text-gray-800 leading-relaxed mb-3">{offer.text}</p>
            {offer.cover_photo_url && (
              <div className="mt-3">
                <img
                  src={offer.cover_photo_url}
                  alt="Offer cover"
                  className="w-full h-48 object-cover rounded-lg"
                  onError={(e) => {
                    e.currentTarget.style.display = 'none';
                  }}
                />
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};