import { useState } from 'react';
import {
  AlertTriangle,
  CheckCircle2,
  Loader2,
  RefreshCw,
  ShieldCheck,
  X,
} from 'lucide-react';
import { testN8nConnection } from '../services/n8nClient';
import type { ConnectionStatus, StudioSettings } from '../types/mcp';

interface SettingsDrawerProps {
  open: boolean;
  settings: StudioSettings;
  onChange: (next: StudioSettings) => void;
  onStatusUpdate: (status: ConnectionStatus) => void;
  onClose: () => void;
}

export function SettingsDrawer({
  open,
  settings,
  onChange,
  onStatusUpdate,
  onClose,
}: SettingsDrawerProps) {
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState<{ ok: boolean; message: string; latencyMs: number } | null>(null);

  if (!open) return null;

  const handleTest = async () => {
    setTesting(true);
    setTestResult(null);
    const result = await testN8nConnection(settings);
    setTestResult({ ok: result.ok, message: result.message, latencyMs: result.latencyMs });
    onStatusUpdate(result.status);
    setTesting(false);
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <div
        className="absolute inset-0 bg-black/65"
        onClick={onClose}
        aria-hidden="true"
      />

      <div
        role="dialog"
        aria-modal="true"
        aria-label="n8n and MCP settings"
        className="relative w-full max-w-[440px] h-full bg-[#101318] border-l border-white/[0.1] flex flex-col overflow-hidden"
      >
        <div className="h-14 px-5 border-b border-white/[0.08] flex items-center justify-between shrink-0">
          <div>
            <h2 className="font-display text-base font-semibold text-slate-100">
              Connection & MCP Settings
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close settings"
            className="h-8 w-8 inline-flex items-center justify-center rounded-md text-slate-400 hover:text-slate-100 hover:bg-white/[0.06]"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto studio-scroll p-5 space-y-5">
          {/* Runtime Mode */}
          <div>
            <label className="block text-xs font-medium text-slate-300 mb-2">
              Execution Mode
            </label>
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-lg bg-[#0B0D10] border border-white/[0.08]">
              <button
                type="button"
                onClick={() => onChange({ ...settings, mode: 'demo' })}
                className={`h-9 rounded-md text-xs font-medium transition-colors ${
                  settings.mode === 'demo'
                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent'
                }`}
              >
                Demo Simulation
              </button>
              <button
                type="button"
                onClick={() => onChange({ ...settings, mode: 'live' })}
                className={`h-9 rounded-md text-xs font-medium transition-colors ${
                  settings.mode === 'live'
                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-500/30'
                    : 'text-slate-400 hover:text-slate-200 border border-transparent'
                }`}
              >
                Live n8n Endpoint
              </button>
            </div>
            <p className="mt-2 text-xs text-slate-500 leading-relaxed">
              {settings.mode === 'demo'
                ? 'Simulates the mcp client agent and all 7 MCP server tools locally with realistic PKT responses.'
                : 'Routes prompts to your live n8n Chat / Webhook URL with optional server-side proxying.'}
            </p>
          </div>

          {/* Endpoint URLs */}
          <div className="space-y-3.5 pt-2 border-t border-white/[0.07]">
            <div>
              <label
                htmlFor="n8n-webhook-url"
                className="block text-xs font-medium text-slate-300 mb-1.5"
              >
                n8n Chat / Webhook URL (POST)
              </label>
              <input
                id="n8n-webhook-url"
                type="url"
                value={settings.webhookUrl}
                onChange={(e) => onChange({ ...settings, webhookUrl: e.target.value })}
                placeholder="https://your-n8n.example.com/webhook/mcp-client-chat"
                className="w-full h-9 px-3 rounded-lg bg-[#0B0D10] border border-white/[0.1] font-mono text-xs text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-emerald-500/60"
              />
            </div>

            <div>
              <label
                htmlFor="n8n-mcp-url"
                className="block text-xs font-medium text-slate-300 mb-1.5"
              >
                n8n MCP Server Endpoint URL
              </label>
              <input
                id="n8n-mcp-url"
                type="url"
                value={settings.mcpEndpointUrl}
                onChange={(e) => onChange({ ...settings, mcpEndpointUrl: e.target.value })}
                placeholder="https://your-n8n.example.com/mcp/personal-assistant"
                className="w-full h-9 px-3 rounded-lg bg-[#0B0D10] border border-white/[0.1] font-mono text-xs text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-emerald-500/60"
              />
            </div>
          </div>

          {/* Optional Auth Header */}
          <div className="space-y-3 pt-2 border-t border-white/[0.07]">
            <div className="flex items-center gap-1.5 text-xs font-medium text-slate-300">
              <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
              <span>Optional Auth / Custom Header</span>
            </div>
            <div className="grid grid-cols-5 gap-2">
              <input
                type="text"
                value={settings.authHeaderKey}
                onChange={(e) => onChange({ ...settings, authHeaderKey: e.target.value })}
                placeholder="Authorization"
                aria-label="Header name"
                className="col-span-2 h-9 px-2.5 rounded-lg bg-[#0B0D10] border border-white/[0.1] font-mono text-xs text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-emerald-500/60"
              />
              <input
                type="password"
                value={settings.authHeaderValue}
                onChange={(e) => onChange({ ...settings, authHeaderValue: e.target.value })}
                placeholder="Bearer token or secret"
                aria-label="Header value"
                className="col-span-3 h-9 px-2.5 rounded-lg bg-[#0B0D10] border border-white/[0.1] font-mono text-xs text-slate-100 placeholder:text-slate-600 focus:outline-none focus:border-emerald-500/60"
              />
            </div>
            <p className="text-[11px] text-slate-500">
              Stored locally in your browser only. Sent with live webhook requests when configured.
            </p>
          </div>

          {/* Proxy & Timezone */}
          <div className="space-y-3.5 pt-2 border-t border-white/[0.07]">
            <label className="flex items-center justify-between gap-3 cursor-pointer">
              <div>
                <div className="text-xs font-medium text-slate-200">
                  Route live requests via server proxy
                </div>
                <div className="text-[11px] text-slate-500">
                  Prevents browser CORS errors against external n8n URLs
                </div>
              </div>
              <input
                type="checkbox"
                checked={settings.useServerProxy}
                onChange={(e) => onChange({ ...settings, useServerProxy: e.target.checked })}
                className="w-4 h-4 accent-emerald-500 rounded"
              />
            </label>

            <div>
              <label
                htmlFor="studio-timezone"
                className="block text-xs font-medium text-slate-300 mb-1.5"
              >
                Timezone
              </label>
              <select
                id="studio-timezone"
                value={settings.timezone}
                onChange={(e) => onChange({ ...settings, timezone: e.target.value })}
                className="w-full h-9 px-3 rounded-lg bg-[#0B0D10] border border-white/[0.1] text-xs text-slate-100 focus:outline-none focus:border-emerald-500/60"
              >
                <option value="Asia/Karachi">Asia/Karachi (PKT · UTC+5)</option>
                <option value="UTC">UTC (Coordinated Universal Time)</option>
                <option value="Asia/Dubai">Asia/Dubai (GST · UTC+4)</option>
                <option value="Europe/London">Europe/London (GMT/BST)</option>
                <option value="America/New_York">America/New_York (ET)</option>
              </select>
            </div>
          </div>

          {/* Demo Testing Controls */}
          {settings.mode === 'demo' && (
            <div className="space-y-3 pt-2 border-t border-white/[0.07]">
              <div className="text-xs font-medium text-slate-300">
                Demo Diagnostics
              </div>

              <div className="flex items-center gap-1.5">
                {(['connected', 'publishing', 'error'] as const).map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => {
                      onChange({ ...settings, demoStatus: s });
                      onStatusUpdate(s);
                    }}
                    className={`flex-1 h-8 rounded-md text-xs font-medium capitalize border transition-colors ${
                      settings.demoStatus === s
                        ? s === 'connected'
                          ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300'
                          : s === 'publishing'
                          ? 'bg-amber-500/15 border-amber-500/35 text-amber-300'
                          : 'bg-rose-500/15 border-rose-500/35 text-rose-300'
                        : 'bg-white/[0.02] border-white/[0.08] text-slate-400 hover:text-slate-200'
                    }`}
                  >
                    {s}
                  </button>
                ))}
              </div>

              <label className="flex items-center justify-between gap-3 cursor-pointer">
                <div>
                  <div className="text-xs font-medium text-slate-200">
                    Simulate Tavily API key error (401)
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Preview graceful Auth Error banners on Tavily searches
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={settings.simulateTavilyAuthError}
                  onChange={(e) =>
                    onChange({ ...settings, simulateTavilyAuthError: e.target.checked })
                  }
                  className="w-4 h-4 accent-rose-500 rounded"
                />
              </label>
            </div>
          )}

          {/* Test Result */}
          {testResult && (
            <div
              className={`rounded-lg border p-3 text-xs flex items-start gap-2.5 ${
                testResult.ok
                  ? 'bg-emerald-500/10 border-emerald-500/25 text-emerald-200'
                  : 'bg-rose-500/10 border-rose-500/25 text-rose-200'
              }`}
            >
              {testResult.ok ? (
                <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              ) : (
                <AlertTriangle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
              )}
              <div className="min-w-0">
                <div className="font-medium">{testResult.message}</div>
                {testResult.latencyMs > 0 && (
                  <div className="font-mono-tabular text-[11px] opacity-80 mt-0.5">
                    Latency: {testResult.latencyMs}ms
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 border-t border-white/[0.08] flex items-center justify-between gap-3 shrink-0">
          <button
            type="button"
            onClick={handleTest}
            disabled={testing}
            className="h-9 px-3.5 rounded-lg border border-white/[0.1] bg-white/[0.04] hover:bg-white/[0.08] text-xs font-medium text-slate-200 inline-flex items-center gap-1.5 disabled:opacity-60"
          >
            {testing ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <RefreshCw className="w-3.5 h-3.5" />
            )}
            <span>Test connection</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            className="h-9 px-4 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-[#07140F] text-xs font-semibold transition-colors"
          >
            Done
          </button>
        </div>
      </div>
    </div>
  );
}
