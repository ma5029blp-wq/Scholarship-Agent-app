import { useEffect, useRef, useState, type RefObject } from 'react';
import {
  Bot,
  MessageCircle,
  RotateCcw,
  Send,
  X,
} from 'lucide-react';
import { ChatMarkdown } from './ChatMarkdown';

interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
  isError?: boolean;
}

interface ChatWidgetProps {
  webhookUrl: string;
  sessionId: string;
  sessionIdRef: RefObject<string | null>;
  onNewChatSession: () => string;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  prefillPrompt: string;
  onClearPrefill: () => void;
}

const MESSAGES_KEY = 'mariam_car_showroom_messages';

const WELCOME_MESSAGE =
  'Assalam o Alaikum! Welcome to Mariam Car Showroom. How can I help you today?';

const QUICK_REPLIES = [
  'Show available cars',
  'Cars under 5 million',
  'Book a test drive',
  'Installment plans',
];

function createWelcome(): ChatMessage {
  return {
    id: 'welcome-msg',
    role: 'assistant',
    content: WELCOME_MESSAGE,
    timestamp: new Date().toISOString(),
  };
}

function loadMessages(): ChatMessage[] {
  try {
    const raw = localStorage.getItem(MESSAGES_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed as ChatMessage[];
      }
    }
  } catch {
    // Fallback to initial welcome message
  }
  return [createWelcome()];
}

function formatTime(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString([], {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

function extractReply(payload: unknown): string | null {
  if (typeof payload === 'string') {
    const trimmed = payload.trim();
    return trimmed || null;
  }
  const target = Array.isArray(payload) ? payload[0] : payload;
  if (target && typeof target === 'object') {
    const obj = target as Record<string, unknown>;
    if (typeof obj.output === 'string' && obj.output.trim()) return obj.output;
    if (typeof obj.text === 'string' && obj.text.trim()) return obj.text;
    if (typeof obj.message === 'string' && obj.message.trim()) return obj.message;
  }
  return null;
}

export function ChatWidget({
  webhookUrl,
  sessionId,
  sessionIdRef,
  onNewChatSession,
  open,
  onOpenChange,
  prefillPrompt,
  onClearPrefill,
}: ChatWidgetProps) {
  const [messages, setMessages] = useState<ChatMessage[]>(() => loadMessages());
  const [input, setInput] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const endRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Persist messages in localStorage
  useEffect(() => {
    try {
      localStorage.setItem(MESSAGES_KEY, JSON.stringify(messages));
    } catch {
      // Ignore quota errors
    }
  }, [messages]);

  // Apply pre-filled prompt when user clicks "Ask about this car"
  useEffect(() => {
    if (prefillPrompt) {
      setInput(prefillPrompt);
      onClearPrefill();
      setTimeout(() => inputRef.current?.focus(), 80);
    }
  }, [prefillPrompt, onClearPrefill]);

  // Focus input when drawer opens
  useEffect(() => {
    if (open) {
      setTimeout(() => inputRef.current?.focus(), 100);
    }
  }, [open]);

  // Auto-scroll to latest message
  useEffect(() => {
    if (open) {
      endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
    }
  }, [messages.length, isLoading, open]);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onOpenChange(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onOpenChange]);

  const handleNewChat = () => {
    // Only "New chat" generates a new sessionId
    onNewChatSession();
    const freshMessages = [createWelcome()];
    setMessages(freshMessages);
    setInput('');
    try {
      localStorage.setItem(MESSAGES_KEY, JSON.stringify(freshMessages));
    } catch {
      // Ignore storage errors
    }
    setTimeout(() => inputRef.current?.focus(), 40);
  };

  const sendMessage = async (rawText: string) => {
    const text = rawText.trim();
    if (!text || isLoading) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now().toString(36)}`,
      role: 'user',
      content: text,
      timestamp: new Date().toISOString(),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setIsLoading(true);

    try {
      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          action: 'sendMessage',
          sessionId: sessionIdRef.current ?? sessionId,
          chatInput: text,
        }),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const contentType = response.headers.get('content-type') || '';
      const rawData: unknown = contentType.includes('application/json')
        ? await response.json()
        : await response.text();

      const reply = extractReply(rawData);
      if (!reply) {
        throw new Error('Empty reply from assistant');
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now().toString(36)}`,
          role: 'assistant',
          content: reply,
          timestamp: new Date().toISOString(),
        },
      ]);
    } catch {
      setMessages((prev) => [
        ...prev,
        {
          id: `e-${Date.now().toString(36)}`,
          role: 'assistant',
          content:
            'Sorry, I could not connect to our assistant right now. Please try again in a moment.',
          timestamp: new Date().toISOString(),
          isError: true,
        },
      ]);
    } finally {
      setIsLoading(false);
      setTimeout(() => inputRef.current?.focus(), 40);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    void sendMessage(input);
  };

  return (
    <>
      {/* Floating round chat launcher button */}
      {!open && (
        <button
          type="button"
          onClick={() => onOpenChange(true)}
          aria-label="Open Mariam Car Assistant chat"
          className="fixed bottom-5 right-5 sm:bottom-6 sm:right-6 z-40 w-14 h-14 rounded-full bg-[#D4AF37] hover:bg-[#E5C158] text-[#070B14] shadow-[0_12px_32px_rgba(212,175,55,0.4)] flex items-center justify-center transition-transform duration-200 hover:scale-105"
        >
          <MessageCircle className="w-6 h-6" />
          <span
            className="absolute top-0.5 right-0.5 w-3 h-3 rounded-full bg-emerald-500 border-2 border-[#070B14]"
            aria-hidden="true"
          />
        </button>
      )}

      {/* Floating chat window (380x560px desktop, full screen mobile) */}
      {open && (
        <div
          role="dialog"
          aria-label="Mariam Car Assistant"
          className="animate-fade-up fixed inset-0 sm:inset-auto sm:bottom-6 sm:right-6 z-50 w-full h-[100dvh] sm:w-[380px] sm:h-[560px] sm:max-h-[calc(100dvh-3rem)] sm:rounded-2xl border-0 sm:border border-[#D4AF37]/30 bg-[#0D1321] shadow-[0_24px_60px_rgba(0,0,0,0.7)] flex flex-col overflow-hidden"
        >
          {/* Header */}
          <div className="shrink-0 h-16 px-4 bg-[#090E19] border-b border-white/10 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-[#E5C158] flex items-center justify-center shrink-0">
                <Bot className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-semibold text-white truncate">
                  Mariam Car Assistant
                </div>
                <div className="flex items-center gap-1.5 text-[11px] text-emerald-400">
                  <span className="w-2 h-2 rounded-full bg-emerald-500" aria-hidden="true" />
                  <span>Online</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={handleNewChat}
                className="h-8 px-2.5 rounded-lg border border-white/10 bg-white/[0.04] hover:bg-white/[0.1] text-[11px] font-medium text-slate-200 inline-flex items-center gap-1 transition-colors whitespace-nowrap"
              >
                <RotateCcw className="w-3 h-3 text-[#D4AF37]" />
                <span>New chat</span>
              </button>
              <button
                type="button"
                onClick={() => onOpenChange(false)}
                aria-label="Close chat"
                className="h-8 w-8 rounded-lg text-slate-400 hover:text-white hover:bg-white/[0.08] inline-flex items-center justify-center transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto showroom-scroll px-3.5 py-4 space-y-3.5 bg-[#0B111E]">
            {messages.map((msg) => {
              const isUser = msg.role === 'user';
              return (
                <div
                  key={msg.id}
                  className={`animate-fade-up flex flex-col ${
                    isUser ? 'items-end' : 'items-start'
                  }`}
                >
                  <div
                    className={`max-w-[85%] rounded-2xl px-3.5 py-2.5 text-[13.5px] leading-relaxed ${
                      isUser
                        ? 'rounded-br-sm bg-[#D4AF37] text-[#070B14] font-medium'
                        : msg.isError
                        ? 'rounded-bl-sm bg-rose-500/15 border border-rose-500/35 text-rose-200'
                        : 'rounded-bl-sm bg-[#1B2436] border border-white/[0.06] text-slate-100'
                    }`}
                  >
                    {isUser ? (
                      <div className="whitespace-pre-wrap break-words">{msg.content}</div>
                    ) : (
                      <ChatMarkdown content={msg.content} />
                    )}
                  </div>
                  <span className="mt-1 px-1 text-[10.5px] text-slate-500 tabular-nums">
                    {formatTime(msg.timestamp)}
                  </span>
                </div>
              );
            })}

            {/* Typing indicator */}
            {isLoading && (
              <div className="flex items-start" aria-label="Assistant is typing">
                <div className="rounded-2xl rounded-bl-sm bg-[#1B2436] border border-white/[0.06] px-4 py-3 flex items-center gap-1.5">
                  <span className="w-2 h-2 rounded-full bg-[#D4AF37] chat-dot" />
                  <span className="w-2 h-2 rounded-full bg-[#D4AF37] chat-dot chat-dot-2" />
                  <span className="w-2 h-2 rounded-full bg-[#D4AF37] chat-dot chat-dot-3" />
                </div>
              </div>
            )}

            <div ref={endRef} />
          </div>

          {/* Quick reply chips */}
          <div className="shrink-0 px-3 pt-2.5 pb-1.5 bg-[#090E19] border-t border-white/[0.06] flex gap-1.5 overflow-x-auto showroom-scroll">
            {QUICK_REPLIES.map((chip) => (
              <button
                key={chip}
                type="button"
                disabled={isLoading}
                onClick={() => void sendMessage(chip)}
                className="shrink-0 px-3 py-1.5 rounded-full bg-white/[0.04] hover:bg-[#D4AF37]/15 border border-white/10 hover:border-[#D4AF37]/45 text-[11.5px] font-medium text-slate-200 hover:text-[#E5C158] transition-colors whitespace-nowrap disabled:opacity-50"
              >
                {chip}
              </button>
            ))}
          </div>

          {/* Input bar */}
          <form
            onSubmit={handleSubmit}
            className="shrink-0 p-3 bg-[#090E19] flex items-center gap-2"
          >
            <input
              ref={inputRef}
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              disabled={isLoading}
              placeholder="Ask about cars, prices, or test drives..."
              aria-label="Type your message"
              className="flex-1 h-10 px-3.5 rounded-xl bg-[#141D2F] border border-white/10 text-[13.5px] text-white placeholder:text-slate-400 focus:outline-none focus:border-[#D4AF37]/60 disabled:opacity-60"
            />
            <button
              type="submit"
              disabled={isLoading || !input.trim()}
              aria-label="Send message"
              className="h-10 w-10 rounded-xl bg-[#D4AF37] hover:bg-[#E5C158] disabled:bg-white/10 disabled:text-slate-500 text-[#070B14] inline-flex items-center justify-center shrink-0 transition-colors"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}
    </>
  );
}
