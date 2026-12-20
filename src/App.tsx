import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Calculator, GraduationCap, Mail, Menu, X } from 'lucide-react';
import { CgpaConverterView } from './components/CgpaConverterView';
import { ChatView } from './components/ChatView';
import { ConfirmActionModal } from './components/ConfirmActionModal';
import { DeadlinesView } from './components/DeadlinesView';
import { FindScholarshipsView } from './components/FindScholarshipsView';
import { QuickToolsDrawer } from './components/QuickToolsDrawer';
import { SavedScholarshipsView } from './components/SavedScholarshipsView';
import { ScholarshipDetailModal } from './components/ScholarshipDetailModal';
import { SettingsView } from './components/SettingsView';
import { Sidebar } from './components/Sidebar';
import { ToastContainer } from './components/ToastContainer';
import {
  DEFAULT_STUDENT_PROFILE,
  INITIAL_DEMO_DEADLINES,
} from './data/scholarships';
import {
  DEFAULT_CONNECTION_STATUS,
  fetchConnectionStatus,
  sendChatToNavigator,
} from './services/navigatorApi';
import type {
  ChatAttachment,
  ChatMessage,
  ChatSession,
  ConfirmationRequest,
  ConnectionStatus,
  DeadlineItem,
  NavView,
  Scholarship,
  StudentProfile,
  ToastNotice,
} from './types/scholarship';

const STORAGE_SESSIONS = 'sn_sessions_v1';
const STORAGE_SAVED = 'sn_saved_scholarships_v1';
const STORAGE_DEADLINES = 'sn_deadlines_v1';
const STORAGE_PROFILE = 'sn_student_profile_v1';

function createUuid(prefix = 'sn'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
}

function createEmptySession(): ChatSession {
  const now = new Date().toISOString();
  return {
    id: createUuid('chat'),
    title: 'New scholarship chat',
    createdAt: now,
    updatedAt: now,
    messages: [],
  };
}

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson(key: string, value: unknown) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota or sandbox errors
  }
}

export default function App() {
  const [activeView, setActiveView] = useState<NavView>('chat');
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [quickToolsOpen, setQuickToolsOpen] = useState(false);

  const [connectionStatus, setConnectionStatus] = useState<ConnectionStatus>(
    DEFAULT_CONNECTION_STATUS
  );

  const [sessions, setSessions] = useState<ChatSession[]>(() => {
    const loaded = safeReadJson<ChatSession[]>(STORAGE_SESSIONS, []);
    return Array.isArray(loaded) && loaded.length > 0 ? loaded : [createEmptySession()];
  });

  // Stable active sessionId kept in ref + state so messages never regenerate it
  const initialSessionId = sessions[0]?.id ?? createUuid('chat');
  const activeSessionIdRef = useRef<string>(initialSessionId);
  const [activeSessionId, setActiveSessionId] = useState<string>(initialSessionId);

  const [savedScholarships, setSavedScholarships] = useState<Scholarship[]>(() => {
    const loaded = safeReadJson<Scholarship[]>(STORAGE_SAVED, []);
    return Array.isArray(loaded) ? loaded : [];
  });

  const [deadlines, setDeadlines] = useState<DeadlineItem[]>(() => {
    const loaded = safeReadJson<DeadlineItem[]>(STORAGE_DEADLINES, INITIAL_DEMO_DEADLINES);
    return Array.isArray(loaded) ? loaded : INITIAL_DEMO_DEADLINES;
  });

  const [profile, setProfile] = useState<StudentProfile>(() => ({
    ...DEFAULT_STUDENT_PROFILE,
    ...safeReadJson<Partial<StudentProfile>>(STORAGE_PROFILE, {}),
  }));

  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const lastPromptRef = useRef<{ text: string; attachment?: ChatAttachment } | null>(null);

  const [selectedScholarship, setSelectedScholarship] = useState<Scholarship | null>(null);
  const [confirmRequest, setConfirmRequest] = useState<ConfirmationRequest | null>(null);
  const [emailPromptScholarship, setEmailPromptScholarship] = useState<Scholarship | null>(null);
  const [emailPromptAddress, setEmailPromptAddress] = useState('');
  const [toasts, setToasts] = useState<ToastNotice[]>([]);

  const pushToast = useCallback(
    (tone: ToastNotice['tone'], title: string, message: string) => {
      const id = createUuid('toast');
      setToasts((prev) => [...prev.slice(-3), { id, tone, title, message }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 5200);
    },
    []
  );

  const refreshConnectionStatus = useCallback(async () => {
    const status = await fetchConnectionStatus();
    setConnectionStatus(status);
  }, []);

  useEffect(() => {
    void refreshConnectionStatus();
  }, [refreshConnectionStatus]);

  useEffect(() => {
    safeWriteJson(STORAGE_SESSIONS, sessions);
  }, [sessions]);

  useEffect(() => {
    safeWriteJson(STORAGE_SAVED, savedScholarships);
  }, [savedScholarships]);

  useEffect(() => {
    safeWriteJson(STORAGE_DEADLINES, deadlines);
  }, [deadlines]);

  useEffect(() => {
    safeWriteJson(STORAGE_PROFILE, profile);
  }, [profile]);

  const activeSession = useMemo(
    () => sessions.find((s) => s.id === activeSessionId) ?? sessions[0],
    [sessions, activeSessionId]
  );

  const savedIds = useMemo(
    () => new Set(savedScholarships.map((s) => s.id)),
    [savedScholarships]
  );

  const isChatLive = connectionStatus.chatTriggerConfigured;

  const handleSelectSession = useCallback((id: string) => {
    activeSessionIdRef.current = id;
    setActiveSessionId(id);
    setChatError(null);
  }, []);

  const handleNewChat = useCallback(() => {
    const fresh = createEmptySession();
    activeSessionIdRef.current = fresh.id;
    setSessions((prev) => [fresh, ...prev]);
    setActiveSessionId(fresh.id);
    setChatError(null);
  }, []);

  const handleSendMessage = useCallback(
    async (text: string, attachment?: ChatAttachment) => {
      if (chatLoading) return;
      const targetSessionId = activeSessionIdRef.current;
      const currentSession = sessions.find((s) => s.id === targetSessionId);
      const history = currentSession?.messages ?? [];

      const userMsg: ChatMessage = {
        id: createUuid('u'),
        role: 'user',
        content: text,
        timestamp: new Date().toISOString(),
        attachment,
      };

      lastPromptRef.current = { text, attachment };
      setChatError(null);
      setChatLoading(true);

      setSessions((prev) =>
        prev.map((s) => {
          if (s.id !== targetSessionId) return s;
          const nextTitle =
            s.messages.length === 0 && s.title === 'New scholarship chat'
              ? text.length > 38
                ? `${text.slice(0, 38)}…`
                : text
              : s.title;
          return {
            ...s,
            title: nextTitle,
            updatedAt: userMsg.timestamp,
            messages: [...s.messages, userMsg],
          };
        })
      );

      try {
        const reply = await sendChatToNavigator({
          sessionId: targetSessionId,
          message: text,
          history,
          profile,
          attachment,
        });
        const assistantMsg: ChatMessage = {
          id: createUuid('a'),
          role: 'assistant',
          timestamp: new Date().toISOString(),
          ...reply,
        };
        setSessions((prev) =>
          prev.map((s) =>
            s.id === targetSessionId
              ? { ...s, updatedAt: assistantMsg.timestamp, messages: [...s.messages, assistantMsg] }
              : s
          )
        );
      } catch (err) {
        const message =
          err instanceof Error ? err.message : 'Unable to reach the scholarship assistant.';
        setChatError(message);
        pushToast('error', 'Chat request failed', message);
      } finally {
        setChatLoading(false);
      }
    },
    [chatLoading, sessions, profile, pushToast]
  );

  const handleAskAgent = useCallback(
    (prompt: string) => {
      setActiveView('chat');
      setQuickToolsOpen(false);
      void handleSendMessage(prompt);
    },
    [handleSendMessage]
  );

  const handleToggleSave = useCallback(
    (scholarship: Scholarship) => {
      setSavedScholarships((prev) => {
        const exists = prev.some((s) => s.id === scholarship.id);
        if (exists) {
          pushToast('info', 'Removed from saved', `${scholarship.title} was removed.`);
          return prev.filter((s) => s.id !== scholarship.id);
        }
        pushToast('success', 'Scholarship saved', `${scholarship.title} added to your shortlist.`);
        return [scholarship, ...prev];
      });
    },
    [pushToast]
  );

  const requestAddDeadlineFromScholarship = useCallback(
    (scholarship: Scholarship) => {
      setConfirmRequest({
        kind: 'calendar',
        title: 'Add deadline to calendar',
        description: isChatLive
          ? 'Confirm to ask the Scholarship Agent to create this Google Calendar event via its MCP tool.'
          : 'Confirm to save this scholarship deadline locally in Demo Mode.',
        details: [
          { label: 'Event title', value: `${scholarship.title} Deadline` },
          { label: 'Date & time', value: `${scholarship.deadline} at 17:00` },
          { label: 'Timezone', value: profile.timezone || 'Asia/Karachi' },
          {
            label: 'Mode',
            value: isChatLive ? 'Via Scholarship Agent (n8n Chat Trigger)' : 'Demo Mode (local)',
          },
        ],
        isLive: isChatLive,
        confirmLabel: isChatLive ? 'Request via Chat Agent' : 'Save in Demo Mode',
        onConfirm: async () => {
          setDeadlines((prev) => [
            {
              id: createUuid('dl'),
              title: `${scholarship.title} Deadline`,
              scholarshipId: scholarship.id,
              scholarshipTitle: scholarship.title,
              date: scholarship.deadline,
              time: '17:00',
              mode: isChatLive ? 'live' : 'demo',
              createdAt: new Date().toISOString(),
            },
            ...prev,
          ]);
          setConfirmRequest(null);

          if (isChatLive) {
            pushToast(
              'info',
              'Sent to Scholarship Agent',
              'Ask completed in chat so the agent can create the Google Calendar deadline.'
            );
            handleAskAgent(
              `Please add a Google Calendar deadline event titled "${scholarship.title} Deadline" on ${scholarship.deadline} at 17:00 (${profile.timezone || 'Asia/Karachi'}).`
            );
          } else {
            pushToast(
              'warning',
              'Saved locally (Demo Mode)',
              'Deadline added to your local calendar list. No external Google Calendar event was created.'
            );
          }
        },
      });
    },
    [isChatLive, profile.timezone, pushToast, handleAskAgent]
  );

  const requestCreateCustomDeadline = useCallback(
    (input: {
      title: string;
      date: string;
      time: string;
      notes: string;
      sendEmail: boolean;
      reminderEmail: string;
    }) => {
      const details = [
        { label: 'Title', value: input.title },
        { label: 'Date & time', value: `${input.date} at ${input.time}` },
        {
          label: 'Mode',
          value: isChatLive ? 'Via Scholarship Agent (n8n Chat Trigger)' : 'Demo Mode (local)',
        },
      ];
      if (input.sendEmail) {
        details.push({
          label: 'Gmail reminder',
          value: `${input.reminderEmail} (${isChatLive ? 'Requested via Agent' : 'Demo Mode'})`,
        });
      }

      setConfirmRequest({
        kind: 'calendar',
        title: 'Confirm deadline reminder',
        description: input.sendEmail
          ? 'Review both your deadline and optional email reminder before proceeding.'
          : 'Review this deadline before saving.',
        details,
        isLive: isChatLive,
        confirmLabel: isChatLive ? 'Request via Chat Agent' : 'Save in Demo Mode',
        onConfirm: async () => {
          setDeadlines((prev) => [
            {
              id: createUuid('dl'),
              title: input.title,
              date: input.date,
              time: input.time,
              notes: input.notes,
              emailReminderQueued: input.sendEmail,
              reminderEmail: input.sendEmail ? input.reminderEmail : undefined,
              mode: isChatLive ? 'live' : 'demo',
              createdAt: new Date().toISOString(),
            },
            ...prev,
          ]);
          setConfirmRequest(null);

          if (isChatLive) {
            const emailPart = input.sendEmail
              ? ` Also send a Gmail reminder to ${input.reminderEmail}.`
              : '';
            const notesPart = input.notes ? ` Notes: ${input.notes}.` : '';
            pushToast(
              'info',
              'Sent to Scholarship Agent',
              'Routing this deadline request through your live Chat Trigger.'
            );
            handleAskAgent(
              `Please add a Google Calendar deadline titled "${input.title}" on ${input.date} at ${input.time} (${profile.timezone || 'Asia/Karachi'}).${notesPart}${emailPart}`
            );
          } else {
            pushToast(
              'warning',
              'Deadline saved locally (Demo Mode)',
              input.sendEmail
                ? 'Saved locally with reminder queued in preview. No external calendar event or email was sent.'
                : 'Saved to your local calendar list. No external Google Calendar event was created.'
            );
          }
        },
      });
    },
    [isChatLive, profile.timezone, pushToast, handleAskAgent]
  );

  const openEmailReminderPrompt = useCallback(
    (scholarship: Scholarship) => {
      setEmailPromptAddress(profile.email || '');
      setEmailPromptScholarship(scholarship);
    },
    [profile.email]
  );

  const submitEmailPrompt = (e: React.FormEvent) => {
    e.preventDefault();
    const sch = emailPromptScholarship;
    const recipient = emailPromptAddress.trim();
    if (!sch || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(recipient)) {
      pushToast('error', 'Invalid email', 'Please enter a valid recipient email address.');
      return;
    }

    setEmailPromptScholarship(null);
    setConfirmRequest({
      kind: 'email',
      title: 'Send Gmail reminder',
      description: isChatLive
        ? 'Confirm to ask the Scholarship Agent to send this Gmail reminder via its MCP tool.'
        : 'Confirm to preview this reminder in Demo Mode (no email will be sent).',
      details: [
        { label: 'Recipient', value: recipient },
        { label: 'Scholarship', value: sch.title },
        { label: 'Deadline', value: sch.deadline },
        {
          label: 'Mode',
          value: isChatLive ? 'Via Scholarship Agent (n8n Chat Trigger)' : 'Demo Mode (no email sent)',
        },
      ],
      isLive: isChatLive,
      confirmLabel: isChatLive ? 'Request via Chat Agent' : 'Preview in Demo Mode',
      onConfirm: async () => {
        setConfirmRequest(null);
        if (isChatLive) {
          pushToast(
            'info',
            'Sent to Scholarship Agent',
            `Requested a Gmail reminder to ${recipient} for ${sch.title}.`
          );
          handleAskAgent(
            `Please send a Gmail reminder to ${recipient} about "${sch.title}" (provider: ${sch.provider}, award: ${sch.awardAmount}, deadline: ${sch.deadline}).`
          );
        } else {
          pushToast(
            'warning',
            'Demo reminder previewed',
            `Simulated reminder for ${sch.title} (${recipient}). No external email was sent.`
          );
        }
      },
    });
  };

  const requestAddToSheet = useCallback(
    (scholarship: Scholarship) => {
      setConfirmRequest({
        kind: 'sheet',
        title: 'Add to Google Sheets tracker',
        description: isChatLive
          ? 'Confirm to ask the Scholarship Agent to append this scholarship row to Google Sheets.'
          : 'Confirm to bookmark this scholarship locally in Demo Mode (no Google Sheet will be edited).',
        details: [
          { label: 'Scholarship', value: scholarship.title },
          { label: 'Provider', value: scholarship.provider },
          { label: 'Award', value: scholarship.awardAmount },
          { label: 'Deadline', value: scholarship.deadline },
          {
            label: 'Mode',
            value: isChatLive ? 'Via Scholarship Agent (n8n Chat Trigger)' : 'Demo Mode (local)',
          },
        ],
        isLive: isChatLive,
        confirmLabel: isChatLive ? 'Request via Chat Agent' : 'Save locally in Demo Mode',
        onConfirm: async () => {
          setSavedScholarships((prev) =>
            prev.some((s) => s.id === scholarship.id) ? prev : [scholarship, ...prev]
          );
          setConfirmRequest(null);

          if (isChatLive) {
            pushToast(
              'info',
              'Sent to Scholarship Agent',
              'Asked the agent to add this scholarship to your Google Sheet tracker.'
            );
            handleAskAgent(
              `Please add this scholarship to my Google Sheet tracker: "${scholarship.title}" by ${scholarship.provider}, country: ${scholarship.country}, level: ${scholarship.studyLevel.join('/')}, funding: ${scholarship.fundingType}, award: ${scholarship.awardAmount}, deadline: ${scholarship.deadline}, link: ${scholarship.officialUrl}.`
            );
          } else {
            pushToast(
              'warning',
              'Tracker preview saved (Demo Mode)',
              `${scholarship.title} was saved to your local shortlist. No Google Sheet was modified.`
            );
          }
        },
      });
    },
    [isChatLive, pushToast, handleAskAgent]
  );

  // Also ensure detail modal closes nicely when opening a confirmation
  const handleDetailAddDeadline = useCallback(
    (s: Scholarship) => {
      setSelectedScholarship(null);
      requestAddDeadlineFromScholarship(s);
    },
    [requestAddDeadlineFromScholarship]
  );

  const handleDetailEmail = useCallback(
    (s: Scholarship) => {
      setSelectedScholarship(null);
      openEmailReminderPrompt(s);
    },
    [openEmailReminderPrompt]
  );

  const handleDetailSheet = useCallback(
    (s: Scholarship) => {
      setSelectedScholarship(null);
      requestAddToSheet(s);
    },
    [requestAddToSheet]
  );

  return (
    <div className="h-[100dvh] w-screen flex bg-[#F8FAFC] text-[#0F172A] overflow-hidden">
      <Sidebar
        open={mobileNavOpen}
        onCloseMobile={() => setMobileNavOpen(false)}
        activeView={activeView}
        onNavigate={setActiveView}
        savedCount={savedScholarships.length}
        deadlinesCount={deadlines.length}
        sessions={sessions}
        activeSessionId={activeSessionId}
        onSelectSession={handleSelectSession}
        onNewChat={handleNewChat}
        onOpenQuickTools={() => setQuickToolsOpen(true)}
        isAnyLiveConfigured={isChatLive}
      />

      <div className="flex-1 flex flex-col min-w-0 min-h-0 overflow-hidden">
        {/* Compact Mobile Top Bar */}
        <header className="lg:hidden shrink-0 h-14 px-4 bg-[#0F172A] text-white flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileNavOpen(true)}
              aria-label="Open navigation menu"
              className="h-9 w-9 rounded-lg hover:bg-slate-800 inline-flex items-center justify-center shrink-0"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 min-w-0">
              <GraduationCap className="w-5 h-5 text-teal-400 shrink-0" />
              <span className="font-display text-sm font-semibold truncate">
                Scholarship Navigator
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setQuickToolsOpen(true)}
            aria-label="Open quick tools"
            className="h-9 w-9 rounded-lg hover:bg-slate-800 text-teal-400 inline-flex items-center justify-center shrink-0"
          >
            <Calculator className="w-5 h-5" />
          </button>
        </header>

        {/* Active View */}
        {activeView === 'chat' && (
          <ChatView
            messages={activeSession?.messages ?? []}
            isLoading={chatLoading}
            errorMessage={chatError}
            onSendMessage={(text, attachment) => void handleSendMessage(text, attachment)}
            onRetryLast={() => {
              if (lastPromptRef.current) {
                void handleSendMessage(
                  lastPromptRef.current.text,
                  lastPromptRef.current.attachment
                );
              }
            }}
            onNewChat={handleNewChat}
            onOpenQuickTools={() => setQuickToolsOpen(true)}
            savedIds={savedIds}
            onToggleSave={handleToggleSave}
            onViewDetails={setSelectedScholarship}
            onAddDeadline={requestAddDeadlineFromScholarship}
            onEmailReminder={openEmailReminderPrompt}
            onAddToSheet={requestAddToSheet}
            isLiveChat={isChatLive}
          />
        )}

        {activeView === 'search' && (
          <FindScholarshipsView
            savedIds={savedIds}
            onToggleSave={handleToggleSave}
            onViewDetails={setSelectedScholarship}
            onAddDeadline={requestAddDeadlineFromScholarship}
            onEmailReminder={openEmailReminderPrompt}
            onAddToSheet={requestAddToSheet}
            isChatLive={isChatLive}
            onAskAgent={handleAskAgent}
          />
        )}

        {activeView === 'saved' && (
          <SavedScholarshipsView
            savedScholarships={savedScholarships}
            onToggleSave={handleToggleSave}
            onViewDetails={setSelectedScholarship}
            onAddDeadline={requestAddDeadlineFromScholarship}
            onEmailReminder={openEmailReminderPrompt}
            onAddToSheet={requestAddToSheet}
            onNavigate={setActiveView}
          />
        )}

        {activeView === 'deadlines' && (
          <DeadlinesView
            deadlines={deadlines}
            defaultEmail={profile.email}
            isChatLive={isChatLive}
            onRequestCreateDeadline={requestCreateCustomDeadline}
            onDeleteDeadline={(id) => {
              setDeadlines((prev) => prev.filter((d) => d.id !== id));
              pushToast('info', 'Deadline removed', 'The reminder was removed from your list.');
            }}
          />
        )}

        {activeView === 'cgpa' && (
          <CgpaConverterView
            defaultCgpa={profile.currentCgpa}
            defaultScale={profile.currentScale}
            isChatLive={isChatLive}
            onAskAgent={handleAskAgent}
          />
        )}

        {activeView === 'settings' && (
          <SettingsView
            connectionStatus={connectionStatus}
            onRefreshStatus={refreshConnectionStatus}
            profile={profile}
            onSaveProfile={(next) => {
              setProfile(next);
              pushToast('success', 'Profile updated', 'Your preferences are saved for chat matching.');
            }}
          />
        )}
      </div>

      {/* Email Reminder Recipient Input Modal */}
      {emailPromptScholarship && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            className="absolute inset-0 bg-slate-950/60"
            onClick={() => setEmailPromptScholarship(null)}
            aria-hidden="true"
          />
          <form
            onSubmit={submitEmailPrompt}
            role="dialog"
            aria-modal="true"
            aria-label="Email reminder recipient"
            className="animate-nav-fade relative w-full max-w-sm rounded-2xl bg-white border border-slate-200 shadow-xl p-5 space-y-4"
          >
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2">
                <Mail className="w-5 h-5 text-teal-600" />
                <h3 className="font-display text-base font-semibold text-slate-900">
                  Email me a reminder
                </h3>
              </div>
              <button
                type="button"
                aria-label="Close"
                onClick={() => setEmailPromptScholarship(null)}
                className="text-slate-400 hover:text-slate-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-slate-600 leading-relaxed">
              Send a reminder for <strong>{emailPromptScholarship.title}</strong> (deadline{' '}
              <span className="tabular-nums">{emailPromptScholarship.deadline}</span>).
            </p>
            <div>
              <label
                htmlFor="email-reminder-addr"
                className="block text-xs font-medium text-slate-700 mb-1"
              >
                Your email address
              </label>
              <input
                id="email-reminder-addr"
                type="email"
                required
                autoFocus
                value={emailPromptAddress}
                onChange={(e) => setEmailPromptAddress(e.target.value)}
                placeholder="student@example.com"
                className="w-full h-10 px-3 rounded-xl border border-slate-200 bg-slate-50 text-sm focus:outline-none focus:border-teal-500 focus:bg-white"
              />
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setEmailPromptScholarship(null)}
                className="h-9 px-3.5 rounded-xl border border-slate-200 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="h-9 px-4 rounded-xl bg-teal-600 hover:bg-teal-700 text-white text-xs font-semibold"
              >
                Continue to confirm
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Scholarship Details Modal */}
      <ScholarshipDetailModal
        scholarship={selectedScholarship}
        isSaved={Boolean(selectedScholarship && savedIds.has(selectedScholarship.id))}
        onClose={() => setSelectedScholarship(null)}
        onToggleSave={handleToggleSave}
        onAddDeadline={handleDetailAddDeadline}
        onEmailReminder={handleDetailEmail}
        onAddToSheet={handleDetailSheet}
      />

      {/* Quick Tools Drawer */}
      <QuickToolsDrawer
        open={quickToolsOpen}
        onClose={() => setQuickToolsOpen(false)}
        defaultCgpa={profile.currentCgpa}
        defaultScale={profile.currentScale}
        isChatLive={isChatLive}
        onAskAgent={handleAskAgent}
      />

      {/* External Action Confirmation Modal */}
      <ConfirmActionModal
        request={confirmRequest}
        onCancel={() => setConfirmRequest(null)}
      />

      {/* Toast Notifications */}
      <ToastContainer
        toasts={toasts}
        onDismiss={(id) => setToasts((prev) => prev.filter((t) => t.id !== id))}
      />
    </div>
  );
}
