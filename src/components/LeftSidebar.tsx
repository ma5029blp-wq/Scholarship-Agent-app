import { useState } from 'react';
import {
  Check,
  Download,
  FileJson,
  FileText,
  MessageSquare,
  Pencil,
  Plus,
  Search,
  Sparkles,
  Trash2,
  Wrench,
  X,
} from 'lucide-react';
import type { ChatSession, McpToolDefinition, McpToolId } from '../types/mcp';
import { formatShortTime } from '../utils/export';
import { ToolIcon, getToolColorClasses } from './ToolIcon';

interface LeftSidebarProps {
  open: boolean;
  onCloseMobile: () => void;
  tools: McpToolDefinition[];
  enabledTools: McpToolId[];
  onToggleTool: (toolId: McpToolId) => void;
  onInsertPrompt: (prompt: string) => void;
  sessions: ChatSession[];
  activeSessionId: string;
  timezone: string;
  onSelectSession: (id: string) => void;
  onNewChat: () => void;
  onRenameSession: (id: string, title: string) => void;
  onDeleteSession: (id: string) => void;
  onClearActiveSession: () => void;
  onExportJson: () => void;
  onExportMarkdown: () => void;
}

export function LeftSidebar({
  open,
  onCloseMobile,
  tools,
  enabledTools,
  onToggleTool,
  onInsertPrompt,
  sessions,
  activeSessionId,
  timezone,
  onSelectSession,
  onNewChat,
  onRenameSession,
  onDeleteSession,
  onClearActiveSession,
  onExportJson,
  onExportMarkdown,
}: LeftSidebarProps) {
  const [section, setSection] = useState<'tools' | 'sessions'>('tools');
  const [search, setSearch] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState('');
  const [exportOpen, setExportOpen] = useState(false);

  const filteredSessions = sessions.filter((s) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      s.title.toLowerCase().includes(q) ||
      s.messages.some((m) => m.content.toLowerCase().includes(q))
    );
  });

  const commitRename = (id: string) => {
    const trimmed = editingTitle.trim();
    if (trimmed) onRenameSession(id, trimmed);
    setEditingId(null);
    setEditingTitle('');
  };

  if (!open) return null;

  return (
    <>
      {/* Mobile backdrop */}
      <div
        className="fixed inset-0 bg-black/60 z-30 lg:hidden"
        onClick={onCloseMobile}
        aria-hidden="true"
      />

      <aside className="fixed lg:static inset-y-0 left-0 z-40 lg:z-10 w-[300px] sm:w-[310px] shrink-0 bg-[#101318] border-r border-white/[0.08] flex flex-col h-full overflow-hidden">
        {/* Top Actions Row */}
        <div className="p-3 border-b border-white/[0.08] flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => {
              onNewChat();
              onCloseMobile();
            }}
            className="flex-1 h-9 px-3 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#07140F] font-medium text-sm inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
          >
            <Plus className="w-4 h-4" />
            <span>New chat</span>
          </button>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close sidebar"
            className="lg:hidden h-9 w-9 inline-flex items-center justify-center rounded-lg border border-white/[0.08] text-slate-400 hover:text-slate-100"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Segmented Control */}
        <div className="px-3 pt-3 pb-2 shrink-0">
          <div className="grid grid-cols-2 gap-1 p-1 rounded-lg bg-[#0B0D10] border border-white/[0.06]">
            <button
              type="button"
              onClick={() => setSection('tools')}
              className={`h-8 px-2.5 rounded-md text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
                section === 'tools'
                  ? 'bg-[#1A2029] text-slate-100'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Wrench className="w-3.5 h-3.5" />
              <span>MCP Tools</span>
              <span className="font-mono-tabular text-[11px] text-emerald-400">
                {enabledTools.length}/{tools.length}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setSection('sessions')}
              className={`h-8 px-2.5 rounded-md text-xs font-medium inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap ${
                section === 'sessions'
                  ? 'bg-[#1A2029] text-slate-100'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <MessageSquare className="w-3.5 h-3.5" />
              <span>Sessions</span>
              <span className="font-mono-tabular text-[11px] text-slate-500">
                {sessions.length}
              </span>
            </button>
          </div>
        </div>

        {/* Content */}
        {section === 'tools' ? (
          <div className="flex-1 overflow-y-auto studio-scroll px-3 pb-4 pt-1 space-y-2">
            <div className="flex items-center justify-between px-1 py-1 text-xs text-slate-400">
              <span>Server workflow tools</span>
              <span className="font-mono text-[11px] text-slate-500">MCP server</span>
            </div>

            {tools.map((tool) => {
              const enabled = enabledTools.includes(tool.id);
              const colors = getToolColorClasses(tool.id);

              return (
                <div
                  key={tool.id}
                  className={`rounded-xl border transition-all p-3 ${
                    enabled
                      ? 'bg-[#141820] border-white/[0.08] hover:border-white/[0.15]'
                      : 'bg-[#0F1217] border-white/[0.04] opacity-55'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-2.5 min-w-0">
                      <div
                        className={`w-8 h-8 rounded-lg border flex items-center justify-center shrink-0 mt-0.5 ${colors.surface}`}
                      >
                        <ToolIcon toolId={tool.id} className={`w-4 h-4 ${colors.icon}`} />
                      </div>
                      <div className="min-w-0">
                        <div className="text-[13px] font-medium text-slate-100 truncate">
                          {tool.name}
                        </div>
                        <div className="font-mono text-[11px] text-slate-400 truncate mt-0.5">
                          {tool.operationTag}
                        </div>
                      </div>
                    </div>

                    {/* Toggle switch */}
                    <button
                      type="button"
                      role="switch"
                      aria-checked={enabled}
                      aria-label={`Toggle ${tool.name} tool`}
                      onClick={() => onToggleTool(tool.id)}
                      className={`relative w-9 h-5 rounded-full shrink-0 mt-1 transition-colors ${
                        enabled ? 'bg-emerald-500' : 'bg-slate-700'
                      }`}
                    >
                      <span
                        className={`block w-3.5 h-3.5 rounded-full bg-white transition-transform ${
                          enabled ? 'translate-x-[19px]' : 'translate-x-[3px]'
                        }`}
                      />
                    </button>
                  </div>

                  <p className="text-xs text-slate-400 leading-relaxed mt-2">
                    {tool.description}
                  </p>

                  {tool.endpoint && (
                    <div className="mt-1.5 font-mono text-[10px] text-slate-500 truncate">
                      {tool.endpoint}
                    </div>
                  )}

                  {/* Clickable sample prompt chips */}
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {tool.samplePrompts.map((prompt) => (
                      <button
                        key={prompt}
                        type="button"
                        onClick={() => {
                          onInsertPrompt(prompt);
                          onCloseMobile();
                        }}
                        className="text-left text-[11px] leading-snug px-2 py-1 rounded-md bg-white/[0.04] hover:bg-emerald-500/12 border border-white/[0.06] hover:border-emerald-500/30 text-slate-300 hover:text-emerald-200 transition-colors"
                      >
                        <Sparkles className="w-2.5 h-2.5 inline mr-1 opacity-70" />
                        {prompt.length > 44 ? `${prompt.slice(0, 44)}…` : prompt}
                      </button>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="flex-1 flex flex-col min-h-0">
            {/* Search input */}
            <div className="px-3 pb-2 pt-1 shrink-0">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search sessions..."
                  aria-label="Search chat sessions"
                  className="w-full h-8 pl-8 pr-7 rounded-lg bg-[#0B0D10] border border-white/[0.08] text-xs text-slate-200 placeholder:text-slate-500 focus:outline-none focus:border-emerald-500/50"
                />
                {search && (
                  <button
                    type="button"
                    onClick={() => setSearch('')}
                    aria-label="Clear search"
                    className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Session list */}
            <div className="flex-1 overflow-y-auto studio-scroll px-3 space-y-1">
              {filteredSessions.length === 0 ? (
                <div className="py-10 text-center text-xs text-slate-500">
                  No matching sessions found.
                </div>
              ) : (
                filteredSessions.map((session) => {
                  const isActive = session.id === activeSessionId;
                  const isEditing = editingId === session.id;

                  return (
                    <div
                      key={session.id}
                      className={`group rounded-lg border px-2.5 py-2 transition-colors ${
                        isActive
                          ? 'bg-[#161B24] border-emerald-500/30 text-slate-100'
                          : 'bg-transparent border-transparent hover:bg-white/[0.04] text-slate-300'
                      }`}
                    >
                      {isEditing ? (
                        <form
                          onSubmit={(e) => {
                            e.preventDefault();
                            commitRename(session.id);
                          }}
                          className="flex items-center gap-1.5"
                        >
                          <input
                            autoFocus
                            value={editingTitle}
                            onChange={(e) => setEditingTitle(e.target.value)}
                            onBlur={() => commitRename(session.id)}
                            className="flex-1 min-w-0 h-7 px-2 rounded bg-[#0B0D10] border border-emerald-500/40 text-xs text-slate-100 focus:outline-none"
                          />
                          <button
                            type="submit"
                            aria-label="Save session name"
                            className="h-7 w-7 inline-flex items-center justify-center rounded bg-emerald-500/20 text-emerald-300"
                          >
                            <Check className="w-3.5 h-3.5" />
                          </button>
                        </form>
                      ) : (
                        <div className="flex items-start justify-between gap-2">
                          <button
                            type="button"
                            onClick={() => {
                              onSelectSession(session.id);
                              onCloseMobile();
                            }}
                            className="flex-1 min-w-0 text-left"
                          >
                            <div className="text-[13px] font-medium truncate">
                              {session.title}
                            </div>
                            <div className="flex items-center gap-1.5 text-[11px] text-slate-500 font-mono-tabular mt-0.5">
                              <span>{session.messages.length} msgs</span>
                              <span aria-hidden="true">·</span>
                              <span>{formatShortTime(session.updatedAt, timezone)}</span>
                            </div>
                          </button>

                          <div className="flex items-center gap-0.5 opacity-80 group-hover:opacity-100 shrink-0">
                            <button
                              type="button"
                              aria-label={`Rename ${session.title}`}
                              onClick={() => {
                                setEditingId(session.id);
                                setEditingTitle(session.title);
                              }}
                              className="p-1 rounded hover:bg-white/[0.08] text-slate-400 hover:text-slate-100"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              aria-label={`Delete ${session.title}`}
                              onClick={() => onDeleteSession(session.id)}
                              className="p-1 rounded hover:bg-rose-500/15 text-slate-400 hover:text-rose-400"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })
              )}
            </div>

            {/* Session Export / Clear footer */}
            <div className="p-3 border-t border-white/[0.08] shrink-0 space-y-2 relative">
              {exportOpen && (
                <div className="rounded-lg border border-white/[0.1] bg-[#161A21] p-1.5 space-y-1">
                  <button
                    type="button"
                    onClick={() => {
                      onExportJson();
                      setExportOpen(false);
                    }}
                    className="w-full px-2.5 py-1.5 rounded-md text-xs text-slate-200 hover:bg-white/[0.06] flex items-center gap-2"
                  >
                    <FileJson className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Export current chat as JSON</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      onExportMarkdown();
                      setExportOpen(false);
                    }}
                    className="w-full px-2.5 py-1.5 rounded-md text-xs text-slate-200 hover:bg-white/[0.06] flex items-center gap-2"
                  >
                    <FileText className="w-3.5 h-3.5 text-sky-400" />
                    <span>Export current chat as Markdown</span>
                  </button>
                </div>
              )}

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => setExportOpen((v) => !v)}
                  className="h-8 px-2.5 rounded-lg border border-white/[0.08] bg-white/[0.03] hover:bg-white/[0.07] text-xs font-medium text-slate-200 inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Export</span>
                </button>
                <button
                  type="button"
                  onClick={onClearActiveSession}
                  className="h-8 px-2.5 rounded-lg border border-white/[0.08] bg-white/[0.03] hover:bg-rose-500/12 hover:border-rose-500/25 text-xs font-medium text-slate-300 hover:text-rose-300 inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                  <span>Clear chat</span>
                </button>
              </div>
            </div>
          </div>
        )}
      </aside>
    </>
  );
}
