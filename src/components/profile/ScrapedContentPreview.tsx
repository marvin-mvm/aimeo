
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Eye, EyeOff } from "lucide-react";
import { useState } from "react";
import { Link } from "@/types/link";

interface ScrapedContentPreviewProps {
  link: Link;
}

export const ScrapedContentPreview = ({ link }: ScrapedContentPreviewProps) => {
  const [isExpanded, setIsExpanded] = useState(false);

  if (!link.scraped_content || link.scraping_status !== 'completed') {
    return null;
  }

  const previewText = link.scraped_content.slice(0, 200);
  const hasMoreContent = link.scraped_content.length > 200;

  return (
    <Card className="mt-3 bg-blue-50 border-blue-200">
      <CardHeader className="pb-2">
        <CardTitle className="text-sm flex items-center justify-between">
          <span className="text-blue-800">Scraped Content Preview</span>
          {hasMoreContent && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsExpanded(!isExpanded)}
              className="h-6 px-2 text-blue-600"
            >
              {isExpanded ? (
                <>
                  <EyeOff className="w-3 h-3 mr-1" />
                  Show Less
                </>
              ) : (
                <>
                  <Eye className="w-3 h-3 mr-1" />
                  Show More
                </>
              )}
            </Button>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="pt-0">
        <div className="text-xs text-blue-700 leading-relaxed max-h-32 overflow-y-auto">
          {isExpanded ? link.scraped_content : previewText}
          {!isExpanded && hasMoreContent && "..."}
        </div>
      </CardContent>
    </Card>
  );
};
