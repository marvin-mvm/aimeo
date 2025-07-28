import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { CheckCircle, Clock, XCircle, AlertCircle, Edit, Globe } from "lucide-react";
import { Link } from "@/types/link";

interface ProfessionalLinkCardProps {
  link: Link;
  onEdit: () => void;
}

export const ProfessionalLinkCard = ({ link, onEdit }: ProfessionalLinkCardProps) => {
  const getDomain = (url: string) => {
    try {
      const domain = new URL(url).hostname;
      return domain.replace('www.', '');
    } catch {
      return url;
    }
  };

  const getStatusIcon = () => {
    const status = link.scraping_status;
    switch (status) {
      case 'completed':
        return <CheckCircle className="w-4 h-4 text-green-600" />;
      case 'processing':
        return <Clock className="w-4 h-4 text-blue-600 animate-spin" />;
      case 'failed':
        return <XCircle className="w-4 h-4 text-red-600" />;
      default:
        return <AlertCircle className="w-4 h-4 text-muted-foreground" />;
    }
  };

  const getStatusText = () => {
    const status = link.scraping_status;
    switch (status) {
      case 'completed':
        return 'Analyzed';
      case 'processing':
        return 'Analyzing...';
      case 'failed':
        return 'Failed';
      default:
        return 'Ready';
    }
  };

  const getStatusColor = () => {
    const status = link.scraping_status;
    switch (status) {
      case 'completed':
        return 'border-green-200 bg-green-50/50';
      case 'processing':
        return 'border-blue-200 bg-blue-50/50';
      case 'failed':
        return 'border-red-200 bg-red-50/50';
      default:
        return 'border-border bg-background/50';
    }
  };

  return (
    <Card className={`${getStatusColor()} transition-all duration-200 hover:shadow-md`}>
      <CardContent className="p-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3 flex-1 min-w-0">
            <Globe className="w-4 h-4 text-muted-foreground flex-shrink-0" />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <p className="font-medium text-sm truncate">
                  {link.title || getDomain(link.url)}
                </p>
                {getStatusIcon()}
              </div>
              <p className="text-xs text-muted-foreground truncate">
                {getDomain(link.url)}
              </p>
              <p className="text-xs text-muted-foreground">
                {getStatusText()}
              </p>
            </div>
          </div>
          <Button
            variant="ghost"
            size="sm"
            onClick={onEdit}
            className="flex-shrink-0 ml-2"
          >
            <Edit className="w-4 h-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};