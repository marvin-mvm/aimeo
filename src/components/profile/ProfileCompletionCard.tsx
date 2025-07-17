import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { CheckCircle, Circle, Lightbulb, Sparkles } from 'lucide-react';
import { useProfileCompletion } from '@/hooks/useProfileCompletion';


interface ProfileCompletionCardProps {
  onSectionClick?: (section: string) => void;
}

export const ProfileCompletionCard = ({ onSectionClick }: ProfileCompletionCardProps) => {
  const { percentage, completedSections, missingSections, suggestions, isNewUser } = useProfileCompletion();

  const sectionLabels: Record<string, string> = {
    'basic-info': 'Basic Information',
    'bio': 'Professional Bio',
    'links': 'Portfolio Links',
    'products': 'Products/Services',
    'offers': 'What You Offer',
    'asks': 'What You Need',
    'projects': 'Projects',
    'ai-summary': 'AI Summary'
  };

  const getCompletionColor = () => {
    if (percentage >= 80) return 'bg-green-500';
    if (percentage >= 60) return 'bg-blue-500';
    if (percentage >= 40) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  const handleSectionClick = (section: string) => {
    if (onSectionClick) {
      onSectionClick(section);
    }
  };

  return (
    <Card className="w-full animate-fade-in">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            <span className="text-lg font-semibold">Profile Completion</span>
          </CardTitle>
          <Badge variant={percentage >= 80 ? 'default' : 'secondary'} className="px-3 py-1">
            {percentage}%
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent className="space-y-4">
        {/* Progress Bar */}
        <div className="space-y-2">
          <Progress value={percentage} className="h-3" />
          <div className="flex justify-between text-sm text-muted-foreground">
            <span>{completedSections.length} of {completedSections.length + missingSections.length} sections</span>
            <span className="font-medium">{percentage}% complete</span>
          </div>
        </div>

        {/* Celebration for high completion */}
        {percentage >= 80 && (
          <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-lg p-4 animate-scale-in relative overflow-hidden">
            <div className="absolute inset-0 bg-gradient-to-r from-green-100/50 to-emerald-100/50 animate-pulse"></div>
            <div className="relative flex items-center gap-3 text-green-700">
              <div className="bg-green-100 rounded-full p-2">
                <CheckCircle className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <span className="font-semibold block">🎉 Outstanding Profile!</span>
                <span className="text-sm text-green-600">Your profile looks amazing and professional.</span>
              </div>
            </div>
          </div>
        )}

        {/* Progress milestone celebrations */}
        {percentage >= 50 && percentage < 80 && (
          <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-lg p-3 animate-fade-in">
            <div className="flex items-center gap-2 text-blue-700">
              <Sparkles className="h-4 w-4" />
              <span className="font-medium">Great progress! You're halfway there.</span>
            </div>
          </div>
        )}

        {/* New User Welcome */}
        {isNewUser && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-3">
            <div className="flex items-center gap-2 text-blue-700 mb-2">
              <Sparkles className="h-4 w-4" />
              <span className="font-medium">Welcome! Let's build your profile</span>
            </div>
            <p className="text-sm text-blue-600">
              A complete profile helps you connect with the right people and opportunities.
            </p>
          </div>
        )}

        {/* Suggestions */}
        {suggestions.length > 0 && (
          <div className="space-y-2">
            <div className="flex items-center gap-2 text-sm font-medium text-muted-foreground">
              <Lightbulb className="h-4 w-4" />
              Next Steps
            </div>
            {suggestions.slice(0, 2).map((suggestion, index) => (
              <div key={index} className="text-sm text-muted-foreground bg-muted/30 rounded-md p-2">
                {suggestion}
              </div>
            ))}
          </div>
        )}

        {/* Section Status Grid */}
        <div className="grid grid-cols-2 gap-2">
          {Object.entries(sectionLabels).map(([section, label]) => {
            const isCompleted = completedSections.includes(section);
            return (
              <Button
                key={section}
                variant="ghost"
                size="sm"
                className="justify-start h-auto p-2 hover:bg-muted/50"
                onClick={() => handleSectionClick(section)}
              >
                <div className="flex items-center gap-2 w-full">
                  {isCompleted ? (
                    <CheckCircle className="h-4 w-4 text-green-500 flex-shrink-0" />
                  ) : (
                    <Circle className="h-4 w-4 text-muted-foreground flex-shrink-0" />
                  )}
                  <span className={`text-xs truncate ${isCompleted ? 'text-foreground' : 'text-muted-foreground'}`}>
                    {label}
                  </span>
                </div>
              </Button>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
};