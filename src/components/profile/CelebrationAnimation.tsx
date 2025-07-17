import { useEffect, useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Sparkles, Trophy, CheckCircle } from 'lucide-react';

interface CelebrationAnimationProps {
  isVisible: boolean;
  onDismiss: () => void;
  type: 'section-complete' | 'profile-complete' | 'milestone';
  title: string;
  description: string;
}

export const CelebrationAnimation = ({
  isVisible,
  onDismiss,
  type,
  title,
  description
}: CelebrationAnimationProps) => {
  const [showAnimation, setShowAnimation] = useState(false);

  useEffect(() => {
    if (isVisible) {
      setShowAnimation(true);
      // Auto-dismiss after 5 seconds
      const timer = setTimeout(() => {
        onDismiss();
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [isVisible, onDismiss]);

  if (!isVisible || !showAnimation) return null;

  const getIcon = () => {
    switch (type) {
      case 'section-complete':
        return <CheckCircle className="h-8 w-8 text-green-500" />;
      case 'profile-complete':
        return <Trophy className="h-8 w-8 text-yellow-500" />;
      case 'milestone':
        return <Sparkles className="h-8 w-8 text-purple-500" />;
      default:
        return <Sparkles className="h-8 w-8 text-blue-500" />;
    }
  };

  const getBgGradient = () => {
    switch (type) {
      case 'section-complete':
        return 'from-green-50 to-emerald-50 border-green-200';
      case 'profile-complete':
        return 'from-yellow-50 to-amber-50 border-yellow-200';
      case 'milestone':
        return 'from-purple-50 to-violet-50 border-purple-200';
      default:
        return 'from-blue-50 to-indigo-50 border-blue-200';
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 backdrop-blur-sm animate-fade-in">
      <Card className={`mx-4 max-w-md w-full bg-gradient-to-br ${getBgGradient()} shadow-2xl animate-scale-in`}>
        <CardContent className="p-6 text-center">
          {/* Confetti-style decorations */}
          <div className="relative mb-4">
            <div className="absolute -top-2 -left-2 w-3 h-3 bg-yellow-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
            <div className="absolute -top-1 -right-3 w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0.3s' }}></div>
            <div className="absolute -bottom-1 -left-1 w-2 h-2 bg-green-400 rounded-full animate-bounce" style={{ animationDelay: '0.5s' }}></div>
            <div className="absolute -bottom-2 -right-1 w-3 h-3 bg-purple-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
            
            <div className="flex justify-center">
              {getIcon()}
            </div>
          </div>

          <h2 className="text-2xl font-bold text-gray-800 mb-2">
            {title}
          </h2>
          
          <p className="text-gray-600 mb-4">
            {description}
          </p>

          <div className="flex justify-center gap-2">
            <Button
              onClick={onDismiss}
              className="bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600 text-white"
            >
              Awesome! 🎉
            </Button>
          </div>

          {/* Animated sparkles */}
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-4 left-8 text-yellow-400 animate-pulse">✨</div>
            <div className="absolute top-8 right-6 text-blue-400 animate-pulse" style={{ animationDelay: '0.5s' }}>⭐</div>
            <div className="absolute bottom-8 left-6 text-green-400 animate-pulse" style={{ animationDelay: '1s' }}>🌟</div>
            <div className="absolute bottom-4 right-8 text-purple-400 animate-pulse" style={{ animationDelay: '1.5s' }}>✨</div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};