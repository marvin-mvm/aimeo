
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ArrowDown } from "lucide-react";

interface ScrollIndicatorProps {
  scrollAreaRef: React.RefObject<HTMLDivElement>;
  onScrollToBottom: () => void;
  messageCount: number;
}

export const ScrollIndicator = ({ scrollAreaRef, onScrollToBottom, messageCount }: ScrollIndicatorProps) => {
  const [showIndicator, setShowIndicator] = useState(false);

  useEffect(() => {
    const scrollArea = scrollAreaRef.current;
    if (!scrollArea) return;

    const viewport = scrollArea.querySelector('[data-radix-scroll-area-viewport]') as HTMLElement;
    if (!viewport) return;

    const checkScrollPosition = () => {
      const { scrollTop, scrollHeight, clientHeight } = viewport;
      const isAtBottom = scrollHeight - scrollTop - clientHeight < 100; // 100px threshold
      const hasScrollableContent = scrollHeight > clientHeight + 50; // Has enough content to scroll
      const hasEnoughMessages = messageCount >= 2; // Show after 2+ messages (user + AI response)
      
      const shouldShow = hasEnoughMessages && hasScrollableContent && !isAtBottom;
      
      console.log('ScrollIndicator: checkScrollPosition', { 
        scrollTop, 
        scrollHeight, 
        clientHeight, 
        isAtBottom,
        hasScrollableContent,
        hasEnoughMessages, 
        shouldShow,
        messageCount
      });
      
      setShowIndicator(shouldShow);
    };

    // Check scroll position with multiple delays to handle content rendering
    const checkWithDelays = () => {
      checkScrollPosition();
      setTimeout(checkScrollPosition, 100);
      setTimeout(checkScrollPosition, 300);
      setTimeout(checkScrollPosition, 500);
    };

    // Initial check
    checkWithDelays();

    // Add scroll listener
    viewport.addEventListener('scroll', checkScrollPosition);

    // Check when window resizes
    window.addEventListener('resize', checkScrollPosition);

    return () => {
      viewport.removeEventListener('scroll', checkScrollPosition);
      window.removeEventListener('resize', checkScrollPosition);
    };
  }, [messageCount, scrollAreaRef]);

  const handleScrollToBottom = () => {
    console.log('ScrollIndicator: Scrolling to bottom');
    const scrollArea = scrollAreaRef.current;
    if (!scrollArea) return;

    const viewport = scrollArea.querySelector('[data-radix-scroll-area-viewport]') as HTMLElement;
    if (viewport) {
      viewport.scrollTo({
        top: viewport.scrollHeight,
        behavior: 'smooth'
      });
      
      // Hide indicator immediately after clicking
      setTimeout(() => setShowIndicator(false), 100);
    }
    
    onScrollToBottom();
  };

  console.log('ScrollIndicator render:', { showIndicator, messageCount });

  if (!showIndicator) {
    return null;
  }

  return (
    <div className="fixed bottom-32 left-1/2 transform -translate-x-1/2 z-[60] pointer-events-none">
      <Button
        onClick={handleScrollToBottom}
        size="icon"
        className="w-10 h-10 rounded-full bg-blue-600 hover:bg-blue-700 text-white shadow-lg
                   transition-all duration-200 hover:scale-105 pointer-events-auto
                   border border-white/20"
      >
        <ArrowDown className="w-4 h-4" />
      </Button>
    </div>
  );
};
