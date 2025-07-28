import { useState } from 'react';
import { Plus, MessageSquare, Edit2, Trash2, X, Check, ChevronLeft, ChevronRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Conversation } from '@/types/conversation';
import { Input } from '@/components/ui/input';
import { cn } from '@/lib/utils';
import { useIsMobile } from '@/hooks/use-mobile';

interface ConversationSidebarProps {
  conversations: Conversation[];
  currentConversationId?: string;
  onSelectConversation: (conversationId: string | undefined) => void;
  onCreateConversation: () => void;
  onUpdateTitle: (id: string, title: string) => void;
  onDeleteConversation: (id: string) => void;
  loading: boolean;
  isCollapsed?: boolean;
  onToggleCollapsed?: () => void;
}

export const ConversationSidebar = ({
  conversations,
  currentConversationId,
  onSelectConversation,
  onCreateConversation,
  onUpdateTitle,
  onDeleteConversation,
  loading,
  isCollapsed = false,
  onToggleCollapsed,
}: ConversationSidebarProps) => {
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const isMobile = useIsMobile();

  const handleStartEdit = (conversation: Conversation) => {
    setEditingId(conversation.id);
    setEditingTitle(conversation.title);
  };

  const handleSaveEdit = () => {
    if (editingId && editingTitle.trim()) {
      onUpdateTitle(editingId, editingTitle.trim());
    }
    setEditingId(null);
    setEditingTitle('');
  };

  const handleCancelEdit = () => {
    setEditingId(null);
    setEditingTitle('');
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInDays = Math.floor((now.getTime() - date.getTime()) / (1000 * 60 * 60 * 24));
    
    if (diffInDays === 0) return 'Today';
    if (diffInDays === 1) return 'Yesterday';
    if (diffInDays < 7) return `${diffInDays} days ago`;
    return date.toLocaleDateString();
  };

  return (
    <div className={cn(
      "fixed left-0 top-16 h-[calc(100vh-4rem)] bg-white border-r border-gray-200 flex flex-col transition-all duration-300 z-30",
      isCollapsed ? (isMobile ? "w-2" : "w-12") : (isMobile ? "w-1/3" : "w-56")
    )}>
      {/* Collapse Toggle Button */}
      <Button
        onClick={onToggleCollapsed}
        variant="ghost"
        size="sm"
        className="absolute -right-3 top-4 z-10 h-6 w-6 p-0 rounded-full shadow-sm hover:shadow-md"
        style={{backgroundColor: '#202541', borderColor: '#2a2f4a'}}
      >
        {isCollapsed ? (
          <ChevronRight className="w-3 h-3 text-white" />
        ) : (
          <ChevronLeft className="w-3 h-3 text-white" />
        )}
      </Button>

      {!isCollapsed && (
        <>
          {/* Conversations List */}
          <ScrollArea className="flex-1">
            <div className="p-2">
              {conversations.length === 0 ? (
                <div className="text-center py-6 text-gray-400">
                  <MessageSquare className="w-6 h-6 mx-auto mb-2 opacity-50" />
                  <p className="text-xs">No conversations yet</p>
                  <p className="text-xs mt-1 opacity-75">Start a new chat</p>
                </div>
              ) : (
                <div className="space-y-1">
                  {conversations.map((conversation) => (
                    <div
                      key={conversation.id}
                      className={cn(
                         "group relative p-2 rounded-md cursor-pointer transition-colors",
                        currentConversationId === conversation.id
                          ? "bg-indigo-50 border border-indigo-200"
                          : "hover:bg-indigo-50/50"
                      )}
                      onClick={() => onSelectConversation(conversation.id)}
                    >
                      {editingId === conversation.id ? (
                        <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                          <Input
                            value={editingTitle}
                            onChange={(e) => setEditingTitle(e.target.value)}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') handleSaveEdit();
                              if (e.key === 'Escape') handleCancelEdit();
                            }}
                            className="flex-1 h-6 text-xs"
                            autoFocus
                          />
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={handleSaveEdit}
                            className="h-5 w-5 p-0 text-green-600 hover:text-green-700"
                          >
                            <Check className="w-3 h-3" />
                          </Button>
                          <Button
                            size="sm"
                            variant="ghost"
                            onClick={handleCancelEdit}
                            className="h-5 w-5 p-0 text-red-600 hover:text-red-700"
                          >
                            <X className="w-3 h-3" />
                          </Button>
                        </div>
                      ) : (
                        <>
                          <div className="flex items-start justify-between">
                            <div className="flex-1 min-w-0">
                              <h4 className="text-xs font-medium truncate text-gray-900">
                                {conversation.title}
                              </h4>
                            </div>
                            <div className="flex opacity-0 group-hover:opacity-100 transition-opacity ml-1">
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  handleStartEdit(conversation);
                                }}
                                className="h-5 w-5 p-0 text-gray-400 hover:text-gray-600"
                              >
                                <Edit2 className="w-3 h-3" />
                              </Button>
                              <Button
                                size="sm"
                                variant="ghost"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  onDeleteConversation(conversation.id);
                                }}
                                className="h-5 w-5 p-0 text-gray-400 hover:text-red-500"
                              >
                                <Trash2 className="w-3 h-3" />
                              </Button>
                            </div>
                          </div>
                        </>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </ScrollArea>

          {/* Footer - Fixed at bottom with New Chat button */}
          <div className="p-3 border-t border-gray-200 mt-auto">
            <div className="flex items-center justify-between">
              <p className="text-xs text-gray-500">
                {conversations.length}/15
              </p>
              <Button
                onClick={onCreateConversation}
                className="text-xs h-7 px-2 bg-indigo-600 text-white hover:bg-indigo-700"
                disabled={loading}
              >
                <Plus className="w-3 h-3 mr-1" />
                {isMobile ? '' : 'New Chat'}
              </Button>
            </div>
          </div>
        </>
      )}

      {/* Collapsed state - only show toggle button, no + button */}
    </div>
  );
};