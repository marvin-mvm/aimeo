
import React, { forwardRef, useEffect } from "react";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Message } from "@/types/chat";
import { ProfileCard } from "./ProfileCard";
import { Loader2 } from "lucide-react";

interface MessageListProps {
  messages: Message[];
  isLoading: boolean;
  onViewProfile: (profileId: string) => void;
}

export const MessageList = forwardRef<HTMLDivElement, MessageListProps>(
  ({ messages, isLoading, onViewProfile }, ref) => {
    // Auto-scroll to bottom when new messages arrive
    useEffect(() => {
      if (ref && 'current' in ref && ref.current) {
        const viewport = ref.current.querySelector('[data-radix-scroll-area-viewport]') as HTMLElement;
        if (viewport) {
          // Small delay to ensure content is rendered
          setTimeout(() => {
            viewport.scrollTo({
              top: viewport.scrollHeight,
              behavior: 'smooth'
            });
          }, 100);
        }
      }
    }, [messages.length, isLoading, ref]);

    return (
      <ScrollArea 
        ref={ref}
        className="flex-1 w-full"
      >
        <div className="w-full space-y-4 pb-32 min-h-full">
          {messages.map((message) => (
            <div
              key={message.id}
              className="w-full"
            >
              <div className="max-w-3xl mx-auto px-4 py-6">
                <div className={`flex ${message.type === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={`max-w-[85%] rounded-2xl px-6 py-4 ${
                      message.type === 'user'
                        ? 'bg-gradient-to-r from-blue-500 via-blue-600 to-violet-600 text-white shadow-lg shadow-blue-500/20'
                        : 'bg-slate-100 text-gray-800 shadow-md border border-slate-200/50'
                    }`}
                  >
                    <p className="text-sm sm:text-base leading-relaxed whitespace-pre-line">
                      {message.content}
                    </p>
                    
                    {message.profiles && message.profiles.length > 0 && (
                      <div className="mt-6 grid gap-4 sm:gap-6">
                        {message.profiles.map((profile) => (
                          <ProfileCard
                            key={profile.id}
                            profile={profile}
                            onViewProfile={onViewProfile}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
          
          {isLoading && (
            <div className="w-full">
              <div className="max-w-3xl mx-auto px-4 py-6">
                <div className="flex justify-start">
                  <div className="max-w-[85%] rounded-2xl px-6 py-4 bg-slate-100 text-gray-800 shadow-md border border-slate-200/50">
                    <div className="flex items-center space-x-3">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span className="text-sm sm:text-base">Searching profiles...</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </ScrollArea>
    );
  }
);

MessageList.displayName = "MessageList";
