import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Send, MessageCircle, Loader2, Trash2 } from 'lucide-react';
import { usePersonalChat } from '@/hooks/usePersonalChat';
import { PersonalChatMessage } from './PersonalChatMessage';
import { supabase } from '@/integrations/supabase/client';

interface PersonalChatbotProps {
  profileId: string | null;
  profileName: string;
  onCreditConsumed?: () => void;
}

export const PersonalChatbot = ({ profileId, profileName, onCreditConsumed }: PersonalChatbotProps) => {
  const [inputMessage, setInputMessage] = useState('');
  const [isEnabled, setIsEnabled] = useState<boolean | null>(null);
  const { messages, isLoading, sendMessage, clearMessages } = usePersonalChat(profileId, onCreditConsumed);

  // Check if chatbot is enabled for this profile
  useEffect(() => {
    const fetchChatbotSettings = async () => {
      if (!profileId) return;
      
      try {
        const { data, error } = await supabase.rpc('get_or_create_chatbot_settings', {
          profile_uuid: profileId
        });
        
        if (error) {
          console.error('Error fetching chatbot settings:', error);
          setIsEnabled(true); // Default to enabled if there's an error
          return;
        }
        
        // Use the enabled status from the settings
        // If data is an array, take the first item
        const settings = Array.isArray(data) ? data[0] : data;
        setIsEnabled(settings?.enabled ?? true);
      } catch (error) {
        console.error('Error in fetchChatbotSettings:', error);
        setIsEnabled(true);
      }
    };
    
    fetchChatbotSettings();
  }, [profileId]);

  const handleSendMessage = async () => {
    if (!inputMessage.trim() || isLoading) return;
    
    await sendMessage(inputMessage);
    setInputMessage('');
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  // Hide chatbot completely if disabled or still loading settings
  if (isEnabled === null) {
    return null; // Loading state
  }
  
  if (!isEnabled) {
    return null; // Chatbot is disabled, hide completely
  }

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="flex-shrink-0">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5 text-primary" />
            <CardTitle className="text-lg">Chat with {profileName}</CardTitle>
          </div>
          {messages.length > 0 && (
            <Button
              variant="ghost"
              size="sm"
              onClick={clearMessages}
              className="h-8 w-8 p-0"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          )}
        </div>
      </CardHeader>

      <CardContent className="flex-1 flex flex-col p-4 min-h-0">
        <ScrollArea className="flex-1 pr-4">
          {messages.length === 0 ? (
            <div className="flex items-center justify-center h-full text-muted-foreground text-sm">
              Ask me anything about {profileName}'s background and experience!
            </div>
          ) : (
            <div className="space-y-4">
              {messages.map((message) => (
                <PersonalChatMessage key={message.id} message={message} />
              ))}
              {isLoading && (
                <div className="flex items-center gap-2 text-muted-foreground text-sm">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Thinking...
                </div>
              )}
            </div>
          )}
        </ScrollArea>

        <div className="flex gap-2 mt-4 pt-4 border-t">
          <Input
            value={inputMessage}
            onChange={(e) => setInputMessage(e.target.value)}
            onKeyPress={handleKeyPress}
            placeholder={`Ask about ${profileName}...`}
            disabled={isLoading}
            className="flex-1"
          />
          <Button
            onClick={handleSendMessage}
            disabled={!inputMessage.trim() || isLoading}
            size="icon"
          >
            <Send className="h-4 w-4" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
};