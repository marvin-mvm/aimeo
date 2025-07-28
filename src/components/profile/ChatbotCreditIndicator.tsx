import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Bot, AlertTriangle, ChevronRight, Calendar } from "lucide-react";
import { useChatbotCredits } from "@/hooks/useChatbotCredits";
import { useNavigate } from "react-router-dom";

interface ChatbotCreditIndicatorProps {
  className?: string;
}

export const ChatbotCreditIndicator = ({ className }: ChatbotCreditIndicatorProps) => {
  const { allocation, loading } = useChatbotCredits();
  const navigate = useNavigate();

  if (loading) {
    return (
      <Card className={`hover:shadow-md transition-shadow ${className}`}>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              <div className="bg-violet-100 p-2 rounded-lg">
                <Bot className="h-4 w-4 text-violet-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">Chatbot Credits</p>
                <p className="text-xs text-gray-500">Loading...</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  const remainingCredits = allocation?.remaining_credits || 0;
  const allocatedCredits = allocation?.allocated_credits || 0;
  const isActive = allocatedCredits > 0;
  const isLowCredits = remainingCredits <= 2 && remainingCredits > 0;
  const isOutOfCredits = remainingCredits === 0 && allocatedCredits > 0;
  
  const getStatusColor = () => {
    if (isOutOfCredits) return "destructive";
    if (isLowCredits) return "secondary";
    if (isActive) return "default";
    return "outline";
  };

  const getStatusText = () => {
    if (!isActive) return "Inactive";
    if (isOutOfCredits) return "Out of Credits";
    if (isLowCredits) return "Low Credits";
    return "Active";
  };

  const handleNavigateToCredits = () => {
    navigate("/credits");
  };

  return (
    <Card className={`hover:shadow-md transition-shadow cursor-pointer ${className}`}>
      <CardContent className="p-4">
        <Button
          variant="ghost"
          className="w-full h-auto p-0 justify-between hover:bg-transparent"
          onClick={handleNavigateToCredits}
        >
          <div className="flex items-center space-x-3 text-left">
            <div className="bg-violet-100 p-2 rounded-lg">
              <Bot className="h-4 w-4 text-violet-600" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <p className="text-sm font-medium text-gray-900">Chatbot Credits</p>
                <Badge variant={getStatusColor()} className="text-xs px-1.5 py-0.5">
                  {getStatusText()}
                </Badge>
                {(isLowCredits || isOutOfCredits) && (
                  <AlertTriangle className="h-3 w-3 text-amber-500" />
                )}
              </div>
              <div className="flex items-center gap-2 text-xs text-gray-500">
                <span>{remainingCredits} / {allocatedCredits} remaining</span>
                {allocation?.reset_date && (
                  <>
                    <span>•</span>
                    <div className="flex items-center gap-1">
                      <Calendar className="h-3 w-3" />
                      <span>Resets {new Date(allocation.reset_date).toLocaleDateString()}</span>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
          <ChevronRight className="h-4 w-4 text-gray-400 flex-shrink-0" />
        </Button>
      </CardContent>
    </Card>
  );
};