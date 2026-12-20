import { useEffect, useRef, useState } from 'react';
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  Check,
  Copy,
  FileText,
  RotateCcw,
  Settings,
  User,
  X,
} from 'lucide-react';
import { QUICK_ACTION_CARDS } from '../data/mcpCatalog';
import type { ChatMessage, ToolExecutionStep } from '../types/mcp';
import { formatBytes, formatShortTime } from '../utils/export';
import { MarkdownRenderer } from './MarkdownRenderer';
import { ToolExecutionAccordion } from './ToolExecutionAccordion';
import { ToolIcon, getToolColorClasses } from './ToolIcon';

interface ChatWorkspaceProps {
  messages: ChatMessage[];
  isGenerating: boolean;
  timezone: string;
  onQuickPrompt: (prompt: string) => void;
  onRetryPrompt: (prompt: string) => void;
  onInspectStep: (step: ToolExecutionStep) => void;
  onOpenSettings: () => void;
}

export function ChatWorkspace({
  messages,
  isGenerating,
  timezone,
  onQuickPrompt,
  onRetryPrompt,
  onInspectStep,
  onOpenSettings,
}: ChatWorkspaceProps) {
  const bottomRef = useRef<HTMLDivElement>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [dismissedBanners, setDismissedBanners] = useState<Set<string>>(new Set());

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, messages[messages.length - 1]?.content?.length]);

  const handleCopyMessage = async (id: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1600);
    } catch {
      // Ignore clipboard failures
    }
  };

  const getPreviousUserPrompt = (idx: number): string | null => {
    for (let i = idx - 1; i >= 0; i--) {
      if (messages[i].role === 'user') return messages[i].content;
    }
    return null;
  };

  if (messages.length === 0) {
    return (
      <div className="flex-1 overflow-y-auto studio-scroll px-4 sm:px-8 py-8 flex items-center justify-center">
        <div className="w-full max-w-3xl">
          <div className="mb-7">
            <h2 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-100">
              Ask your n8n AI Agent
            </h2>
            <p className="mt-2 text-sm text-slate-400 max-w-xl leading-relaxed">
              Connected via MCP Client to your 7-tool server workflow: Gmail, Google Drive,
              Tavily Search, Calculator, Google Sheets, Google Calendar, and Code Tool.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {QUICK_ACTION_CARDS.map((card) => {
              const colors = getToolColorClasses(card.toolId);
              return (
                <button
                  key={card.id}
                  type="button"
                  onClick={() => onQuickPrompt(card.prompt)}
                  className="group text-left rounded-xl border border-white/[0.08] bg-[#12161D] hover:bg-[#171C26] hover:border-emerald-500/35 p-4 transition-all flex flex-col justify-between min-h-[128px]"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-3">
                      <div
                        className={`w-8 h-8 rounded-lg border flex items-center justify-center ${colors.surface}`}
                      >
                        <ToolIcon toolId={card.toolId} className={`w-4 h-4 ${colors.icon}`} />
                      </div>
                      <ArrowRight className="w-4 h-4 text-slate-600 group-hover:text-emerald-400 group-hover:translate-x-0.5 transition-all" />
                    </div>
                    <div className="text-[14px] font-medium text-slate-100">
                      {card.title}
                    </div>
                    <div className="text-xs text-slate-400 mt-1 leading-relaxed">
                      {card.subtitle}
                    </div>
                  </div>
                  <div className="mt-3 font-mono text-[11px] text-slate-500">
                    {card.operationTag}
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 overflow-y-auto studio-scroll px-4 sm:px-6 lg:px-10 py-6">
      <div className="max-w-3xl mx-auto space-y-6">
        {messages.map((msg, idx) => {
          const isUser = msg.role === 'user';
          const showBanner = msg.errorBanner && !dismissedBanners.has(msg.id);
          const showSkeleton =
            !isUser && msg.isStreaming && !msg.content && (!msg.toolSteps || msg.toolSteps.every((s) => s.status === 'pending'));

          return (
            <div
              key={msg.id}
              className={`flex gap-3 ${isUser ? 'justify-end' : 'justify-start'}`}
            >
              {!isUser && (
                <div className="w-8 h-8 rounded-lg bg-emerald-500/12 border border-emerald-500/25 flex items-center justify-center shrink-0 mt-0.5">
                  <Bot className="w-4 h-4 text-emerald-400" />
                </div>
              )}

              <div className={`min-w-0 ${isUser ? 'max-w-[85%] sm:max-w-[75%]' : 'flex-1'}`}>
                {/* Role + timestamp metadata */}
                <div
                  className={`flex items-center gap-2 text-[11px] text-slate-500 mb-1.5 ${
                    isUser ? 'justify-end' : 'justify-start'
                  }`}
                >
                  <span className="font-medium text-slate-400">
                    {isUser ? 'You' : 'AI Agent'}
                  </span>
                  <span aria-hidden="true">·</span>
                  <span className="font-mono-tabular">
                    {formatShortTime(msg.timestamp, timezone)}
                  </span>
                  {msg.payload?.mode && (
                    <>
                      <span aria-hidden="true">·</span>
                      <span className="font-mono">
                        {msg.payload.mode === 'live' ? 'live webhook' : 'demo'}
                      </span>
                    </>
                  )}
                </div>

                {/* Error Banner */}
                {showBanner && msg.errorBanner && (
                  <div className="mb-3 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3 flex items-start justify-between gap-3">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                      <div className="min-w-0">
                        <div className="text-xs font-semibold text-rose-200">
                          {msg.errorBanner.title}
                        </div>
                        <p className="text-xs text-rose-200/80 mt-0.5 leading-relaxed">
                          {msg.errorBanner.message}
                        </p>
                        <button
                          type="button"
                          onClick={onOpenSettings}
                          className="mt-2 inline-flex items-center gap-1 text-xs font-medium text-rose-100 underline underline-offset-2 hover:text-white"
                        >
                          <Settings className="w-3 h-3" />
                          <span>Open Settings</span>
                        </button>
                      </div>
                    </div>
                    <button
                      type="button"
                      aria-label="Dismiss error banner"
                      onClick={() =>
                        setDismissedBanners((prev) => new Set(prev).add(msg.id))
                      }
                      className="text-rose-300/70 hover:text-rose-100 shrink-0"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}

                {/* User Bubble vs Assistant Message Surface */}
                {isUser ? (
                  <div className="rounded-2xl rounded-tr-sm bg-[#1A212C] border border-white/[0.08] px-4 py-2.5 text-[14px] leading-relaxed text-slate-100">
                    <div className="whitespace-pre-wrap break-words">{msg.content}</div>
                    {msg.attachments && msg.attachments.length > 0 && (
                      <div className="mt-2.5 pt-2 border-t border-white/[0.08] flex flex-wrap gap-1.5">
                        {msg.attachments.map((file) => (
                          <div
                            key={file.id}
                            className="inline-flex items-center gap-1.5 px-2 py-1 rounded-md bg-sky-500/12 border border-sky-500/25 text-[11px] text-sky-200"
                          >
                            <FileText className="w-3 h-3" />
                            <span className="truncate max-w-[160px]">{file.name}</span>
                            <span className="font-mono-tabular text-sky-300/70">
                              {formatBytes(file.size)}
                            </span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="rounded-2xl rounded-tl-sm bg-[#12161D] border border-white/[0.07] px-4 py-3.5">
                    {msg.toolSteps && msg.toolSteps.length > 0 && (
                      <ToolExecutionAccordion
                        steps={msg.toolSteps}
                        onInspectStep={onInspectStep}
                      />
                    )}

                    {showSkeleton ? (
                      <div className="space-y-2 py-1 animate-pulse">
                        <div className="h-3 bg-white/[0.06] rounded w-3/4" />
                        <div className="h-3 bg-white/[0.06] rounded w-1/2" />
                      </div>
                    ) : (
                      <MarkdownRenderer
                        content={msg.content}
                        isStreaming={Boolean(msg.isStreaming && msg.content)}
                      />
                    )}

                    {!msg.isStreaming && msg.content && (
                      <div className="mt-3 pt-2.5 border-t border-white/[0.06] flex items-center gap-3 text-[11px] text-slate-500">
                        <button
                          type="button"
                          onClick={() => handleCopyMessage(msg.id, msg.content)}
                          className="inline-flex items-center gap-1 hover:text-slate-200 transition-colors"
                        >
                          {copiedId === msg.id ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-400" />
                              <span className="text-emerald-400">Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5" />
                              <span>Copy</span>
                            </>
                          )}
                        </button>
                        {!isGenerating && getPreviousUserPrompt(idx) && (
                          <button
                            type="button"
                            onClick={() => {
                              const prev = getPreviousUserPrompt(idx);
                              if (prev) onRetryPrompt(prev);
                            }}
                            className="inline-flex items-center gap-1 hover:text-slate-200 transition-colors"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                            <span>Re-run</span>
                          </button>
                        )}
                        {msg.payload?.latencyMs !== undefined && (
                          <span className="ml-auto font-mono-tabular">
                            {msg.payload.latencyMs}ms total
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>

              {isUser && (
                <div className="w-8 h-8 rounded-lg bg-white/[0.06] border border-white/[0.08] flex items-center justify-center shrink-0 mt-0.5">
                  <User className="w-4 h-4 text-slate-300" />
                </div>
              )}
            </div>
          );
        })}

        <div ref={bottomRef} className="h-2" />
      </div>
    </div>
  );
}
