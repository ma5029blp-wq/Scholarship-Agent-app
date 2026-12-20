import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowUpRight,
  Calculator,
  Compass,
  ExternalLink,
  FileText,
  GraduationCap,
  Paperclip,
  RotateCcw,
  Send,
  X,
} from 'lucide-react';
import { safeExternalHref } from '../services/navigatorApi';
import type { ChatAttachment, ChatMessage, Scholarship } from '../types/scholarship';
import { SafeMarkdown } from './SafeMarkdown';
import { ScholarshipCard } from './ScholarshipCard';

interface ChatViewProps {
  messages: ChatMessage[];
  isLoading: boolean;
  errorMessage: string | null;
  onSendMessage: (text: string, attachment?: ChatAttachment) => void;
  onRetryLast: () => void;
  onNewChat: () => void;
  onOpenQuickTools: () => void;
  savedIds: Set<string>;
  onToggleSave: (s: Scholarship) => void;
  onViewDetails: (s: Scholarship) => void;
  onAddDeadline: (s: Scholarship) => void;
  onEmailReminder: (s: Scholarship) => void;
  onAddToSheet: (s: Scholarship) => void;
  isLiveChat: boolean;
}

const SUGGESTED_PROMPTS = [
  {
    title: 'Find scholarships for international students',
    subtitle: 'Explore fully funded Master’s and PhD awards worldwide',
  },
  {
    title: 'What scholarships match my profile?',
    subtitle: 'Use your saved level, field, country, and CGPA settings',
  },
  {
    title: 'Help me plan my application deadlines',
    subtitle: 'Build a timeline and preview Calendar & Gmail reminders',
  },
  {
    title: 'Convert my 3.6/4.0 CGPA to a 5.0 scale',
    subtitle: 'Check an approximate score equivalent quickly',
  },
];

function formatTime(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  } catch {
    return '';
  }
}

export function ChatView({
  messages,
  isLoading,
  errorMessage,
  onSendMessage,
  onRetryLast,
  onNewChat,
  onOpenQuickTools,
  savedIds,
  onToggleSave,
  onViewDetails,
  onAddDeadline,
  onEmailReminder,
  onAddToSheet,
  isLiveChat,
}: ChatViewProps) {
  const [input, setInput] = useState('');
  const [attachment, setAttachment] = useState<ChatAttachment | null>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, isLoading]);

  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    el.style.height = `${Math.min(el.scrollHeight, 148)}px`;
  }, [input]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const isText =
      file.type.startsWith('text/') ||
      file.name.endsWith('.md') ||
      file.name.endsWith('.txt') ||
      file.name.endsWith('.json');

    if (isText && file.size <= 500_000) {
      const reader = new FileReader();
      reader.onload = () => {
        const preview = typeof reader.result === 'string' ? reader.result.slice(0, 2000) : undefined;
        setAttachment({
          name: file.name,
          type: file.type || 'text/plain',
          size: file.size,
          textPreview: preview,
        });
      };
      reader.readAsText(file);
    } else {
      setAttachment({
        name: file.name,
        type: file.type || 'application/octet-stream',
        size: file.size,
      });
    }
    e.target.value = '';
  };

  const submit = () => {
    const clean = input.trim() || (attachment ? `Please review ${attachment.name} and suggest matching scholarships.` : '');
    if (!clean || isLoading) return;
    onSendMessage(clean, attachment ?? undefined);
    setInput('');
    setAttachment(null);
  };

  return (
    <div className="flex-1 flex flex-col min-h-0">
      {/* View Toolbar */}
      <div className="shrink-0 h-14 px-4 sm:px-6 border-b border-slate-200 bg-white flex items-center justify-between gap-3">
        <div className="flex items-center gap-2.5 min-w-0">
          <h1 className="font-display text-base sm:text-lg font-semibold text-slate-900 truncate">
            Chat Assistant
          </h1>
          <span className="text-xs text-slate-500 hidden sm:inline">
            · {isLiveChat ? 'Connected to n8n agent' : 'Demo Mode'}
          </span>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={onOpenQuickTools}
            className="h-8 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <Calculator className="w-3.5 h-3.5 text-teal-600" />
            <span className="hidden sm:inline">Quick tools</span>
          </button>

          <button
            type="button"
            onClick={onNewChat}
            className="h-8 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 inline-flex items-center gap-1.5 whitespace-nowrap"
          >
            <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
            <span>New chat</span>
          </button>
        </div>
      </div>

      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto sn-scroll px-4 sm:px-6 py-6">
        <div className="max-w-3xl mx-auto">
          {!isLiveChat && (
            <div className="mb-5 rounded-xl bg-amber-50 border border-amber-200/80 px-4 py-2.5 text-xs text-amber-900 leading-relaxed">
              <strong>Demo Mode:</strong> Sample scholarship data and simulated replies are active
              because <code className="font-mono text-[11px]">N8N_CHAT_WEBHOOK_URL</code> is not
              configured on the server yet. Only one Chat Trigger connection is needed—no separate
              tool URLs are required. See <strong>Settings</strong> for the setup note.
            </div>
          )}

          {messages.length === 0 ? (
            <div className="py-6 sm:py-10">
              <div className="w-12 h-12 rounded-2xl bg-teal-50 border border-teal-200 text-teal-700 flex items-center justify-center mb-4">
                <Compass className="w-6 h-6" />
              </div>
              <h2 className="font-display text-2xl sm:text-3xl font-semibold text-slate-900 tracking-tight">
                Plan your scholarship search with confidence
              </h2>
              <p className="mt-2 text-sm text-slate-600 max-w-xl leading-relaxed">
                Ask about international funding, match programs to your profile, convert your
                CGPA, or schedule reminders for upcoming deadlines. You can also attach a CV or
                scholarship document below.
              </p>

              <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
                {SUGGESTED_PROMPTS.map((item) => (
                  <button
                    key={item.title}
                    type="button"
                    onClick={() => onSendMessage(item.title)}
                    className="group text-left rounded-2xl border border-slate-200 bg-white hover:border-teal-400 hover:bg-teal-50/30 p-4 transition-all flex items-start justify-between gap-3"
                  >
                    <div>
                      <div className="text-sm font-medium text-slate-900">{item.title}</div>
                      <div className="text-xs text-slate-500 mt-1 leading-relaxed">
                        {item.subtitle}
                      </div>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-slate-400 group-hover:text-teal-600 shrink-0 mt-0.5" />
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="space-y-6" role="log" aria-live="polite">
              {messages.map((msg) => {
                const isUser = msg.role === 'user';

                return (
                  <div
                    key={msg.id}
                    className={`animate-nav-fade flex gap-3 ${
                      isUser ? 'justify-end' : 'justify-start'
                    }`}
                  >
                    {!isUser && (
                      <div className="w-8 h-8 rounded-xl bg-[#0F172A] text-teal-400 flex items-center justify-center shrink-0 mt-1">
                        <GraduationCap className="w-4 h-4" />
                      </div>
                    )}

                    <div
                      className={`min-w-0 ${
                        isUser ? 'max-w-[85%] sm:max-w-[75%]' : 'flex-1'
                      }`}
                    >
                      <div
                        className={`flex items-center gap-2 text-[11px] text-slate-500 mb-1 ${
                          isUser ? 'justify-end' : 'justify-start'
                        }`}
                      >
                        <span className="font-medium text-slate-600">
                          {isUser ? 'You' : 'Scholarship Navigator'}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span className="tabular-nums">{formatTime(msg.timestamp)}</span>
                        {!isUser && msg.isDemo && (
                          <>
                            <span aria-hidden="true">·</span>
                            <span className="text-amber-700 font-medium">Sample reply</span>
                          </>
                        )}
                      </div>

                      {isUser ? (
                        <div className="rounded-2xl rounded-tr-sm bg-[#0F172A] text-white px-4 py-2.5 text-[14px] leading-relaxed">
                          <div className="whitespace-pre-wrap break-words">{msg.content}</div>
                          {msg.attachment && (
                            <div className="mt-2 pt-2 border-t border-slate-700 inline-flex items-center gap-1.5 text-xs text-teal-300">
                              <FileText className="w-3.5 h-3.5" />
                              <span className="truncate max-w-[200px]">{msg.attachment.name}</span>
                            </div>
                          )}
                        </div>
                      ) : (
                        <div
                          className={`rounded-2xl rounded-tl-sm border px-4 py-3.5 space-y-3 ${
                            msg.isError
                              ? 'bg-rose-50 border-rose-200 text-rose-800'
                              : 'bg-white border-slate-200 shadow-xs'
                          }`}
                        >
                          <SafeMarkdown content={msg.content} />

                          {/* Embedded Scholarship Cards */}
                          {msg.scholarships && msg.scholarships.length > 0 && (
                            <div className="pt-1 space-y-2.5">
                              {msg.scholarships.map((sch) => (
                                <ScholarshipCard
                                  key={sch.id}
                                  scholarship={sch}
                                  compact
                                  isSaved={savedIds.has(sch.id)}
                                  onToggleSave={onToggleSave}
                                  onViewDetails={onViewDetails}
                                  onAddDeadline={onAddDeadline}
                                  onEmailReminder={onEmailReminder}
                                  onAddToSheet={onAddToSheet}
                                />
                              ))}
                            </div>
                          )}

                          {/* Citations / Sources */}
                          {msg.sources && msg.sources.length > 0 && (
                            <div className="pt-2 border-t border-slate-100">
                              <div className="text-[11px] font-medium text-slate-500 mb-1.5">
                                Sources & portals
                              </div>
                              <div className="flex flex-wrap gap-2">
                                {msg.sources.map((src) => {
                                  const href = safeExternalHref(src.url);
                                  if (!href) return null;
                                  return (
                                    <a
                                      key={src.url}
                                      href={href}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 text-xs text-teal-700 hover:text-teal-900 underline decoration-teal-300 underline-offset-2"
                                    >
                                      <span>{src.title}</span>
                                      <ExternalLink className="w-3 h-3" />
                                    </a>
                                  );
                                })}
                              </div>
                            </div>
                          )}

                          {/* Next Steps */}
                          {msg.nextSteps && msg.nextSteps.length > 0 && (
                            <div className="pt-2 border-t border-slate-100 text-xs text-slate-600">
                              <div className="font-medium text-slate-700 mb-1">
                                Suggested next steps
                              </div>
                              <ul className="list-disc pl-4 space-y-0.5 marker:text-teal-600">
                                {msg.nextSteps.map((step) => (
                                  <li key={step}>{step}</li>
                                ))}
                              </ul>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}

              {isLoading && (
                <div className="flex gap-3 items-start" aria-label="Assistant is typing">
                  <div className="w-8 h-8 rounded-xl bg-[#0F172A] text-teal-400 flex items-center justify-center shrink-0">
                    <GraduationCap className="w-4 h-4" />
                  </div>
                  <div className="rounded-2xl rounded-tl-sm bg-white border border-slate-200 px-4 py-3.5 flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-teal-600 sn-dot" />
                    <span className="w-2 h-2 rounded-full bg-teal-600 sn-dot sn-dot-2" />
                    <span className="w-2 h-2 rounded-full bg-teal-600 sn-dot sn-dot-3" />
                  </div>
                </div>
              )}

              {errorMessage && !isLoading && (
                <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 flex items-start justify-between gap-3 text-xs text-rose-800">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                    <span>{errorMessage}</span>
                  </div>
                  <button
                    type="button"
                    onClick={onRetryLast}
                    className="font-semibold text-rose-900 underline underline-offset-2 shrink-0"
                  >
                    Retry
                  </button>
                </div>
              )}

              <div ref={bottomRef} className="h-2" />
            </div>
          )}
        </div>
      </div>

      {/* Persistent Chat Composer */}
      <div className="shrink-0 border-t border-slate-200 bg-white px-4 sm:px-6 py-3">
        <div className="max-w-3xl mx-auto">
          {attachment && (
            <div className="mb-2 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-teal-50 border border-teal-200 text-xs text-teal-900">
              <FileText className="w-3.5 h-3.5 text-teal-600" />
              <span className="truncate max-w-[220px]">{attachment.name}</span>
              <span className="text-teal-700/70 tabular-nums">
                {Math.max(1, Math.round(attachment.size / 1024))} KB
              </span>
              <button
                type="button"
                onClick={() => setAttachment(null)}
                aria-label="Remove attachment"
                className="text-teal-700 hover:text-teal-950"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </div>
          )}

          <div className="rounded-2xl border border-slate-300 bg-slate-50 focus-within:bg-white focus-within:border-teal-500 transition-colors p-2 flex items-end gap-2">
            <input
              ref={fileRef}
              type="file"
              accept=".pdf,.doc,.docx,.txt,.md"
              onChange={handleFileSelect}
              className="hidden"
              aria-hidden="true"
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              aria-label="Attach CV or scholarship document"
              title="Attach CV or scholarship document"
              className="h-9 w-9 rounded-xl text-slate-500 hover:text-teal-700 hover:bg-slate-200/70 inline-flex items-center justify-center shrink-0 transition-colors"
            >
              <Paperclip className="w-4 h-4" />
            </button>

            <textarea
              ref={textareaRef}
              rows={1}
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  submit();
                }
              }}
              disabled={isLoading}
              placeholder="Ask about scholarships, eligibility, CGPA conversion, or deadlines..."
              aria-label="Message Scholarship Navigator"
              className="flex-1 resize-none bg-transparent py-2 text-[14px] leading-relaxed text-slate-900 placeholder:text-slate-400 focus:outline-none max-h-[148px] sn-scroll disabled:opacity-60"
            />

            <button
              type="button"
              onClick={submit}
              disabled={isLoading || (!input.trim() && !attachment)}
              aria-label="Send message"
              className="h-9 px-3.5 rounded-xl bg-teal-600 hover:bg-teal-700 disabled:bg-slate-300 text-white text-xs font-semibold inline-flex items-center gap-1.5 shrink-0 transition-colors"
            >
              <Send className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Send</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
