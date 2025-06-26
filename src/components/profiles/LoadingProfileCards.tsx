
import { Card, CardContent, CardHeader } from "@/components/ui/card";

interface LoadingProfileCardsProps {
  count?: number;
}

export const LoadingProfileCards = ({ count = 12 }: LoadingProfileCardsProps) => {
  return (
    <>
      {[...Array(count)].map((_, i) => (
        <Card key={i} className="animate-pulse">
          <CardHeader>
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 bg-gray-300 rounded-full"></div>
              <div className="flex-1">
                <div className="h-4 bg-gray-300 rounded w-3/4 mb-2"></div>
                <div className="h-3 bg-gray-300 rounded w-1/2"></div>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <div className="h-3 bg-gray-300 rounded"></div>
              <div className="h-3 bg-gray-300 rounded w-2/3"></div>
            </div>
          </CardContent>
        </Card>
      ))}
    </>
  );
};
