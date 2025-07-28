export interface Conversation {
  id: string;
  user_id: string;
  title: string;
  search_type: string;
  created_at: string;
  updated_at: string;
  is_active: boolean;
}

export interface ConversationMessage {
  id: string;
  conversation_id: string;
  content: string;
  role: 'user' | 'assistant';
  search_type?: string;
  message_data?: any;
  created_at: string;
}

export interface ConversationWithMessages extends Conversation {
  messages: ConversationMessage[];
}