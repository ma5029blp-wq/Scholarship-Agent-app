/**
 * Central configuration documentation for Scholarship Navigator.
 *
 * LIVE INTEGRATION ARCHITECTURE:
 * This app only needs a single server-side connection to your n8n Chat Trigger:
 *
 *   N8N_CHAT_WEBHOOK_URL  -> POST /api/chat (server-side proxy)
 *   N8N_WEBHOOK_SECRET    -> Optional shared secret sent as X-Webhook-Token
 *
 * Separate webhook URLs for search, CGPA conversion, calculator, deadlines,
 * email reminders, and Google Sheets are NOT required. Your n8n Scholarship Agent
 * calls those connected MCP tools automatically from inside the workflow.
 *
 * The browser never calls the MCP tool server directly. Until N8N_CHAT_WEBHOOK_URL
 * is set on the server, the app stays fully usable in Demo Mode with sample data.
 */

export const API_ROUTES = {
  configStatus: '/api/config/status',
  chat: '/api/chat',
} as const;

export const AGENT_MCP_CAPABILITIES = [
  {
    name: 'Scholarship Web Search',
    description: 'Searches current scholarships via the agent’s connected MCP tool.',
  },
  {
    name: 'Calculator',
    description: 'Computes tuition gaps, living costs, and monthly stipend budgets.',
  },
  {
    name: 'CGPA Converter',
    description: 'Estimates grade equivalencies across international grading scales.',
  },
  {
    name: 'Google Calendar Deadlines',
    description: 'Creates application deadline events on your calendar via the agent.',
  },
  {
    name: 'Gmail Reminders',
    description: 'Sends scholarship deadline reminder emails via the agent.',
  },
  {
    name: 'Google Sheets Tracker',
    description: 'Appends shortlisted scholarships directly into your tracker sheet.',
  },
] as const;

export const SAMPLE_CHAT_PAYLOAD = {
  action: 'sendMessage',
  sessionId: 'chat-session-uuid',
  chatInput: 'Find scholarships for international students',
  history: [{ role: 'user', content: '...' }],
  studentProfile: {
    studyLevel: "Master's",
    fieldOfStudy: 'Computer Science',
    targetCountry: 'Any',
    currentCgpa: '3.6',
    currentScale: '4.0',
  },
};
