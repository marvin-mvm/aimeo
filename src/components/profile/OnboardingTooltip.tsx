import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { X, Lightbulb } from 'lucide-react';

interface OnboardingTooltipProps {
  isVisible: boolean;
  onDismiss: () => void;
  title: string;
  description: string;
  position?: 'top' | 'bottom' | 'left' | 'right';
}

export const OnboardingTooltip = ({
  isVisible,
  onDismiss,
  title,
  description,
  position = 'bottom'
}: OnboardingTooltipProps) => {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    if (isVisible) {
      setMounted(true);
    }
  }, [isVisible]);

  if (!isVisible || !mounted) return null;

  const positionClasses = {
    top: 'bottom-full mb-2',
    bottom: 'top-full mt-2', 
    left: 'right-full mr-2',
    right: 'left-full ml-2'
  };

  return (
    <div className={`absolute z-50 ${positionClasses[position]} animate-fade-in`}>
      <Card className="w-80 bg-blue-50 border-blue-200 shadow-lg">
        <CardContent className="p-4">
          <div className="flex items-start gap-3">
            <div className="bg-blue-100 rounded-full p-2 flex-shrink-0">
              <Lightbulb className="h-4 w-4 text-blue-600" />
            </div>
            <div className="flex-1">
              <h3 className="font-medium text-blue-900 mb-1">{title}</h3>
              <p className="text-sm text-blue-700 mb-3">{description}</p>
              <Button
                size="sm"
                variant="outline"
                onClick={onDismiss}
                className="border-blue-300 text-blue-700 hover:bg-blue-100"
              >
                Got it!
              </Button>
            </div>
            <Button
              variant="ghost"
              size="sm"
              onClick={onDismiss}
              className="p-1 h-auto text-blue-500 hover:text-blue-700"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};