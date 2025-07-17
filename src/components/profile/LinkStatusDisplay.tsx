
import { CheckCircle, X, ExternalLink, Clock, AlertCircle } from "lucide-react";
import { Link } from "@/types/link";

interface LinkStatusDisplayProps {
  link: Link;
}

export const LinkStatusDisplay = ({ link }: LinkStatusDisplayProps) => {
  const isLinkAnalyzed = (link: Link): boolean => {
    return link.scraping_status === 'completed' && !!(link.scraped_content && link.scraped_at);
  };

  const isLinkFailed = (link: Link): boolean => {
    return link.scraping_status === 'failed';
  };

  const isLinkProcessing = (link: Link): boolean => {
    return link.scraping_status === 'processing';
  };

  if (isLinkProcessing(link)) {
    return (
      <div className="bg-yellow-50 p-3 rounded-lg border border-yellow-200">
        <div className="flex items-center space-x-2">
          <Clock className="w-4 h-4 text-yellow-600 animate-pulse" />
          <span className="text-sm font-medium text-yellow-800">
            Analyzing Content...
          </span>
        </div>
        <p className="text-xs text-yellow-700 mt-1">
          Please wait while we analyze your link content
        </p>
      </div>
    );
  }

  if (isLinkAnalyzed(link)) {
    return (
      <div className="bg-green-50 p-3 rounded-lg border border-green-200">
        <div className="flex items-center space-x-2 mb-2">
          <CheckCircle className="w-4 h-4 text-green-600" />
          <span className="text-sm font-medium text-green-800">
            Content Analyzed Successfully
          </span>
          <span className="text-xs text-green-600">
            {new Date(link.scraped_at!).toLocaleDateString()}
          </span>
        </div>
        {link.content_analysis && (
          <div className="text-xs text-green-700 space-y-1">
            <p><strong>Summary:</strong> {link.content_analysis.summary}</p>
            {((link.content_analysis.skills && link.content_analysis.skills.length > 0) || 
              (link.content_analysis.expertise_areas && link.content_analysis.expertise_areas.length > 0)) && (
              <p><strong>Expertise:</strong> {
                [
                  ...(link.content_analysis.skills || []),
                  ...(link.content_analysis.expertise_areas || [])
                ].join(', ')
              }</p>
            )}
          </div>
        )}
      </div>
    );
  }

  if (isLinkFailed(link)) {
    return (
      <div className="bg-red-50 p-3 rounded-lg border border-red-200">
        <div className="flex items-center space-x-2 mb-2">
          <X className="w-4 h-4 text-red-600" />
          <span className="text-sm font-medium text-red-800">
            Analysis Failed
          </span>
        </div>
        {link.error_message && (
          <p className="text-xs text-red-700">{link.error_message}</p>
        )}
        <div className="flex items-center space-x-1 mt-2">
          <AlertCircle className="w-3 h-3 text-red-500" />
          <span className="text-xs text-red-600">Try checking the link again or verify the URL is accessible</span>
        </div>
      </div>
    );
  }

  if (link.url && !isLinkAnalyzed(link) && !isLinkFailed(link) && !isLinkProcessing(link)) {
    return (
      <div className="bg-gray-50 p-3 rounded-lg border border-gray-200">
        <div className="flex items-center space-x-1 text-sm text-gray-600">
          <ExternalLink className="w-4 h-4" />
          <span>Click "Analyze Link" to analyze this content for your AI persona</span>
        </div>
      </div>
    );
  }

  return null;
};
