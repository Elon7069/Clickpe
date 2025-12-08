'use client';

import { useState, useRef, useEffect } from 'react';
import { v4 as uuidv4 } from 'uuid';
import { Sheet, SheetContent, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Send, X, Loader2, AlertCircle, Percent } from 'lucide-react';
import { ChatMessage } from './ChatMessage';
import { generateProductBadges, formatAPR } from '@/lib/badge-generator';
import type { Product, ChatRole } from '@/types';
import type { EligibilityCheck } from '@/types/database.types';

interface Message {
  id: string;
  role: ChatRole;
  content: string;
  timestamp: Date;
}

interface ProductChatSheetProps {
  product: Product;
  isOpen: boolean;
  onClose: () => void;
  userAnnualIncome?: number | null;
}

export function ProductChatSheet({ product, isOpen, onClose, userAnnualIncome }: ProductChatSheetProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sessionId] = useState(() => uuidv4()); // Generate session ID once on mount
  const [eligibility, setEligibility] = useState<EligibilityCheck | null>(null);
  const scrollAreaRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const badges = generateProductBadges(product, userAnnualIncome).slice(0, 3);

  // Fetch eligibility when chat opens
  useEffect(() => {
    if (isOpen) {
      fetch(`/api/products/${product.id}/eligibility`)
        .then(res => res.json())
        .then(data => setEligibility(data))
        .catch(err => console.error('Failed to fetch eligibility:', err));
    }
  }, [isOpen, product.id]);

  // Initialize with personalized welcome message
  useEffect(() => {
    if (isOpen && messages.length === 0 && eligibility) {
      let welcomeMessage = `Hi! I'm here to answer your questions about **${product.name}** from ${product.bank}.`;
      
      if (eligibility.profileComplete) {
        if (eligibility.isEligible) {
          welcomeMessage += `\n\n✅ Great news! Based on your profile, you **appear eligible** for this loan. Your income and credit score meet the requirements.`;
        } else {
          welcomeMessage += `\n\n⚠️ Based on your current profile, you may face challenges with eligibility:`;
          eligibility.reasons.forEach((reason) => {
            welcomeMessage += `\n- ${reason}`;
          });
          welcomeMessage += `\n\nBut don't worry! I can explain the requirements and help you understand this loan better.`;
        }
      } else {
        welcomeMessage += `\n\n💡 Complete your profile to get personalized eligibility insights!`;
      }
      
      welcomeMessage += `\n\nAsk me anything about interest rates, eligibility, documentation, repayment terms, or anything else!`;
      
      setMessages([
        {
          id: 'welcome',
          role: 'assistant',
          content: welcomeMessage,
          timestamp: new Date(),
        },
      ]);
    }
  }, [isOpen, messages.length, product.name, product.bank, eligibility]);

  // Auto-scroll to bottom on new messages
  useEffect(() => {
    if (scrollAreaRef.current) {
      const scrollContainer = scrollAreaRef.current.querySelector('[data-radix-scroll-area-viewport]');
      if (scrollContainer) {
        scrollContainer.scrollTop = scrollContainer.scrollHeight;
      }
    }
  }, [messages]);

  // Focus input when sheet opens
  useEffect(() => {
    if (isOpen) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [isOpen]);

  const handleSendMessage = async () => {
    if (!inputValue.trim() || isLoading) return;

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      role: 'user',
      content: inputValue.trim(),
      timestamp: new Date(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputValue('');
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/ai/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          productId: product.id,
          message: userMessage.content,
          sessionId, // Include session ID
          history: messages
            .filter(m => m.id !== 'welcome')
            .map(m => ({ role: m.role, content: m.content })),
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to get response');
      }

      const data = await response.json();

      const assistantMessage: Message = {
        id: `assistant-${Date.now()}`,
        role: 'assistant',
        content: data.message,
        timestamp: new Date(),
      };

      setMessages(prev => [...prev, assistantMessage]);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Something went wrong';
      setError(errorMessage);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleRetry = () => {
    setError(null);
    // Find the last user message and resend
    const lastUserMessage = [...messages].reverse().find(m => m.role === 'user');
    if (lastUserMessage) {
      setInputValue(lastUserMessage.content);
      setMessages(prev => prev.filter(m => m.id !== lastUserMessage.id));
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={(open) => !open && onClose()}>
      <SheetContent
        side="right"
        className="w-full sm:w-[400px] md:w-[450px] lg:w-[500px] shadow-lg p-4 sm:p-6 flex flex-col h-full gap-0 max-w-full"
      >
        {/* Header */}
        <SheetHeader className="px-0 py-0 border-b pb-4 sm:pb-6 mb-4 sm:mb-6">
          <div className="flex items-center justify-between">
            <SheetTitle className="text-base sm:text-lg font-semibold pr-2">
              Chat About Product
            </SheetTitle>
            {/* Remove custom close button since SheetContent has built-in close */}
          </div>

          {/* Product Info */}
          <div className="mt-4 sm:mt-6 space-y-3 sm:space-y-4">
            <div>
              <h3 className="text-base sm:text-lg font-semibold leading-tight">{product.name}</h3>
              <p className="text-xs sm:text-sm text-muted-foreground">{product.bank}</p>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 text-xs sm:text-sm text-primary">
                <Percent className="h-3 w-3 sm:h-4 sm:w-4" />
                <span className="font-medium">{formatAPR(product.rate_apr)} APR</span>
              </div>
            </div>
            <div className="flex flex-wrap gap-1.5 sm:gap-2">
              {badges.map((badge, index) => (
                <Badge
                  key={index}
                  variant={badge.variant}
                  className="text-[10px] sm:text-xs px-1.5 sm:px-2 py-0.5"
                >
                  {badge.label}
                </Badge>
              ))}
            </div>

            {/* Eligibility Badge */}
            {eligibility && eligibility.profileComplete && (
              <div className={`p-2 sm:p-3 rounded-md text-xs sm:text-sm border ${
                eligibility.isEligible 
                  ? 'bg-success/10 text-success border-success/20' 
                  : 'bg-muted border-border'
              }`}>
                {eligibility.isEligible ? (
                  <span className="flex items-center gap-1.5 sm:gap-2">
                    <span>✅</span>
                    <span className="font-medium">You appear eligible for this loan</span>
                  </span>
                ) : (
                  <span className="flex items-center gap-1.5 sm:gap-2">
                    <span>⚠️</span>
                    <span className="font-medium">Review eligibility requirements</span>
                  </span>
                )}
              </div>
            )}
          </div>
        </SheetHeader>

        <Separator className="mb-4 sm:mb-6" />

        {/* Messages Area */}
        <ScrollArea ref={scrollAreaRef} className="flex-1 min-h-0">
          <div className="space-y-3 sm:space-y-4 pr-2 sm:pr-4">
            {messages.map((message) => (
              <ChatMessage
                key={message.id}
                role={message.role}
                content={message.content}
                timestamp={message.timestamp}
              />
            ))}

            {/* Quick Action Buttons - Show only with welcome message */}
            {messages.length === 1 && (
              <div className="mt-3 sm:mt-4 space-y-2">
                <p className="text-[10px] sm:text-xs text-muted-foreground font-medium">Quick Questions:</p>
                <div className="flex flex-wrap gap-1.5 sm:gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-[10px] sm:text-xs h-8 sm:h-10 px-2 sm:px-3 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                    onClick={() => setInputValue("Am I eligible for this loan?")}
                  >
                    Am I eligible?
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-[10px] sm:text-xs h-8 sm:h-10 px-2 sm:px-3 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                    onClick={() => setInputValue("What documents do I need?")}
                  >
                    Documents needed?
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-[10px] sm:text-xs h-8 sm:h-10 px-2 sm:px-3 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                    onClick={() => setInputValue("How much EMI will I pay for ₹5,00,000?")}
                  >
                    Calculate EMI
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-[10px] sm:text-xs h-8 sm:h-10 px-2 sm:px-3 focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
                    onClick={() => setInputValue("Is this the best loan for me?")}
                  >
                    Best for me?
                  </Button>
                </div>
              </div>
            )}

            {/* Loading indicator */}
            {isLoading && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <Loader2 className="h-3 w-3 sm:h-4 sm:w-4 animate-spin" />
                <span className="text-xs sm:text-sm">Thinking...</span>
              </div>
            )}

            {/* Error message */}
            {error && (
              <Alert variant="destructive" className="mt-2">
                <AlertCircle className="h-3 w-3 sm:h-4 sm:w-4" />
                <AlertDescription className="flex items-center justify-between text-xs sm:text-sm">
                  <span className="flex-1 pr-2">{error}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleRetry}
                    className="ml-2 h-6 sm:h-8 px-2 sm:px-3 text-xs"
                  >
                    Retry
                  </Button>
                </AlertDescription>
              </Alert>
            )}
          </div>
        </ScrollArea>

        {/* Input Footer */}
        <div className="pt-4 sm:pt-6 border-t">
          <div className="flex items-center gap-2 rounded-full h-10 sm:h-12 px-3 sm:px-4 shadow-sm border bg-background">
            <Input
              ref={inputRef}
              value={inputValue}
              onChange={(e) => setInputValue(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask a question..."
              disabled={isLoading}
              className="flex-1 border-0 shadow-none focus-visible:ring-0 h-auto p-0 bg-transparent text-sm sm:text-base"
              aria-label="Chat message input"
            />
            <Button
              onClick={handleSendMessage}
              disabled={!inputValue.trim() || isLoading}
              size="icon"
              className="bg-primary hover:bg-primary/90 text-primary-foreground h-6 w-6 sm:h-8 sm:w-8 rounded-full transition-opacity focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2"
              aria-label="Send message"
            >
              {isLoading ? (
                <Loader2 className="h-3 w-3 sm:h-4 sm:w-4 animate-spin" />
              ) : (
                <Send className="h-3 w-3 sm:h-4 sm:w-4" />
              )}
            </Button>
          </div>
          <p className="text-[10px] sm:text-xs text-muted-foreground mt-1.5 sm:mt-2">
            Session: {sessionId.slice(0, 8)}...
          </p>
        </div>
      </SheetContent>
    </Sheet>
  );
}

