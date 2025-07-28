
import { CheckCircle, AlertCircle, Clock } from "lucide-react";
import { Link } from "@/types/link";

interface LinkManagementHeaderProps {
  links: Link[];
  maxLinks?: number;
}

export const LinkManagementHeader = ({ links, maxLinks }: LinkManagementHeaderProps) => {
  // Calculate link status counts
  const analyzedCount = links.filter((link: Link) => 
    link.scraping_status === 'completed' && link.scraped_content
  ).length;
  const processingCount = links.filter((link: Link) => 
    link.scraping_status === 'processing'
  ).length;
  const failedCount = links.filter((link: Link) => 
    link.scraping_status === 'failed'
  ).length;

  return (
    <div className="flex items-center justify-between">
      <span>Your Professional Links</span>
      <div className="flex items-center space-x-4 text-sm text-gray-500">
        <span>{links.length}/{maxLinks || 3} links</span>
        {analyzedCount > 0 && (
          <div className="flex items-center space-x-1 text-green-600">
            <CheckCircle className="w-4 h-4" />
            <span>{analyzedCount} analyzed</span>
          </div>
        )}
        {processingCount > 0 && (
          <div className="flex items-center space-x-1 text-yellow-600">
            <Clock className="w-4 h-4" />
            <span>{processingCount} processing</span>
          </div>
        )}
        {failedCount > 0 && (
          <div className="flex items-center space-x-1 text-red-600">
            <AlertCircle className="w-4 h-4" />
            <span>{failedCount} failed</span>
          </div>
        )}
      </div>
    </div>
  );
};
