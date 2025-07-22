
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Sparkles } from "lucide-react";

interface ProfileInfoSectionProps {
  title: string;
  content: string;
  highlight?: boolean;
}

export const ProfileInfoSection = ({ title, content, highlight = false }: ProfileInfoSectionProps) => {
  return (
    <Card className="overflow-hidden">
      <CardHeader className={highlight ? "bg-gradient-to-r from-purple-50 to-indigo-50 border-b" : ""}>
        <CardTitle className="flex items-center gap-2">
          {highlight && <Sparkles className="w-5 h-5 text-purple-500" />}
          <span className={highlight ? "text-purple-700" : ""}>{title}</span>
        </CardTitle>
      </CardHeader>
      <CardContent className="p-6">
        {highlight ? (
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-br from-purple-50/50 to-indigo-50/50 rounded-lg" />
            <div className="relative bg-white/80 backdrop-blur-sm p-6 rounded-lg border border-purple-100 shadow-sm">
              <p className="text-gray-800 leading-relaxed text-base">{content}</p>
            </div>
          </div>
        ) : (
          <p className="text-gray-700 leading-relaxed">{content}</p>
        )}
      </CardContent>
    </Card>
  );
};
