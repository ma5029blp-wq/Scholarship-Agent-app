import { useEffect, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Loader2,
  PanelLeft,
  PanelRight,
  Settings,
} from 'lucide-react';
import type { ConnectionStatus } from '../types/mcp';
import { formatTimeInZone } from '../utils/export';

interface HeaderProps {
  status: ConnectionStatus;
  mode: 'demo' | 'live';
  timezone: string;
  leftOpen: boolean;
  rightOpen: boolean;
  onToggleLeft: () => void;
  onToggleRight: () => void;
  onOpenSettings: () => void;
}

export function Header({
  status,
  mode,
  timezone,
  leftOpen,
  rightOpen,
  onToggleLeft,
  onToggleRight,
  onOpenSettings,
}: HeaderProps) {
  const [clock, setClock] = useState(() => formatTimeInZone(new Date().toISOString(), timezone));

  useEffect(() => {
    setClock(formatTimeInZone(new Date().toISOString(), timezone));
    const timer = setInterval(() => {
      setClock(formatTimeInZone(new Date().toISOString(), timezone));
    }, 1000);
    return () => clearInterval(timer);
  }, [timezone]);

  const statusMeta =
    status === 'connected'
      ? {
          label: 'Connected',
          icon: CheckCircle2,
          cls: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/25',
        }
      : status === 'publishing'
      ? {
          label: 'Publishing',
          icon: Loader2,
          cls: 'text-amber-400 bg-amber-500/10 border-amber-500/25',
          spin: true,
        }
      : {
          label: 'Error',
          icon: AlertTriangle,
          cls: 'text-rose-400 bg-rose-500/10 border-rose-500/25',
        };

  const StatusIcon = statusMeta.icon;
  const tzLabel = timezone === 'Asia/Karachi' ? 'PKT' : timezone.split('/').pop() || timezone;

  return (
    <header className="h-14 shrink-0 border-b border-white/[0.08] bg-[#101318] px-3 sm:px-4 flex items-center justify-between gap-3 z-20">
      {/* Left Zone: Sidebar toggle + Title */}
      <div className="flex items-center gap-2.5 min-w-0">
        <button
          type="button"
          onClick={onToggleLeft}
          aria-label={leftOpen ? 'Collapse sidebar' : 'Expand sidebar'}
          aria-expanded={leftOpen}
          className="h-9 w-9 inline-flex items-center justify-center rounded-lg text-slate-400 hover:text-slate-100 hover:bg-white/[0.06] transition-colors shrink-0"
        >
          <PanelLeft className="w-[18px] h-[18px]" />
        </button>

        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-7 h-7 rounded-md bg-emerald-500/12 border border-emerald-500/30 flex items-center justify-center shrink-0">
            <Activity className="w-4 h-4 text-emerald-400" />
          </div>
          <h1 className="font-display text-[15px] sm:text-base font-semibold tracking-tight text-slate-100 whitespace-nowrap truncate">
            Personal AI MCP Studio
          </h1>
        </div>
      </div>

      {/* Right Zone: Status, Timezone, Inspector & Settings */}
      <div className="flex items-center gap-2 shrink-0">
        <button
          type="button"
          onClick={onOpenSettings}
          title={mode === 'demo' ? 'Running in Demo Mode — click to configure live n8n endpoint' : 'Live n8n endpoint configured'}
          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md border text-xs font-medium whitespace-nowrap shrink-0 transition-colors hover:brightness-110 ${statusMeta.cls}`}
        >
          <StatusIcon className={`w-3.5 h-3.5 ${statusMeta.spin ? 'animate-spin' : ''}`} />
          <span>{statusMeta.label}</span>
          <span className="hidden sm:inline text-current/70">· {mode === 'demo' ? 'Demo' : 'Live'}</span>
        </button>

        <div className="hidden md:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-white/[0.04] border border-white/[0.08] text-xs text-slate-300 font-mono-tabular whitespace-nowrap shrink-0">
          <Clock className="w-3.5 h-3.5 text-slate-400" />
          <span>{tzLabel}</span>
          <span className="text-slate-500">{clock}</span>
        </div>

        <button
          type="button"
          onClick={onToggleRight}
          aria-label={rightOpen ? 'Close execution logs drawer' : 'Open execution logs drawer'}
          aria-expanded={rightOpen}
          className={`h-9 px-2.5 inline-flex items-center gap-1.5 rounded-lg border text-xs font-medium whitespace-nowrap shrink-0 transition-colors ${
            rightOpen
              ? 'bg-emerald-500/12 border-emerald-500/30 text-emerald-300'
              : 'bg-transparent border-white/[0.08] text-slate-300 hover:bg-white/[0.06] hover:text-slate-100'
          }`}
        >
          <PanelRight className="w-4 h-4" />
          <span className="hidden lg:inline">Inspector</span>
        </button>

        <button
          type="button"
          onClick={onOpenSettings}
          aria-label="Open n8n and MCP settings"
          className="h-9 px-2.5 inline-flex items-center gap-1.5 rounded-lg border border-white/[0.08] text-xs font-medium text-slate-300 hover:bg-white/[0.06] hover:text-slate-100 transition-colors whitespace-nowrap shrink-0"
        >
          <Settings className="w-4 h-4" />
          <span className="hidden sm:inline">Settings</span>
        </button>
      </div>
    </header>
  );
}
