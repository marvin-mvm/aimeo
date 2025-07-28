import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { ArrowDown } from "lucide-react";
import { useResponsive } from "@/hooks/useResponsive";
interface ScrollIndicatorProps {
  scrollAreaRef: React.RefObject<HTMLDivElement>;
  chatInputRef: React.RefObject<HTMLDivElement>;
  onScrollToBottom: () => void;
  messageCount: number;
  user?: any;
  isCollapsed?: boolean;
}
export const ScrollIndicator = ({
  scrollAreaRef,
  chatInputRef,
  onScrollToBottom,
  messageCount,
  user,
  isCollapsed
}: ScrollIndicatorProps) => {
  const [showIndicator, setShowIndicator] = useState(false);
  const [indicatorPosition, setIndicatorPosition] = useState({ bottom: 192, left: 0, right: 0 });
  const { isMobile } = useResponsive();
  // Update indicator position based on chat input position
  useEffect(() => {
    const updatePosition = () => {
      if (!chatInputRef.current) return;
      
      const chatInputRect = chatInputRef.current.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      
      // Calculate distance from bottom of viewport to top of chat input
      const bottomOffset = viewportHeight - chatInputRect.top;
      
      // Add more spacing above the chat input (32px)
      const finalBottom = bottomOffset + 32;
      
      // Calculate horizontal positioning based on responsive state
      let leftOffset = 0;
      let rightOffset = 0;
      
      if (user) {
        leftOffset = isCollapsed ? 48 : 224; // 12 = 3rem, 56 = 14rem converted to px
      }
      
      setIndicatorPosition({
        bottom: finalBottom,
        left: leftOffset,
        right: rightOffset
      });
    };

    // Initial position update
    updatePosition();

    // Create ResizeObserver to track chat input size changes
    const resizeObserver = new ResizeObserver(updatePosition);
    if (chatInputRef.current) {
      resizeObserver.observe(chatInputRef.current);
    }

    // Listen for window resize events
    window.addEventListener('resize', updatePosition);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', updatePosition);
    };
  }, [chatInputRef, user, isCollapsed, isMobile]);

  useEffect(() => {
    const scrollArea = scrollAreaRef.current;
    if (!scrollArea) return;
    const viewport = scrollArea.querySelector('[data-radix-scroll-area-viewport]') as HTMLElement;
    if (!viewport) return;
    
    const checkScrollPosition = () => {
      const {
        scrollTop,
        scrollHeight,
        clientHeight
      } = viewport;
      const isAtBottom = scrollHeight - scrollTop - clientHeight < 100; // 100px threshold
      const hasScrollableContent = scrollHeight > clientHeight + 50; // Content exceeds viewport by at least 50px
      const hasEnoughMessages = messageCount >= 2; // Show after 2+ messages (user + AI response)

      const shouldShow = hasEnoughMessages && hasScrollableContent && !isAtBottom;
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
  if (!showIndicator) {
    return null;
  }
  return (
    <div 
      className="fixed z-[60] pointer-events-none transition-all duration-300"
      style={{
        bottom: `${indicatorPosition.bottom}px`,
        left: `${indicatorPosition.left}px`,
        right: `${indicatorPosition.right}px`
      }}
    >
      <div className="max-w-4xl mx-auto px-4 relative">
        <div className="relative">
          {/* Position arrow at the same X position as send button */}
          <div className="absolute right-2 top-0">
            <Button 
              onClick={handleScrollToBottom} 
              size="icon" 
              className="w-10 h-10 rounded-full text-white shadow-lg transition-all duration-200 hover:scale-105 pointer-events-auto border border-white/20"
              style={{
                backgroundColor: 'hsl(var(--tt-primary-dark))'
              }}
            >
              <ArrowDown className="w-4 h-4" />
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};