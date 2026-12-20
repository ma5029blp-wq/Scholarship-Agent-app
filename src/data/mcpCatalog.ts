import type {
  ChatSession,
  ExecutionLogEntry,
  McpToolDefinition,
  QuickActionCard,
  StudioSettings,
} from '../types/mcp';

export const MCP_TOOLS: McpToolDefinition[] = [
  {
    id: 'gmail',
    name: 'Gmail',
    shortName: 'Gmail',
    operationTag: 'getAll: message',
    nodeType: 'n8n-nodes-base.gmailTool',
    description: 'Search and read incoming email threads, unread digests, and sender messages.',
    samplePrompts: [
      'Summarize my unread Gmail messages from today',
      'Search Gmail for invoices or Q4 budget updates',
    ],
    accentColor: 'rose',
  },
  {
    id: 'drive',
    name: 'Google Drive',
    shortName: 'Drive',
    operationTag: 'upload: file',
    nodeType: 'n8n-nodes-base.googleDriveTool',
    description: 'Upload generated reports, attachments, and exports directly into Drive folders.',
    samplePrompts: [
      'Prepare a markdown summary and upload it to Google Drive',
      'Upload the attached report to my /Weekly-Ops Drive folder',
    ],
    accentColor: 'sky',
  },
  {
    id: 'tavily',
    name: 'Tavily Web Search',
    shortName: 'Tavily',
    operationTag: 'POST tavily',
    nodeType: 'n8n-nodes-base.httpRequestTool',
    endpoint: 'POST https://api.tavily.com/search',
    description: 'Live web research and fact retrieval using the Tavily Search API endpoint.',
    samplePrompts: [
      'Search the web with Tavily for latest n8n MCP updates',
      'Test Tavily API key error handling',
    ],
    accentColor: 'amber',
  },
  {
    id: 'calculator',
    name: 'Calculator',
    shortName: 'Calculator',
    operationTag: 'Calculator',
    nodeType: '@n8n/n8n-nodes-langchain.toolCalculator',
    description: 'Evaluate exact arithmetic, margins, percentages, and financial formulas.',
    samplePrompts: [
      'Calculate (148500 * 0.18) + 24500 - 11200',
      'Compute net margin if revenue is 420000 and costs are 287500',
    ],
    accentColor: 'violet',
  },
  {
    id: 'sheets',
    name: 'Google Sheets',
    shortName: 'Sheets',
    operationTag: 'read: sheet',
    nodeType: 'n8n-nodes-base.googleSheetsTool',
    description: 'Read structured rows, trackers, and financial records from linked spreadsheets.',
    samplePrompts: [
      'Read rows from the Q4 Expenses Google Sheet',
      'Check pending client renewals in the CRM sheet',
    ],
    accentColor: 'emerald',
  },
  {
    id: 'calendar',
    name: 'Google Calendar',
    shortName: 'Calendar',
    operationTag: 'getAll: event',
    nodeType: 'n8n-nodes-base.googleCalendarTool',
    description: 'Look up today’s schedule, upcoming meetings, attendees, and free blocks in PKT.',
    samplePrompts: [
      'Check my Google Calendar events for today in PKT',
      'List all upcoming meetings this week with links',
    ],
    accentColor: 'teal',
  },
  {
    id: 'code',
    name: 'Code Tool',
    shortName: 'Code Tool',
    operationTag: 'Code Tool',
    nodeType: '@n8n/n8n-nodes-langchain.toolCode',
    description: 'Run custom JavaScript transforms, formatting helpers, and PKT date/time logic.',
    samplePrompts: [
      'Run Code Tool to convert current time to PKT and ISO week',
      'Generate a JavaScript helper to group expenses by category',
    ],
    accentColor: 'slate',
  },
];

export const QUICK_ACTION_CARDS: QuickActionCard[] = [
  {
    id: 'qa-gmail',
    title: 'Morning inbox digest',
    subtitle: 'Fetch unread threads and highlight action items',
    toolId: 'gmail',
    operationTag: 'getAll: message',
    prompt: 'Summarize my unread Gmail messages from today and list any urgent replies needed.',
  },
  {
    id: 'qa-calendar',
    title: 'Today’s schedule in PKT',
    subtitle: 'Review calendar events and open focus blocks',
    toolId: 'calendar',
    operationTag: 'getAll: event',
    prompt: 'Check my Google Calendar events for today in Asia/Karachi (PKT) time.',
  },
  {
    id: 'qa-sheets',
    title: 'Q4 expense sheet lookup',
    subtitle: 'Read spreadsheet rows and total spend by team',
    toolId: 'sheets',
    operationTag: 'read: sheet',
    prompt: 'Read rows from the Q4 Expenses Google Sheet and summarize the top spending categories.',
  },
  {
    id: 'qa-tavily',
    title: 'Live web research',
    subtitle: 'Query Tavily for recent MCP & n8n ecosystem news',
    toolId: 'tavily',
    operationTag: 'POST tavily',
    prompt: 'Search the web with Tavily for the latest n8n MCP Server and AI Agent workflow patterns.',
  },
  {
    id: 'qa-calc',
    title: 'Exact margin calculation',
    subtitle: 'Verify tax, totals, and percentages via Calculator',
    toolId: 'calculator',
    operationTag: 'Calculator',
    prompt: 'Calculate (185000 * 0.16) + 42500 and tell me the net total in PKR.',
  },
  {
    id: 'qa-drive',
    title: 'Export & upload to Drive',
    subtitle: 'Package a briefing and send it via upload: file',
    toolId: 'drive',
    operationTag: 'upload: file',
    prompt: 'Generate a weekly operations briefing and upload it to Google Drive in /Weekly-Ops.',
  },
];

export const DEFAULT_SETTINGS: StudioSettings = {
  mode: 'demo',
  webhookUrl: import.meta.env.VITE_N8N_CHAT_WEBHOOK_URL || '',
  mcpEndpointUrl: import.meta.env.VITE_N8N_MCP_ENDPOINT_URL || '',
  authHeaderKey: 'Authorization',
  authHeaderValue: '',
  timezone: 'Asia/Karachi',
  simulateTavilyAuthError: false,
  demoStatus: 'connected',
  useServerProxy: true,
};

const sampleBriefingPayload = {
  request: {
    sessionId: 'sess-daily-ops',
    chatInput: 'Give me my morning briefing: unread emails, today’s PKT calendar, and Q4 sheet totals.',
    clientWorkflow: 'mcp client',
    serverWorkflow: 'MCP server',
    timezone: 'Asia/Karachi',
    enabledTools: ['gmail', 'drive', 'tavily', 'calculator', 'sheets', 'calendar', 'code'],
  },
  response: {
    output: 'Morning briefing compiled across Gmail, Google Calendar, and Google Sheets.',
    workflowExecutionId: 'exec_98421',
    toolsCalled: ['getAll: message', 'getAll: event', 'read: sheet', 'Calculator'],
  },
  mode: 'demo' as const,
  latencyMs: 1420,
  status: 200,
};

const sampleTavilyErrorPayload = {
  request: {
    sessionId: 'sess-tavily-debug',
    chatInput: 'Search Tavily for n8n MCP authentication headers and best practices.',
    clientWorkflow: 'mcp client',
    serverWorkflow: 'MCP server',
    timezone: 'Asia/Karachi',
    enabledTools: ['tavily', 'code'],
  },
  response: {
    error: 'HTTP 401 Unauthorized from https://api.tavily.com/search',
    detail: 'Invalid or missing Tavily API key in n8n HTTP Request tool credentials.',
    node: 'Tavily Web Search',
  },
  mode: 'demo' as const,
  latencyMs: 388,
  status: 401,
};

export function createSeedSessions(): ChatSession[] {
  const now = Date.now();
  const iso = (offsetMs: number) => new Date(now + offsetMs).toISOString();

  return [
    {
      id: 'sess-daily-ops',
      title: 'Morning Ops Briefing (PKT)',
      createdAt: iso(-1000 * 60 * 42),
      updatedAt: iso(-1000 * 60 * 40),
      messages: [
        {
          id: 'msg-ops-user-1',
          role: 'user',
          content: 'Give me my morning briefing: unread emails, today’s PKT calendar, and Q4 sheet totals.',
          timestamp: iso(-1000 * 60 * 42),
        },
        {
          id: 'msg-ops-asst-1',
          role: 'assistant',
          timestamp: iso(-1000 * 60 * 41),
          toolSteps: [
            {
              id: 'step-ops-1',
              toolId: 'gmail',
              toolName: 'Gmail',
              operationTag: 'getAll: message',
              status: 'success',
              latencyMs: 342,
              timestamp: iso(-1000 * 60 * 41 - 1100),
              args: { filter: 'is:unread', maxResults: 5, labelIds: ['INBOX'] },
              response: {
                count: 3,
                messages: [
                  { from: 'billing@cloudinfra.io', subject: 'Invoice #4092 ready ($1,240.00)', received: '08:14 PKT' },
                  { from: 'sara.khan@northstar.pk', subject: 'Revised design sprint timeline', received: '09:02 PKT' },
                  { from: 'ops@partnerhq.com', subject: 'API webhook secret rotated', received: '09:47 PKT' },
                ],
              },
              httpStatus: 200,
            },
            {
              id: 'step-ops-2',
              toolId: 'calendar',
              toolName: 'Google Calendar',
              operationTag: 'getAll: event',
              status: 'success',
              latencyMs: 286,
              timestamp: iso(-1000 * 60 * 41 - 780),
              args: { timeZone: 'Asia/Karachi', calendarId: 'primary', singleEvents: true, maxResults: 6 },
              response: {
                events: [
                  { title: 'MCP Server Architecture Sync', time: '11:30 – 12:15 PKT', attendees: 4 },
                  { title: 'Product Roadmap Review', time: '14:30 – 15:30 PKT', attendees: 6 },
                  { title: 'Client Demo Prep', time: '17:00 – 17:30 PKT', attendees: 2 },
                ],
              },
              httpStatus: 200,
            },
            {
              id: 'step-ops-3',
              toolId: 'sheets',
              toolName: 'Google Sheets',
              operationTag: 'read: sheet',
              status: 'success',
              latencyMs: 418,
              timestamp: iso(-1000 * 60 * 41 - 400),
              args: { spreadsheetName: 'Q4 Expenses 2026', range: 'Summary!A1:D5' },
              response: {
                rows: [
                  { Category: 'Cloud & Infra', AmountUSD: 1240, Status: 'Due' },
                  { Category: 'AI API Usage', AmountUSD: 685, Status: 'Paid' },
                  { Category: 'Contractors', AmountUSD: 3400, Status: 'Scheduled' },
                ],
              },
              httpStatus: 200,
            },
            {
              id: 'step-ops-4',
              toolId: 'calculator',
              toolName: 'Calculator',
              operationTag: 'Calculator',
              status: 'success',
              latencyMs: 18,
              timestamp: iso(-1000 * 60 * 41 - 150),
              args: { expression: '1240 + 685 + 3400' },
              response: { expression: '1240 + 685 + 3400', result: 5325 },
              httpStatus: 200,
            },
          ],
          content: `Here is your morning briefing synchronized for **Asia/Karachi (PKT)**:

### 1. Unread Gmail (3 messages)
- **CloudInfra Billing** · *Invoice #4092 ready ($1,240.00)* — 08:14 PKT
- **Sara Khan** · *Revised design sprint timeline* — 09:02 PKT *(needs confirmation before noon)*
- **PartnerHQ Ops** · *API webhook secret rotated* — 09:47 PKT

### 2. Today’s Calendar
| Time (PKT) | Event | Attendees |
| --- | --- | --- |
| 11:30 – 12:15 | MCP Server Architecture Sync | 4 |
| 14:30 – 15:30 | Product Roadmap Review | 6 |
| 17:00 – 17:30 | Client Demo Prep | 2 |

### 3. Q4 Expenses Snapshot
Total across the 3 active line items from \`Q4 Expenses 2026\` is **$5,325.00** (Cloud & Infra: $1,240 · AI API Usage: $685 · Contractors: $3,400).

\`\`\`json
{
  "nextAction": "Confirm Sara's sprint timeline & update n8n webhook header",
  "dueTotalUSD": 1240,
  "openFocusBlock": "12:15 – 14:30 PKT"
}
\`\`\`

Would you like me to package this briefing and call \`upload: file\` on Google Drive?`,
          payload: sampleBriefingPayload,
        },
      ],
    },
    {
      id: 'sess-tavily-debug',
      title: 'Tavily Search Debug',
      createdAt: iso(-1000 * 60 * 125),
      updatedAt: iso(-1000 * 60 * 124),
      messages: [
        {
          id: 'msg-tav-user-1',
          role: 'user',
          content: 'Search Tavily for n8n MCP authentication headers and best practices.',
          timestamp: iso(-1000 * 60 * 125),
        },
        {
          id: 'msg-tav-asst-1',
          role: 'assistant',
          timestamp: iso(-1000 * 60 * 124),
          errorBanner: {
            title: 'Tavily API authentication failed (HTTP 401)',
            message:
              'The MCP Server tool HTTP Request to https://api.tavily.com/search returned 401 Unauthorized. Verify your Tavily api_key in the n8n server workflow credentials or disable error simulation in Settings.',
            code: 'TAVILY_AUTH_401',
            toolId: 'tavily',
          },
          toolSteps: [
            {
              id: 'step-tav-1',
              toolId: 'tavily',
              toolName: 'Tavily Web Search',
              operationTag: 'POST tavily',
              status: 'auth_error',
              latencyMs: 388,
              timestamp: iso(-1000 * 60 * 124 - 200),
              args: {
                url: 'https://api.tavily.com/search',
                method: 'POST',
                body: { query: 'n8n MCP authentication headers best practices', max_results: 5 },
              },
              errorMessage: 'Unauthorized: Missing or invalid Tavily API key (api_key parameter rejected).',
              httpStatus: 401,
            },
          ],
          content: `I attempted to query **Tavily Web Search** (\`POST https://api.tavily.com/search\`), but the n8n MCP Server received a **401 Unauthorized** response.

### Recommended fix in your \`MCP server\` workflow
1. Open the **Tavily Web Search** \`HTTP Request\` tool node.
2. Confirm the \`api_key\` field or \`Authorization: Bearer tvly-...\` header is linked to a valid credential.
3. Re-publish the \`MCP server\` workflow so the MCP Client picks up the updated schema.

You can switch off **Simulate Tavily Auth Error** in Settings or run the query again once credentials are set.`,
          payload: sampleTavilyErrorPayload,
        },
      ],
    },
  ];
}

export function extractLogsFromSessions(sessions: ChatSession[]): ExecutionLogEntry[] {
  const logs: ExecutionLogEntry[] = [];
  for (const session of sessions) {
    for (const msg of session.messages) {
      if (!msg.toolSteps?.length) continue;
      for (const step of msg.toolSteps) {
        logs.push({
          id: step.id,
          sessionId: session.id,
          messageId: msg.id,
          toolId: step.toolId,
          toolName: step.toolName,
          operationTag: step.operationTag,
          status: step.status,
          latencyMs: step.latencyMs,
          timestamp: step.timestamp,
          args: step.args,
          response: step.response,
          errorMessage: step.errorMessage,
          httpStatus: step.httpStatus,
          fullPayload: msg.payload,
        });
      }
    }
  }
  return logs.sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());
}
