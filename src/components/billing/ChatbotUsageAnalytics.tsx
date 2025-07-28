import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { TrendingUp, Clock, Zap, Calendar } from "lucide-react";
import { useChatbotCredits } from "@/hooks/useChatbotCredits";

export const ChatbotUsageAnalytics = () => {
  const { allocation, loading, getDaysUntilReset } = useChatbotCredits();

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-violet-600" />
            Usage Analytics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
            <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
            <div className="h-4 bg-gray-200 rounded animate-pulse"></div>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!allocation) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-violet-600" />
            Usage Analytics
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">No chatbot allocation found.</p>
        </CardContent>
      </Card>
    );
  }

  const { allocated_credits, consumed_credits, remaining_credits } = allocation;
  const usagePercentage = allocated_credits > 0 ? (consumed_credits / allocated_credits) * 100 : 0;
  const daysUntilReset = getDaysUntilReset();
  const isLowCredits = remaining_credits <= 2 && remaining_credits > 0;
  const isOutOfCredits = remaining_credits === 0 && allocated_credits > 0;

  const getProgressColor = () => {
    if (isOutOfCredits) return "bg-destructive";
    if (isLowCredits) return "bg-amber-500";
    return "bg-violet-600";
  };

  const getEfficiencyScore = () => {
    if (allocated_credits === 0) return "N/A";
    if (daysUntilReset <= 0) return "100%";
    
    const dailyBudget = allocated_credits / 30; // Assuming 30-day cycle
    const dailyUsage = consumed_credits / (30 - daysUntilReset || 1);
    const efficiency = Math.min((dailyUsage / dailyBudget) * 100, 100);
    
    return `${Math.round(efficiency)}%`;
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-violet-600" />
          Usage Analytics
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* Usage Progress */}
        <div className="space-y-2">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">Credits Used</span>
            <span className="font-medium">
              {consumed_credits} / {allocated_credits}
            </span>
          </div>
          <Progress 
            value={usagePercentage} 
            className="h-2"
          />
          <p className="text-xs text-muted-foreground">
            {usagePercentage.toFixed(1)}% of allocated credits consumed
          </p>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
            <div className="p-2 rounded-lg bg-violet-100">
              <Zap className="h-4 w-4 text-violet-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Remaining</p>
              <p className="text-sm font-medium">{remaining_credits}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
            <div className="p-2 rounded-lg bg-blue-100">
              <Clock className="h-4 w-4 text-blue-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Efficiency</p>
              <p className="text-sm font-medium">{getEfficiencyScore()}</p>
            </div>
          </div>
          
          <div className="flex items-center gap-3 p-3 rounded-lg bg-muted/50">
            <div className="p-2 rounded-lg bg-green-100">
              <Calendar className="h-4 w-4 text-green-600" />
            </div>
            <div>
              <p className="text-xs text-muted-foreground">Reset In</p>
              <p className="text-sm font-medium">
                {daysUntilReset > 0 ? `${daysUntilReset} days` : 'Today'}
              </p>
            </div>
          </div>
        </div>

        {/* Status Messages */}
        {isOutOfCredits && (
          <div className="p-3 rounded-lg bg-destructive/10 border border-destructive/20">
            <p className="text-sm text-destructive font-medium">
              ⚠️ Chatbot is inactive - no credits remaining
            </p>
          </div>
        )}
        
        {isLowCredits && (
          <div className="p-3 rounded-lg bg-amber-50 border border-amber-200">
            <p className="text-sm text-amber-800 font-medium">
              ⚡ Low credits warning - consider allocating more
            </p>
          </div>
        )}
        
        {remaining_credits > 2 && allocated_credits > 0 && (
          <div className="p-3 rounded-lg bg-green-50 border border-green-200">
            <p className="text-sm text-green-800 font-medium">
              ✅ Chatbot is active and healthy
            </p>
          </div>
        )}
      </CardContent>
    </Card>
  );
};