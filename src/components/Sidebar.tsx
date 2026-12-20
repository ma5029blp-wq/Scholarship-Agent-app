import {
  Bookmark,
  Calculator,
  CalendarClock,
  GraduationCap,
  MessageSquare,
  Plus,
  Search,
  Settings,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import type { ChatSession, NavView } from '../types/scholarship';

interface SidebarProps {
  open: boolean;
  onCloseMobile: () => void;
  activeView: NavView;
  onNavigate: (view: NavView) => void;
  savedCount: number;
  deadlinesCount: number;
  sessions: ChatSession[];
  activeSessionId: string;
  onSelectSession: (id: string) => void;
  onNewChat: () => void;
  onOpenQuickTools: () => void;
  isAnyLiveConfigured: boolean;
}

export function Sidebar({
  open,
  onCloseMobile,
  activeView,
  onNavigate,
  savedCount,
  deadlinesCount,
  sessions,
  activeSessionId,
  onSelectSession,
  onNewChat,
  onOpenQuickTools,
  isAnyLiveConfigured,
}: SidebarProps) {
  const navItems: Array<{
    id: NavView;
    label: string;
    icon: typeof MessageSquare;
    count?: number;
  }> = [
    { id: 'chat', label: 'Chat Assistant', icon: MessageSquare },
    { id: 'search', label: 'Find Scholarships', icon: Search },
    { id: 'saved', label: 'Saved Scholarships', icon: Bookmark, count: savedCount },
    { id: 'deadlines', label: 'Deadlines', icon: CalendarClock, count: deadlinesCount },
    { id: 'cgpa', label: 'CGPA Converter', icon: SlidersHorizontal },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 bg-slate-950/60 z-30 lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-[264px] shrink-0 bg-[#0F172A] text-slate-200 border-r border-slate-800/80 flex flex-col transition-transform duration-200 lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        {/* Brand */}
        <div className="h-16 px-4 border-b border-slate-800/80 flex items-center justify-between gap-2 shrink-0">
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-teal-500/15 border border-teal-400/30 text-teal-400 flex items-center justify-center shrink-0">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div className="min-w-0">
              <div className="font-display text-[15px] font-semibold text-white truncate leading-tight">
                Scholarship Navigator
              </div>
              <div className="text-[11px] text-slate-400 truncate mt-0.5">
                {isAnyLiveConfigured ? 'n8n connected' : 'Demo mode active'}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Close navigation"
            className="lg:hidden h-8 w-8 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 inline-flex items-center justify-center"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Navigation Links */}
        <nav className="p-3 space-y-1 shrink-0" aria-label="Main navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeView === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onNavigate(item.id);
                  onCloseMobile();
                }}
                aria-current={active ? 'page' : undefined}
                className={`w-full h-10 px-3 rounded-xl text-[13.5px] font-medium flex items-center justify-between gap-2 transition-colors ${
                  active
                    ? 'bg-teal-500/15 text-teal-300 border border-teal-500/25'
                    : 'text-slate-300 hover:bg-slate-800/80 hover:text-white border border-transparent'
                }`}
              >
                <span className="flex items-center gap-2.5 min-w-0">
                  <Icon className="w-4 h-4 shrink-0" />
                  <span className="truncate">{item.label}</span>
                </span>
                {typeof item.count === 'number' && item.count > 0 && (
                  <span
                    className={`text-[11px] tabular-nums font-medium ${
                      active ? 'text-teal-200' : 'text-slate-400'
                    }`}
                  >
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Quick Tools Shortcut */}
        <div className="px-3 pb-3 border-b border-slate-800/80 shrink-0">
          <button
            type="button"
            onClick={() => {
              onOpenQuickTools();
              onCloseMobile();
            }}
            className="w-full h-9 px-3 rounded-xl bg-slate-800/70 hover:bg-slate-800 border border-slate-700/70 text-xs font-medium text-slate-200 flex items-center justify-center gap-2 transition-colors"
          >
            <Calculator className="w-3.5 h-3.5 text-teal-400" />
            <span>Quick tools</span>
          </button>
        </div>

        {/* Conversation History */}
        <div className="flex-1 min-h-0 flex flex-col px-3 py-3">
          <div className="flex items-center justify-between px-1 mb-2">
            <span className="text-[11px] font-medium text-slate-400">
              Recent conversations
            </span>
            <button
              type="button"
              onClick={() => {
                onNewChat();
                onNavigate('chat');
                onCloseMobile();
              }}
              aria-label="Start new chat"
              className="text-[11px] font-medium text-teal-400 hover:text-teal-300 inline-flex items-center gap-1"
            >
              <Plus className="w-3 h-3" />
              <span>New</span>
            </button>
          </div>

          <div className="flex-1 overflow-y-auto sn-scroll-dark space-y-1">
            {sessions.map((s) => {
              const active = activeView === 'chat' && s.id === activeSessionId;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    onSelectSession(s.id);
                    onNavigate('chat');
                    onCloseMobile();
                  }}
                  className={`w-full text-left px-2.5 py-2 rounded-lg text-xs transition-colors ${
                    active
                      ? 'bg-slate-800 text-white'
                      : 'text-slate-400 hover:bg-slate-800/50 hover:text-slate-200'
                  }`}
                >
                  <div className="truncate font-medium">{s.title}</div>
                  <div className="text-[10.5px] text-slate-500 tabular-nums mt-0.5">
                    {s.messages.length} messages
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      </aside>
    </>
  );
}
