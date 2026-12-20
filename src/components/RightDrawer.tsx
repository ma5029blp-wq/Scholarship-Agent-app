import { useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  Bot,
  Braces,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Database,
  Download,
  GitBranch,
  Loader2,
  MessageSquare,
  Plug,
  ScrollText,
  Server,
  X,
} from 'lucide-react';
import { MCP_TOOLS } from '../data/mcpCatalog';
import type {
  ExecutionLogEntry,
  McpToolId,
  RequestResponsePayload,
} from '../types/mcp';
import { exportJsonObject, formatShortTime } from '../utils/export';
import { ToolIcon, getToolColorClasses } from './ToolIcon';

export type RightDrawerTab = 'logs' | 'json' | 'topology';

interface RightDrawerProps {
  open: boolean;
  activeTab: RightDrawerTab;
  onChangeTab: (tab: RightDrawerTab) => void;
  onClose: () => void;
  logs: ExecutionLogEntry[];
  selectedLogId: string | null;
  onSelectLog: (log: ExecutionLogEntry) => void;
  latestPayload: RequestResponsePayload | null;
  enabledTools: McpToolId[];
  timezone: string;
  onToggleTool: (toolId: McpToolId) => void;
}

export function RightDrawer({
  open,
  activeTab,
  onChangeTab,
  onClose,
  logs,
  selectedLogId,
  onSelectLog,
  latestPayload,
  enabledTools,
  timezone,
  onToggleTool,
}: RightDrawerProps) {
  const [logFilter, setLogFilter] = useState<'all' | 'success' | 'error'>('all');
  const [copiedKey, setCopiedKey] = useState<'req' | 'res' | null>(null);

  if (!open) return null;

  const selectedLog = logs.find((l) => l.id === selectedLogId) || logs[0] || null;
  const displayedPayload: RequestResponsePayload | null =
    selectedLog?.fullPayload ?? latestPayload ?? null;

  const filteredLogs = logs.filter((log) => {
    if (logFilter === 'all') return true;
    if (logFilter === 'success') return log.status === 'success';
    return log.status === 'auth_error' || log.status === 'error';
  });

  const handleCopy = async (key: 'req' | 'res', data: unknown) => {
    try {
      await navigator.clipboard.writeText(JSON.stringify(data, null, 2));
      setCopiedKey(key);
      setTimeout(() => setCopiedKey(null), 1600);
    } catch {
      // Ignore clipboard failure in restricted iframes
    }
  };

  const getLatestStatusForTool = (toolId: McpToolId) => {
    const match = logs.find((l) => l.toolId === toolId);
    return match?.status ?? null;
  };

  return (
    <>
      <div
        className="fixed inset-0 bg-black/60 z-30 xl:hidden"
        onClick={onClose}
        aria-hidden="true"
      />

      <aside className="fixed xl:static inset-y-0 right-0 z-40 xl:z-10 w-[340px] sm:w-[390px] max-w-[95vw] shrink-0 bg-[#101318] border-l border-white/[0.08] flex flex-col h-full overflow-hidden">
        {/* Drawer Header */}
        <div className="h-12 px-3.5 border-b border-white/[0.08] flex items-center justify-between gap-2 shrink-0">
          <div className="text-sm font-semibold text-slate-100 font-display truncate">
            Execution Inspector
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close execution drawer"
            className="h-8 w-8 inline-flex items-center justify-center rounded-md text-slate-400 hover:text-slate-100 hover:bg-white/[0.06]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Tabs */}
        <div className="px-3 pt-2.5 pb-2 border-b border-white/[0.06] shrink-0">
          <div className="grid grid-cols-3 gap-1 p-1 rounded-lg bg-[#0B0D10] border border-white/[0.06]">
            <button
              type="button"
              onClick={() => onChangeTab('logs')}
              className={`h-8 px-2 rounded-md text-xs font-medium inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors ${
                activeTab === 'logs'
                  ? 'bg-[#1A2029] text-slate-100'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <ScrollText className="w-3.5 h-3.5" />
              <span>Tool Logs</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeTab('json')}
              className={`h-8 px-2 rounded-md text-xs font-medium inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors ${
                activeTab === 'json'
                  ? 'bg-[#1A2029] text-slate-100'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <Braces className="w-3.5 h-3.5" />
              <span>Payload</span>
            </button>
            <button
              type="button"
              onClick={() => onChangeTab('topology')}
              className={`h-8 px-2 rounded-md text-xs font-medium inline-flex items-center justify-center gap-1.5 whitespace-nowrap transition-colors ${
                activeTab === 'topology'
                  ? 'bg-[#1A2029] text-slate-100'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              <GitBranch className="w-3.5 h-3.5" />
              <span>Topology</span>
            </button>
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto studio-scroll p-3.5">
          {activeTab === 'logs' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center gap-1">
                  {(['all', 'success', 'error'] as const).map((f) => (
                    <button
                      key={f}
                      type="button"
                      onClick={() => setLogFilter(f)}
                      className={`px-2.5 py-1 rounded-md text-[11px] font-medium capitalize transition-colors ${
                        logFilter === f
                          ? 'bg-white/[0.1] text-slate-100'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      {f}
                    </button>
                  ))}
                </div>
                <span className="text-[11px] text-slate-500 font-mono-tabular">
                  {filteredLogs.length} calls
                </span>
              </div>

              {filteredLogs.length === 0 ? (
                <div className="py-12 text-center text-xs text-slate-500">
                  No tool execution logs match this filter yet.
                </div>
              ) : (
                <div className="space-y-2">
                  {filteredLogs.map((log) => {
                    const isSelected = selectedLog?.id === log.id;
                    const colors = getToolColorClasses(log.toolId);
                    const isError = log.status === 'auth_error' || log.status === 'error';
                    const isPending = log.status === 'pending';

                    return (
                      <button
                        key={log.id}
                        type="button"
                        onClick={() => {
                          onSelectLog(log);
                          onChangeTab('json');
                        }}
                        className={`w-full text-left rounded-xl border p-3 transition-colors ${
                          isSelected
                            ? 'bg-[#171C26] border-emerald-500/35'
                            : 'bg-[#13171E] border-white/[0.07] hover:border-white/[0.15]'
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <div
                              className={`w-7 h-7 rounded-md border flex items-center justify-center shrink-0 ${colors.surface}`}
                            >
                              <ToolIcon toolId={log.toolId} className={`w-3.5 h-3.5 ${colors.icon}`} />
                            </div>
                            <div className="min-w-0">
                              <div className="text-xs font-medium text-slate-100 truncate">
                                {log.toolName}
                              </div>
                              <div className="font-mono text-[10px] text-slate-400 truncate">
                                {log.operationTag}
                              </div>
                            </div>
                          </div>

                          <span
                            className={`inline-flex items-center gap-1 text-[10px] font-medium whitespace-nowrap shrink-0 ${
                              isError
                                ? 'text-rose-400'
                                : isPending
                                ? 'text-amber-400'
                                : 'text-emerald-400'
                            }`}
                          >
                            {isError ? (
                              <AlertTriangle className="w-3 h-3" />
                            ) : isPending ? (
                              <Loader2 className="w-3 h-3 animate-spin" />
                            ) : (
                              <CheckCircle2 className="w-3 h-3" />
                            )}
                            {log.status === 'auth_error'
                              ? 'Auth Error'
                              : log.status === 'error'
                              ? 'Error'
                              : isPending
                              ? 'Pending'
                              : 'Success'}
                          </span>
                        </div>

                        <div className="mt-2 pt-2 border-t border-white/[0.05] flex items-center justify-between text-[11px] text-slate-500 font-mono-tabular">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="w-3 h-3" />
                            {formatShortTime(log.timestamp, timezone)}
                          </span>
                          <span>
                            {log.httpStatus ? `HTTP ${log.httpStatus} · ` : ''}
                            {log.latencyMs}ms
                          </span>
                        </div>

                        {log.errorMessage && (
                          <div className="mt-2 text-[11px] text-rose-300/90 leading-snug">
                            {log.errorMessage}
                          </div>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeTab === 'json' && (
            <div className="space-y-4">
              {selectedLog && (
                <div className="pb-2 border-b border-white/[0.06] flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <div className="text-xs font-medium text-slate-100 truncate">
                      {selectedLog.toolName} · <span className="font-mono text-slate-400">{selectedLog.operationTag}</span>
                    </div>
                    <div className="text-[11px] text-slate-500 font-mono-tabular mt-0.5">
                      {selectedLog.latencyMs}ms · {displayedPayload?.mode === 'live' ? 'Live n8n' : 'Demo Simulation'}
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      exportJsonObject(
                        {
                          toolCall: selectedLog,
                          payload: displayedPayload,
                        },
                        `${selectedLog.toolId}-payload.json`
                      )
                    }
                    className="h-7 px-2 rounded-md border border-white/[0.08] text-[11px] text-slate-300 hover:bg-white/[0.06] inline-flex items-center gap-1 shrink-0"
                  >
                    <Download className="w-3 h-3" />
                    <span>JSON</span>
                  </button>
                </div>
              )}

              {!displayedPayload && !selectedLog ? (
                <div className="py-12 text-center text-xs text-slate-500">
                  Send a message or click a tool execution step to inspect Request/Response JSON.
                </div>
              ) : (
                <>
                  {/* Request JSON */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-medium text-slate-300">
                        Request Payload
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopy('req', selectedLog ? selectedLog.args : displayedPayload?.request)
                        }
                        className="text-[11px] text-slate-400 hover:text-slate-100 inline-flex items-center gap-1"
                      >
                        {copiedKey === 'req' ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-400" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                    <pre className="p-3 rounded-xl bg-[#0B0D10] border border-white/[0.07] font-mono text-[11px] leading-relaxed text-sky-200/90 overflow-x-auto studio-scroll">
                      {JSON.stringify(
                        selectedLog ? { tool: selectedLog.operationTag, args: selectedLog.args } : displayedPayload?.request,
                        null,
                        2
                      )}
                    </pre>
                  </div>

                  {/* Response JSON */}
                  <div>
                    <div className="flex items-center justify-between mb-1.5">
                      <span className="text-xs font-medium text-slate-300">
                        Response Payload
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          handleCopy(
                            'res',
                            selectedLog
                              ? selectedLog.response ?? { error: selectedLog.errorMessage, httpStatus: selectedLog.httpStatus }
                              : displayedPayload?.response
                          )
                        }
                        className="text-[11px] text-slate-400 hover:text-slate-100 inline-flex items-center gap-1"
                      >
                        {copiedKey === 'res' ? (
                          <>
                            <Check className="w-3 h-3 text-emerald-400" />
                            <span>Copied</span>
                          </>
                        ) : (
                          <>
                            <Copy className="w-3 h-3" />
                            <span>Copy</span>
                          </>
                        )}
                      </button>
                    </div>
                    <pre
                      className={`p-3 rounded-xl bg-[#0B0D10] border font-mono text-[11px] leading-relaxed overflow-x-auto studio-scroll ${
                        selectedLog && (selectedLog.status === 'auth_error' || selectedLog.status === 'error')
                          ? 'border-rose-500/30 text-rose-200/90'
                          : 'border-white/[0.07] text-emerald-200/90'
                      }`}
                    >
                      {JSON.stringify(
                        selectedLog
                          ? selectedLog.response ?? {
                              status: selectedLog.status,
                              httpStatus: selectedLog.httpStatus,
                              error: selectedLog.errorMessage,
                            }
                          : displayedPayload?.response,
                        null,
                        2
                      )}
                    </pre>
                  </div>

                  {/* Envelope preview */}
                  {displayedPayload && (
                    <div>
                      <div className="text-xs font-medium text-slate-400 mb-1.5">
                        Webhook Turn Envelope
                      </div>
                      <pre className="p-3 rounded-xl bg-[#0B0D10] border border-white/[0.06] font-mono text-[11px] leading-relaxed text-slate-300 overflow-x-auto studio-scroll">
                        {JSON.stringify(displayedPayload.request, null, 2)}
                      </pre>
                    </div>
                  )}
                </>
              )}
            </div>
          )}

          {activeTab === 'topology' && (
            <div className="space-y-4">
              {/* Client Workflow */}
              <div className="rounded-xl border border-white/[0.08] bg-[#141820] p-3">
                <div className="flex items-center justify-between mb-2.5">
                  <span className="text-xs font-semibold text-slate-100">Client Workflow</span>
                  <span className="font-mono text-[11px] text-slate-400">mcp client</span>
                </div>

                <div className="flex flex-col items-center gap-1.5">
                  <div className="w-full rounded-lg bg-[#0B0D10] border border-white/[0.08] px-3 py-2 flex items-center gap-2.5">
                    <MessageSquare className="w-4 h-4 text-sky-400 shrink-0" />
                    <div className="min-w-0">
                      <div className="text-xs font-medium text-slate-100">Chat Trigger</div>
                      <div className="text-[10px] text-slate-500">Incoming prompt stream</div>
                    </div>
                  </div>

                  <ArrowDown className="w-3.5 h-3.5 text-slate-600" />

                  <div className="w-full rounded-lg bg-[#0B0D10] border border-emerald-500/30 px-3 py-2.5">
                    <div className="flex items-center gap-2">
                      <Bot className="w-4 h-4 text-emerald-400 shrink-0" />
                      <div className="text-xs font-semibold text-slate-100">AI Agent</div>
                    </div>
                    <div className="mt-2 pt-2 border-t border-white/[0.06] grid grid-cols-3 gap-1.5 text-[10px] text-slate-400">
                      <div className="rounded bg-white/[0.03] px-1.5 py-1 text-center">
                        OpenAI Model
                      </div>
                      <div className="rounded bg-white/[0.03] px-1.5 py-1 text-center inline-flex items-center justify-center gap-1">
                        <Database className="w-2.5 h-2.5" />
                        Memory
                      </div>
                      <div className="rounded bg-emerald-500/12 text-emerald-300 px-1.5 py-1 text-center inline-flex items-center justify-center gap-1">
                        <Plug className="w-2.5 h-2.5" />
                        MCP Client
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Bridge */}
              <div className="flex flex-col items-center gap-1 text-[10px] font-mono text-slate-500">
                <div className="h-3 w-px bg-emerald-500/40" />
                <span>SSE / HTTP JSON-RPC Bridge</span>
                <ArrowDown className="w-3.5 h-3.5 text-emerald-400" />
              </div>

              {/* Server Workflow */}
              <div className="rounded-xl border border-white/[0.08] bg-[#141820] p-3">
                <div className="flex items-center justify-between mb-2.5">
                  <div className="flex items-center gap-2">
                    <Server className="w-3.5 h-3.5 text-amber-400" />
                    <span className="text-xs font-semibold text-slate-100">Server Workflow</span>
                  </div>
                  <span className="font-mono text-[11px] text-slate-400">MCP server</span>
                </div>

                <div className="rounded-lg bg-[#0B0D10] border border-white/[0.08] px-3 py-2 text-xs text-slate-200 mb-2.5">
                  MCP Server Trigger
                  <div className="text-[10px] text-slate-500 font-mono mt-0.5">
                    Exposes {enabledTools.length} of {MCP_TOOLS.length} tools
                  </div>
                </div>

                <div className="space-y-1.5">
                  {MCP_TOOLS.map((tool) => {
                    const enabled = enabledTools.includes(tool.id);
                    const lastStatus = getLatestStatusForTool(tool.id);
                    const colors = getToolColorClasses(tool.id);

                    return (
                      <button
                        key={tool.id}
                        type="button"
                        onClick={() => onToggleTool(tool.id)}
                        className={`w-full rounded-lg border px-2.5 py-2 flex items-center justify-between gap-2 text-left transition-colors ${
                          enabled
                            ? 'bg-[#0B0D10] border-white/[0.08] hover:border-white/[0.16]'
                            : 'bg-[#0B0D10]/50 border-white/[0.04] opacity-50'
                        }`}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <ToolIcon toolId={tool.id} className={`w-3.5 h-3.5 shrink-0 ${colors.icon}`} />
                          <div className="min-w-0">
                            <div className="text-xs font-medium text-slate-100 truncate">
                              {tool.name}
                            </div>
                            <div className="font-mono text-[10px] text-slate-500 truncate">
                              {tool.operationTag}
                            </div>
                          </div>
                        </div>

                        <span
                          className={`text-[10px] font-medium whitespace-nowrap shrink-0 ${
                            !enabled
                              ? 'text-slate-500'
                              : lastStatus === 'auth_error' || lastStatus === 'error'
                              ? 'text-rose-400'
                              : lastStatus === 'pending'
                              ? 'text-amber-400'
                              : lastStatus === 'success'
                              ? 'text-emerald-400'
                              : 'text-slate-400'
                          }`}
                        >
                          {!enabled
                            ? 'Filtered'
                            : lastStatus === 'auth_error'
                            ? 'Auth Error'
                            : lastStatus === 'error'
                            ? 'Error'
                            : lastStatus === 'pending'
                            ? 'Pending'
                            : lastStatus === 'success'
                            ? 'OK'
                            : 'Ready'}
                        </span>
                      </button>
                    );
                  })}
                </div>
                <p className="mt-2.5 text-[11px] text-slate-500">
                  Click any tool node above to toggle its active filter for the agent.
                </p>
              </div>
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
