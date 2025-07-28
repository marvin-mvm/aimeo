import { MessageCircleQuestion } from "lucide-react";
import { Ask } from "@/types/ask";
import { ResponsiveHeading } from "@/components/responsive/ResponsiveText";

interface ProfileAsksSectionProps {
  asks?: Ask[];
}

export const ProfileAsksSection = ({ asks }: ProfileAsksSectionProps) => {
  const activeAsks = asks?.filter(ask => ask.is_active !== false) || [];

  if (activeAsks.length === 0) {
    return null;
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-8 h-8 bg-indigo-100 rounded-lg flex items-center justify-center">
          <MessageCircleQuestion className="w-4 h-4 text-indigo-600" />
        </div>
        <ResponsiveHeading level={3} className="text-lg font-semibold text-gray-900">
          {activeAsks.length === 1 ? 'Ask' : 'Asks'} ({activeAsks.length})
        </ResponsiveHeading>
      </div>
      
      <div className="space-y-4">
        {activeAsks.map((ask) => (
          <div key={ask.id} className="bg-indigo-50 border border-indigo-200 rounded-lg p-4">
            <p className="text-sm text-gray-800 leading-relaxed mb-3">{ask.text}</p>
            {ask.cover_photo_url && (
              <div className="mt-3">
                <img
                  src={ask.cover_photo_url}
                  alt="Ask cover"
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