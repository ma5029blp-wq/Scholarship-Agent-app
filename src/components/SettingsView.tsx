import { useState } from 'react';
import { Check, Copy, Database, Info, RefreshCw, Server } from 'lucide-react';
import { AGENT_MCP_CAPABILITIES } from '../config/n8nConfig';
import type { ConnectionStatus, StudentProfile } from '../types/scholarship';

interface SettingsViewProps {
  connectionStatus: ConnectionStatus;
  onRefreshStatus: () => Promise<void>;
  profile: StudentProfile;
  onSaveProfile: (next: StudentProfile) => void;
}

const ENV_TEMPLATE = `N8N_CHAT_WEBHOOK_URL=
# Optional shared secret header (X-Webhook-Token)
N8N_WEBHOOK_SECRET=`;

export function SettingsView({
  connectionStatus,
  onRefreshStatus,
  profile,
  onSaveProfile,
}: SettingsViewProps) {
  const [draft, setDraft] = useState<StudentProfile>(profile);
  const [copiedEnv, setCopiedEnv] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleCopyEnv = async () => {
    try {
      await navigator.clipboard.writeText(ENV_TEMPLATE);
      setCopiedEnv(true);
      setTimeout(() => setCopiedEnv(false), 1800);
    } catch {
      // Ignore clipboard failure
    }
  };

  const handleRefresh = async () => {
    setRefreshing(true);
    try {
      await onRefreshStatus();
    } finally {
      setRefreshing(false);
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    onSaveProfile(draft);
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 2200);
  };

  return (
    <div className="flex-1 overflow-y-auto sn-scroll">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 py-6 sm:py-8 space-y-6">
        <div>
          <h1 className="font-display text-2xl font-semibold text-slate-900">Settings</h1>
          <p className="text-sm text-slate-600 mt-1">
            Update your student profile and review the single n8n Chat Trigger setup status.
          </p>
        </div>

        {/* Single Chat Trigger Setup Card */}
        <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-xl bg-teal-50 border border-teal-200 text-teal-700 flex items-center justify-center shrink-0">
                <Server className="w-4 h-4" />
              </div>
              <div>
                <h2 className="font-display text-base font-semibold text-slate-900">
                  n8n Chat Trigger connection
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  One server-side Chat Trigger URL powers the entire Scholarship Agent.
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 shrink-0">
              <span
                className={`text-xs font-medium whitespace-nowrap ${
                  connectionStatus.chatTriggerConfigured ? 'text-emerald-700' : 'text-amber-700'
                }`}
              >
                {connectionStatus.chatTriggerConfigured ? 'Live Chat Configured' : 'Demo Mode'}
              </span>
              <button
                type="button"
                onClick={() => void handleRefresh()}
                disabled={refreshing}
                className="h-8 px-3 rounded-lg border border-slate-200 bg-white hover:bg-slate-50 text-xs font-medium text-slate-700 inline-flex items-center gap-1.5"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
            </div>
          </div>

          <div className="p-6 space-y-4">
            <div className="rounded-xl bg-slate-50 border border-slate-200/80 p-4 flex items-start gap-2.5 text-xs text-slate-700 leading-relaxed">
              <Info className="w-4 h-4 text-teal-600 shrink-0 mt-0.5" />
              <div>
                <strong>No per-tool webhook URLs required.</strong> This app does not ask for
                separate endpoints for scholarship search, CGPA conversion, calculator,
                deadlines, email reminders, or Google Sheets, and the browser never calls the
                MCP tool server directly. When live integration is ready, configure only your
                server-side <code className="font-mono text-[11px]">N8N_CHAT_WEBHOOK_URL</code>{' '}
                pointing to your n8n Chat Trigger — the Scholarship Agent handles all connected
                MCP tools internally.
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-medium text-slate-700">
                  Server environment variable (optional until live setup)
                </span>
                <button
                  type="button"
                  onClick={() => void handleCopyEnv()}
                  className="text-xs font-medium text-teal-700 hover:text-teal-900 inline-flex items-center gap-1"
                >
                  {copiedEnv ? (
                    <>
                      <Check className="w-3.5 h-3.5" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>
              </div>
              <pre className="p-3.5 rounded-xl bg-[#0F172A] text-slate-200 font-mono text-xs overflow-x-auto leading-relaxed">
                {ENV_TEMPLATE}
              </pre>
            </div>
          </div>
        </div>

        {/* Agent-managed MCP Tools */}
        <div className="rounded-2xl border border-slate-200 bg-white overflow-hidden">
          <div className="px-6 py-4 border-b border-slate-100">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Tools handled inside your n8n Scholarship Agent
            </h2>
            <p className="text-xs text-slate-500 mt-0.5">
              In Demo Mode, these workflows are simulated locally with clearly labeled sample data.
            </p>
          </div>
          <ul className="divide-y divide-slate-100">
            {AGENT_MCP_CAPABILITIES.map((cap) => (
              <li
                key={cap.name}
                className="px-6 py-3 flex items-center justify-between gap-4 text-xs"
              >
                <div className="min-w-0">
                  <div className="font-medium text-slate-900">{cap.name}</div>
                  <div className="text-slate-500 mt-0.5">{cap.description}</div>
                </div>
                <span className="text-slate-500 whitespace-nowrap shrink-0">
                  {connectionStatus.chatTriggerConfigured
                    ? 'Via Chat Agent MCP'
                    : 'Sample / Local preview'}
                </span>
              </li>
            ))}
          </ul>
        </div>

        {/* Student Profile */}
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-slate-200 bg-white p-6 space-y-4"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-display text-base font-semibold text-slate-900">
              Student profile (used for chat matching)
            </h2>
            {savedNotice && (
              <span className="text-xs font-medium text-emerald-700">Saved locally</span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="block text-xs font-medium text-slate-600 mb-1">Full name</span>
              <input
                type="text"
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                placeholder="Optional"
                className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-teal-500 focus:bg-white"
              />
            </label>

            <label className="block">
              <span className="block text-xs font-medium text-slate-600 mb-1">
                Default email (for reminders)
              </span>
              <input
                type="email"
                value={draft.email}
                onChange={(e) => setDraft({ ...draft, email: e.target.value })}
                placeholder="student@example.com"
                className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-teal-500 focus:bg-white"
              />
            </label>

            <label className="block">
              <span className="block text-xs font-medium text-slate-600 mb-1">Study level</span>
              <select
                value={draft.studyLevel}
                onChange={(e) => setDraft({ ...draft, studyLevel: e.target.value })}
                className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-teal-500 focus:bg-white"
              >
                <option value="Bachelor's">Bachelor&apos;s</option>
                <option value="Master's">Master&apos;s</option>
                <option value="PhD">PhD</option>
              </select>
            </label>

            <label className="block">
              <span className="block text-xs font-medium text-slate-600 mb-1">
                Field of study
              </span>
              <input
                type="text"
                value={draft.fieldOfStudy}
                onChange={(e) => setDraft({ ...draft, fieldOfStudy: e.target.value })}
                placeholder="e.g. Computer Science"
                className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-teal-500 focus:bg-white"
              />
            </label>

            <label className="block">
              <span className="block text-xs font-medium text-slate-600 mb-1">
                Target country
              </span>
              <input
                type="text"
                value={draft.targetCountry}
                onChange={(e) => setDraft({ ...draft, targetCountry: e.target.value })}
                placeholder="Any, Germany, UK, Canada..."
                className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-teal-500 focus:bg-white"
              />
            </label>

            <div className="grid grid-cols-2 gap-2">
              <label className="block">
                <span className="block text-xs font-medium text-slate-600 mb-1">CGPA</span>
                <input
                  type="text"
                  value={draft.currentCgpa}
                  onChange={(e) => setDraft({ ...draft, currentCgpa: e.target.value })}
                  className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 text-sm tabular-nums focus:outline-none focus:border-teal-500 focus:bg-white"
                />
              </label>
              <label className="block">
                <span className="block text-xs font-medium text-slate-600 mb-1">Scale</span>
                <select
                  value={draft.currentScale}
                  onChange={(e) => setDraft({ ...draft, currentScale: e.target.value })}
                  className="w-full h-10 px-2.5 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-teal-500 focus:bg-white"
                >
                  <option value="4.0">4.0</option>
                  <option value="4.3">4.3</option>
                  <option value="5.0">5.0</option>
                  <option value="10.0">10.0</option>
                  <option value="100">100%</option>
                </select>
              </label>
            </div>
          </div>

          <button
            type="submit"
            className="h-9 px-4 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold transition-colors"
          >
            Save profile preferences
          </button>
        </form>

        {/* Ingestion Workflow Note */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 flex items-start gap-3">
          <Database className="w-5 h-5 text-teal-600 shrink-0 mt-0.5" />
          <div className="text-xs text-slate-600 leading-relaxed space-y-1">
            <div className="font-semibold text-slate-900">
              Knowledge-base ingestion pipeline (n8n)
            </div>
            <p>
              Scholarship documents are indexed in your separate n8n ingestion workflow:{' '}
              <strong>Document Loader → Text Splitter → Embeddings → Vector Store</strong>. The
              live Scholarship Agent queries that vector store automatically when you send a
              message through the Chat Trigger.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
