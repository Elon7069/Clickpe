import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Bot, User } from 'lucide-react';
import type { ChatRole } from '@/types';

interface ChatMessageProps {
  role: ChatRole;
  content: string;
  timestamp: Date;
}

export function ChatMessage({ role, content, timestamp }: ChatMessageProps) {
  const isUser = role === 'user';

  // Simple markdown-like formatting for bold text
  const formatContent = (text: string) => {
    // Replace **text** with bold
    const parts = text.split(/(\*\*[^*]+\*\*)/g);
    return parts.map((part, index) => {
      if (part.startsWith('**') && part.endsWith('**')) {
        return (
          <strong key={index} className="font-semibold">
            {part.slice(2, -2)}
          </strong>
        );
      }
      return part;
    });
  };

  return (
    <div
      className={`flex gap-2 sm:gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
    >
      {/* Avatar */}
      <Avatar className="h-6 w-6 sm:h-8 sm:w-8 flex-shrink-0 mt-0.5">
        <AvatarFallback className={isUser ? 'bg-primary text-primary-foreground' : 'bg-muted text-muted-foreground'}>
          {isUser ? <User className="h-3 w-3 sm:h-4 sm:w-4" /> : <Bot className="h-3 w-3 sm:h-4 sm:w-4" />}
        </AvatarFallback>
      </Avatar>

      {/* Message Bubble */}
      <div
        className={`max-w-[85%] sm:max-w-[80%] rounded-lg p-2 sm:p-3 ${
          isUser
            ? 'bg-primary text-white ml-auto'
            : 'bg-muted border rounded-lg shadow-sm'
        }`}
      >
        <p className="text-xs sm:text-sm leading-relaxed whitespace-pre-wrap">
          {formatContent(content)}
        </p>
        <p
          className={`text-[9px] sm:text-[10px] mt-1 ${
            isUser ? 'text-white/70' : 'text-muted-foreground'
          }`}
        >
          {timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
        </p>
      </div>
    </div>
  );
}


