import { PublicAskCard } from "./PublicAskCard";
import { MessageCircle } from "lucide-react";

interface Ask {
  id: string;
  text: string;
  cover_photo_url?: string;
  is_active?: boolean;
}

interface PublicAsksSectionProps {
  asks: Ask[];
}

export const PublicAsksSection = ({ asks }: PublicAsksSectionProps) => {
  if (!asks || asks.length === 0) {
    return null;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-3">
        <div className="p-2 bg-purple-100 rounded-lg">
          <MessageCircle className="w-5 h-5 text-purple-600" />
        </div>
        <div>
          <h2 className="text-2xl font-bold text-gray-900">What I'm Looking For</h2>
          <p className="text-gray-600 text-sm">{asks.length} request{asks.length !== 1 ? 's' : ''} posted</p>
        </div>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {asks.map((ask) => (
          <PublicAskCard key={ask.id} ask={ask} />
        ))}
      </div>
    </div>
  );
};