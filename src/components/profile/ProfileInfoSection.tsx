
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

interface ProfileInfoSectionProps {
  title: string;
  content: string;
  highlight?: boolean;
}

export const ProfileInfoSection = ({ title, content, highlight = false }: ProfileInfoSectionProps) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
      </CardHeader>
      <CardContent>
        {highlight ? (
          <div className="bg-purple-50 p-4 rounded-lg">
            <p className="text-gray-700">{content}</p>
          </div>
        ) : (
          <p className="text-gray-700">{content}</p>
        )}
      </CardContent>
    </Card>
  );
};
