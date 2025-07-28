import { useState, useEffect } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { ConversationMessage } from '@/types/conversation';
import { Message } from '@/types/chat';
import { useToast } from '@/hooks/use-toast';

export const useConversationMessages = (conversationId?: string) => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  // Default welcome message for conversations
  const defaultMessage: Message = {
    id: 'welcome',
    type: 'ai',
    content: 'Hi! I\'m here to help you discover business personas and products. You can ask me things like, "Show me content creators who work with fashion brands," or "Find me web development services under $500."',
    timestamp: new Date()
  };

  const fetchMessages = async (id: string) => {
    if (!id) return;
    
    setLoading(true);
    try {
      const { data, error } = await supabase
        .from('conversation_messages')
        .select('*')
        .eq('conversation_id', id)
        .order('created_at', { ascending: true });

      if (error) throw error;
      
      // Convert ConversationMessage to Message format
      const convertedMessages: Message[] = data.map((msg: any) => ({
        id: msg.id,
        content: msg.content,
        type: msg.role === 'user' ? 'user' : 'ai',
        timestamp: new Date(msg.created_at),
        searchType: msg.search_type as any,
        profiles: msg.message_data?.profiles || [],
        asks: msg.message_data?.asks || [],
        offers: msg.message_data?.offers || [],
        services: msg.message_data?.services || [],
        products: msg.message_data?.products || [],
        isLoading: false,
      }));

      // Add welcome message if no messages exist
      const messagesWithWelcome = convertedMessages.length === 0 
        ? [defaultMessage] 
        : convertedMessages;

      setMessages(messagesWithWelcome);
    } catch (error) {
      console.error('Error fetching conversation messages:', error);
      toast({
        title: "Error",
        description: "Failed to load conversation messages",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const saveMessage = async (conversationId: string, content: string, role: 'user' | 'assistant', searchType?: string, messageData?: any) => {
    try {
      const { error } = await supabase
        .from('conversation_messages')
        .insert({
          conversation_id: conversationId,
          content,
          role,
          search_type: searchType,
          message_data: messageData,
        });

      if (error) throw error;
      
      // Refresh messages after saving to ensure UI updates
      await fetchMessages(conversationId);
    } catch (error) {
      console.error('Error saving message:', error);
      toast({
        title: "Error",
        description: "Failed to save message",
        variant: "destructive",
      });
    }
  };

  const clearMessages = () => {
    setMessages([]);
  };

  useEffect(() => {
    if (conversationId) {
      fetchMessages(conversationId);
    } else {
      setMessages([defaultMessage]);
    }
  }, [conversationId]);

  return {
    messages,
    loading,
    saveMessage,
    clearMessages,
    refreshMessages: () => conversationId && fetchMessages(conversationId),
  };
};