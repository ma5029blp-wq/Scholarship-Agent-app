import { MCP_TOOLS } from '../data/mcpCatalog';
import type {
  ConnectionStatus,
  FileAttachment,
  McpToolId,
  RequestResponsePayload,
  StudioSettings,
  ToolExecutionStep,
} from '../types/mcp';

export interface SendMessageOptions {
  sessionId: string;
  prompt: string;
  attachments: FileAttachment[];
  enabledTools: McpToolId[];
  settings: StudioSettings;
  signal: AbortSignal;
  onToolStepStart: (step: ToolExecutionStep) => void;
  onToolStepComplete: (step: ToolExecutionStep) => void;
  onToken: (partialText: string) => void;
}

export interface SendMessageResult {
  content: string;
  toolSteps: ToolExecutionStep[];
  payload: RequestResponsePayload;
  errorBanner?: {
    title: string;
    message: string;
    code?: string;
    toolId?: McpToolId;
  };
}

function makeId(prefix: string): string {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

function wait(ms: number, signal: AbortSignal): Promise<void> {
  return new Promise((resolve, reject) => {
    if (signal.aborted) {
      reject(new DOMException('Aborted', 'AbortError'));
      return;
    }
    const timer = setTimeout(() => {
      signal.removeEventListener('abort', onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      reject(new DOMException('Aborted', 'AbortError'));
    };
    signal.addEventListener('abort', onAbort, { once: true });
  });
}

// Safe recursive-descent arithmetic evaluator (no eval or Function constructor)
function safeCalculate(input: string): { expression: string; result: number } | null {
  const cleaned = input.replace(/[,$]/g, '').replace(/[×x]/gi, '*').replace(/÷/g, '/');
  const match = cleaned.match(/[\d.()+\-*/\s^%]{3,}/g);
  if (!match) return null;

  const candidate = match
    .map((m) => m.trim())
    .sort((a, b) => b.length - a.length)[0];
  if (!candidate || !/\d/.test(candidate) || !/[+\-*/^%]/.test(candidate)) {
    return null;
  }

  let expr = candidate.replace(/\s+/g, '');
  let pos = 0;

  function parseExpression(): number {
    let val = parseTerm();
    while (pos < expr.length && (expr[pos] === '+' || expr[pos] === '-')) {
      const op = expr[pos++];
      const rhs = parseTerm();
      val = op === '+' ? val + rhs : val - rhs;
    }
    return val;
  }

  function parseTerm(): number {
    let val = parsePower();
    while (pos < expr.length && (expr[pos] === '*' || expr[pos] === '/' || expr[pos] === '%')) {
      const op = expr[pos++];
      const rhs = parsePower();
      if (op === '*') val *= rhs;
      else if (op === '/') val = rhs === 0 ? NaN : val / rhs;
      else val = rhs === 0 ? NaN : val % rhs;
    }
    return val;
  }

  function parsePower(): number {
    let val = parseUnary();
    if (pos < expr.length && expr[pos] === '^') {
      pos++;
      const exp = parsePower();
      val = Math.pow(val, exp);
    }
    return val;
  }

  function parseUnary(): number {
    if (expr[pos] === '-') {
      pos++;
      return -parseUnary();
    }
    if (expr[pos] === '+') {
      pos++;
      return parseUnary();
    }
    return parsePrimary();
  }

  function parsePrimary(): number {
    if (expr[pos] === '(') {
      pos++;
      const val = parseExpression();
      if (expr[pos] === ')') pos++;
      return val;
    }
    const start = pos;
    while (pos < expr.length && /[\d.]/.test(expr[pos])) pos++;
    const num = Number(expr.slice(start, pos));
    return Number.isFinite(num) ? num : NaN;
  }

  try {
    const result = parseExpression();
    if (pos !== expr.length || !Number.isFinite(result)) return null;
    return { expression: candidate, result: Math.round(result * 10000) / 10000 };
  } catch {
    return null;
  }
}

function getPktSnapshot(timeZone: string) {
  const now = new Date();
  const formatted = new Intl.DateTimeFormat('en-GB', {
    timeZone,
    weekday: 'long',
    year: 'numeric',
    month: 'short',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false,
  }).format(now);
  const startOfYear = new Date(now.getFullYear(), 0, 1);
  const days = Math.floor((now.getTime() - startOfYear.getTime()) / (24 * 60 * 60 * 1000));
  const isoWeek = Math.ceil((days + startOfYear.getDay() + 1) / 7);
  return { formatted, isoWeek, utcIso: now.toISOString(), timeZone };
}

function selectToolsForPrompt(
  prompt: string,
  attachments: FileAttachment[],
  enabledTools: McpToolId[]
): McpToolId[] {
  const lower = prompt.toLowerCase();
  const chosen = new Set<McpToolId>();

  if (attachments.length > 0 || /\b(drive|upload|folder|export|archive|briefing)\b/.test(lower)) {
    chosen.add('drive');
  }
  if (/\b(gmail|email|mail|inbox|unread|invoice|thread|message)\b/.test(lower)) {
    chosen.add('gmail');
  }
  if (/\b(calendar|schedule|meeting|event|free block|agenda|tomorrow|today)\b/.test(lower)) {
    chosen.add('calendar');
  }
  if (/\b(sheet|spreadsheet|row|expense|crm|renewal|record|table|ledger)\b/.test(lower)) {
    chosen.add('sheets');
  }
  if (/\b(tavily|search|web|latest|news|research|online|api key|401|auth error)\b/.test(lower)) {
    chosen.add('tavily');
  }
  if (
    /\b(calc|calculate|compute|margin|percent|sum|total|tax|pkr|usd)\b/.test(lower) ||
    /\d+\s*[+\-*/^%]\s*\d+/.test(prompt)
  ) {
    chosen.add('calculator');
  }
  if (/\b(code|script|javascript|js|function|json|convert|timezone|iso week|date|time|helper)\b/.test(lower)) {
    chosen.add('code');
  }

  // Filter strictly by enabled tools
  const filtered = Array.from(chosen).filter((id) => enabledTools.includes(id));

  // If user disabled everything matched, return empty so agent answers with constraint notice
  if (filtered.length > 0) return filtered;
  if (chosen.size > 0 && filtered.length === 0) return [];

  // Default fallback for general briefing prompts
  if (enabledTools.includes('code')) return ['code'];
  return enabledTools.slice(0, 1);
}

function buildAuthHeaders(settings: StudioSettings): Record<string, string> {
  const headers: Record<string, string> = {};
  if (settings.authHeaderKey.trim() && settings.authHeaderValue.trim()) {
    headers[settings.authHeaderKey.trim()] = settings.authHeaderValue.trim();
  }
  return headers;
}

export async function testN8nConnection(settings: StudioSettings): Promise<{
  ok: boolean;
  status: ConnectionStatus;
  latencyMs: number;
  message: string;
}> {
  if (settings.mode === 'demo') {
    await new Promise((r) => setTimeout(r, 320));
    return {
      ok: settings.demoStatus === 'connected',
      status: settings.demoStatus,
      latencyMs: 42,
      message:
        settings.demoStatus === 'connected'
          ? 'Demo simulation active — all 7 MCP tool schemas loaded locally.'
          : settings.demoStatus === 'publishing'
          ? 'Demo status set to Publishing (workflow changes pending activation).'
          : 'Demo status set to Error (simulating unreachable webhook/auth failure).',
    };
  }

  const targetUrl = settings.webhookUrl.trim() || settings.mcpEndpointUrl.trim();
  if (!targetUrl) {
    return {
      ok: false,
      status: 'error',
      latencyMs: 0,
      message: 'Enter an n8n Webhook/Chat URL or MCP Endpoint URL before testing.',
    };
  }

  const startedAt = Date.now();
  try {
    if (settings.useServerProxy) {
      const res = await fetch('/api/n8n/proxy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: targetUrl,
          method: 'GET',
          headers: buildAuthHeaders(settings),
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        status?: number;
        latencyMs?: number;
        error?: string;
      };
      if (json.ok || (json.status && json.status < 500 && json.status !== 401 && json.status !== 403)) {
        return {
          ok: true,
          status: 'connected',
          latencyMs: json.latencyMs ?? Date.now() - startedAt,
          message: `Endpoint reachable (HTTP ${json.status ?? 200}).`,
        };
      }
      return {
        ok: false,
        status: json.status === 404 ? 'publishing' : 'error',
        latencyMs: json.latencyMs ?? Date.now() - startedAt,
        message:
          json.error ||
          (json.status === 404
            ? 'HTTP 404 — verify the n8n workflow is published/active (not just test mode).'
            : `HTTP ${json.status} returned from endpoint.`),
      };
    }

    const res = await fetch(targetUrl, { method: 'GET', headers: buildAuthHeaders(settings) });
    const latencyMs = Date.now() - startedAt;
    return {
      ok: res.ok,
      status: res.ok ? 'connected' : res.status === 404 ? 'publishing' : 'error',
      latencyMs,
      message: res.ok ? `Connected directly (HTTP ${res.status}).` : `HTTP ${res.status} ${res.statusText}.`,
    };
  } catch {
    return {
      ok: false,
      status: 'error',
      latencyMs: Date.now() - startedAt,
      message: 'Network or CORS error reaching the endpoint. Try enabling the Server Proxy toggle.',
    };
  }
}

export async function sendChatMessage(options: SendMessageOptions): Promise<SendMessageResult> {
  const { settings, prompt, attachments, enabledTools, sessionId, signal } = options;

  if (settings.mode === 'live' && settings.webhookUrl.trim()) {
    return sendLiveMessage(options);
  }

  return sendDemoMessage({
    sessionId,
    prompt,
    attachments,
    enabledTools,
    settings,
    signal,
    onToolStepStart: options.onToolStepStart,
    onToolStepComplete: options.onToolStepComplete,
    onToken: options.onToken,
  });
}

async function sendLiveMessage(options: SendMessageOptions): Promise<SendMessageResult> {
  const { sessionId, prompt, attachments, enabledTools, settings, signal } = options;
  const startedAt = Date.now();
  const requestBody = {
    sessionId,
    chatInput: prompt,
    timezone: settings.timezone,
    enabledTools,
    attachments: attachments.map((a) => ({
      name: a.name,
      size: a.size,
      type: a.type,
      targetTool: 'google_drive_upload',
    })),
  };

  const pendingStep: ToolExecutionStep = {
    id: makeId('step'),
    toolId: 'code',
    toolName: 'n8n AI Agent Webhook',
    operationTag: 'POST webhook',
    status: 'pending',
    latencyMs: 0,
    timestamp: new Date().toISOString(),
    args: { url: settings.webhookUrl.trim(), sessionId, enabledToolsCount: enabledTools.length },
  };
  options.onToolStepStart(pendingStep);

  try {
    let status = 200;
    let ok = true;
    let rawData: unknown = null;
    let latencyMs = 0;

    if (settings.useServerProxy) {
      const proxyRes = await fetch('/api/n8n/proxy', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: settings.webhookUrl.trim(),
          method: 'POST',
          headers: buildAuthHeaders(settings),
          body: requestBody,
        }),
        signal,
      });
      const json = (await proxyRes.json()) as {
        ok: boolean;
        status: number;
        latencyMs: number;
        data?: unknown;
        error?: string;
      };
      ok = json.ok;
      status = json.status;
      latencyMs = json.latencyMs ?? Date.now() - startedAt;
      rawData = json.data ?? { error: json.error };
    } else {
      const res = await fetch(settings.webhookUrl.trim(), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', ...buildAuthHeaders(settings) },
        body: JSON.stringify(requestBody),
        signal,
      });
      latencyMs = Date.now() - startedAt;
      status = res.status;
      ok = res.ok;
      const text = await res.text();
      try {
        rawData = JSON.parse(text);
      } catch {
        rawData = { output: text };
      }
    }

    const isAuthError = status === 401 || status === 403;
    const rawStr = typeof rawData === 'string' ? rawData : JSON.stringify(rawData);
    const mentionsTavily = rawStr.toLowerCase().includes('tavily');

    const completedStep: ToolExecutionStep = {
      ...pendingStep,
      status: ok ? 'success' : isAuthError ? 'auth_error' : 'error',
      latencyMs,
      httpStatus: status,
      response: ok
        ? typeof rawData === 'object' && rawData !== null
          ? (rawData as Record<string, unknown>)
          : { output: rawData }
        : undefined,
      errorMessage: ok ? undefined : `Upstream returned HTTP ${status}.`,
    };
    options.onToolStepComplete(completedStep);

    const payload: RequestResponsePayload = {
      request: requestBody,
      response:
        typeof rawData === 'object' && rawData !== null
          ? (rawData as Record<string, unknown>)
          : { raw: rawData },
      mode: 'live',
      latencyMs,
      status,
    };

    if (!ok) {
      const content = `The live n8n webhook returned **HTTP ${status}**. Inspect the **Tool Logs** or **Payload JSON** tab in the right drawer for the raw upstream response.`;
      options.onToken(content);
      return {
        content,
        toolSteps: [completedStep],
        payload,
        errorBanner: {
          title: mentionsTavily
            ? `Tavily / credential error (HTTP ${status})`
            : `n8n webhook request failed (HTTP ${status})`,
          message:
            status === 404
              ? 'Webhook returned 404. Ensure your n8n `mcp client` workflow is published and active.'
              : isAuthError
              ? 'Authorization failed. Check your Auth Header in Settings or API key credentials inside n8n.'
              : 'Could not complete the live request. Review your endpoint URL and payload details.',
          code: isAuthError ? 'AUTH_ERROR' : `HTTP_${status}`,
          toolId: mentionsTavily ? 'tavily' : undefined,
        },
      };
    }

    const obj = rawData as Record<string, unknown>;
    const text =
      (typeof obj?.output === 'string' && obj.output) ||
      (typeof obj?.reply === 'string' && obj.reply) ||
      (typeof obj?.message === 'string' && obj.message) ||
      (typeof obj?.text === 'string' && obj.text) ||
      JSON.stringify(rawData, null, 2);

    options.onToken(text);
    return {
      content: text,
      toolSteps: [completedStep],
      payload,
    };
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    const latencyMs = Date.now() - startedAt;
    const failedStep: ToolExecutionStep = {
      ...pendingStep,
      status: 'error',
      latencyMs,
      errorMessage: 'Network error reaching live n8n endpoint.',
    };
    options.onToolStepComplete(failedStep);
    const content =
      'Unable to reach the configured n8n webhook URL. Verify the endpoint in **Settings** or switch back to **Demo Mode** to test locally.';
    options.onToken(content);
    return {
      content,
      toolSteps: [failedStep],
      payload: {
        request: requestBody,
        response: { error: 'Network error' },
        mode: 'live',
        latencyMs,
        status: 0,
      },
      errorBanner: {
        title: 'n8n endpoint unreachable',
        message: 'Check that your n8n instance is publicly accessible and that Server Proxy is enabled.',
        code: 'NETWORK_ERROR',
      },
    };
  }
}

async function sendDemoMessage(options: SendMessageOptions): Promise<SendMessageResult> {
  const { sessionId, prompt, attachments, enabledTools, settings, signal } = options;
  const startedAt = Date.now();
  const chosenTools = selectToolsForPrompt(prompt, attachments, enabledTools);
  const completedSteps: ToolExecutionStep[] = [];
  const lower = prompt.toLowerCase();
  const triggerTavilyError =
    settings.simulateTavilyAuthError ||
    /\b(test.*key|auth error|401|unauthorized|invalid key)\b/.test(lower);

  const sections: string[] = [];
  let errorBanner: SendMessageResult['errorBanner'];

  if (chosenTools.length === 0) {
    await wait(240, signal);
    const notice = `All matching MCP tools for this request are currently **disabled** in the left sidebar filter.\n\nRe-enable the relevant tool card (for example \`Gmail\`, \`Google Calendar\`, \`Tavily\`, or \`Google Sheets\`) and run your prompt again.`;
    await streamText(notice, signal, options.onToken);
    return {
      content: notice,
      toolSteps: [],
      payload: {
        request: {
          sessionId,
          chatInput: prompt,
          enabledTools,
          timezone: settings.timezone,
        },
        response: { output: notice, toolsCalled: [] },
        mode: 'demo',
        latencyMs: Date.now() - startedAt,
        status: 200,
      },
    };
  }

  for (const toolId of chosenTools) {
    const def = MCP_TOOLS.find((t) => t.id === toolId)!;
    const stepId = makeId('step');
    const stepStarted = Date.now();

    const baseStep: ToolExecutionStep = {
      id: stepId,
      toolId,
      toolName: def.name,
      operationTag: def.operationTag,
      status: 'pending',
      latencyMs: 0,
      timestamp: new Date().toISOString(),
      args: {},
    };

    if (toolId === 'gmail') {
      baseStep.args = {
        filter: lower.includes('invoice') ? 'subject:invoice OR budget' : 'is:unread',
        maxResults: 5,
        labelIds: ['INBOX'],
      };
      options.onToolStepStart(baseStep);
      await wait(340, signal);
      const step: ToolExecutionStep = {
        ...baseStep,
        status: 'success',
        latencyMs: Date.now() - stepStarted,
        httpStatus: 200,
        response: {
          count: 3,
          messages: [
            {
              from: 'billing@cloudinfra.io',
              subject: 'Invoice #4092 ready — $1,240.00 due in 5 days',
              received: '08:14 PKT',
              priority: 'normal',
            },
            {
              from: 'sara.khan@northstar.pk',
              subject: 'Revised design sprint timeline',
              received: '09:02 PKT',
              priority: 'high',
            },
            {
              from: 'finance@clientworks.co',
              subject: 'Q4 budget approval signed',
              received: '10:18 PKT',
              priority: 'normal',
            },
          ],
        },
      };
      completedSteps.push(step);
      options.onToolStepComplete(step);
      sections.push(
        `### Gmail Digest (\`getAll: message\`)\n- **Sara Khan** · *Revised design sprint timeline* — 09:02 PKT *(action needed)*\n- **Finance @ ClientWorks** · *Q4 budget approval signed* — 10:18 PKT\n- **CloudInfra Billing** · *Invoice #4092 ready ($1,240.00)* — 08:14 PKT`
      );
    } else if (toolId === 'calendar') {
      baseStep.args = {
        calendarId: 'primary',
        timeZone: settings.timezone,
        singleEvents: true,
        orderBy: 'startTime',
      };
      options.onToolStepStart(baseStep);
      await wait(290, signal);
      const step: ToolExecutionStep = {
        ...baseStep,
        status: 'success',
        latencyMs: Date.now() - stepStarted,
        httpStatus: 200,
        response: {
          timeZone: settings.timezone,
          events: [
            { title: 'MCP Server Architecture Sync', start: '11:30 PKT', end: '12:15 PKT', location: 'Google Meet' },
            { title: 'Product Roadmap Review', start: '14:30 PKT', end: '15:30 PKT', location: 'Room B / Meet' },
            { title: 'Client Demo Prep', start: '17:00 PKT', end: '17:30 PKT', location: 'Google Meet' },
          ],
          freeBlock: '12:15 – 14:30 PKT',
        },
      };
      completedSteps.push(step);
      options.onToolStepComplete(step);
      sections.push(
        `### Google Calendar (${settings.timezone})\n| Time | Event | Location |\n| --- | --- | --- |\n| 11:30 – 12:15 | MCP Server Architecture Sync | Google Meet |\n| 14:30 – 15:30 | Product Roadmap Review | Room B / Meet |\n| 17:00 – 17:30 | Client Demo Prep | Google Meet |\n\nOpen deep-work window: **12:15 – 14:30 PKT**.`
      );
    } else if (toolId === 'sheets') {
      baseStep.args = {
        spreadsheet: lower.includes('crm') || lower.includes('renewal') ? 'CRM Pipeline 2026' : 'Q4 Expenses 2026',
        range: 'Sheet1!A1:D6',
      };
      options.onToolStepStart(baseStep);
      await wait(380, signal);
      const isCrm = lower.includes('crm') || lower.includes('renewal');
      const rows = isCrm
        ? [
            { Client: 'Northstar Systems', Renewal: '28 Dec 2026', ValueUSD: 4800, Stage: 'Pending Signature' },
            { Client: 'Indus Freight', Renewal: '04 Jan 2027', ValueUSD: 7200, Stage: 'Invoice Sent' },
            { Client: 'Kestrel Labs', Renewal: '12 Jan 2027', ValueUSD: 3600, Stage: 'Discovery' },
          ]
        : [
            { Category: 'Contractors', BudgetUSD: 4000, ActualUSD: 3400, Status: 'On Track' },
            { Category: 'Cloud & Infra', BudgetUSD: 1500, ActualUSD: 1240, Status: 'Due Soon' },
            { Category: 'AI API Usage', BudgetUSD: 900, ActualUSD: 685, Status: 'Paid' },
            { Category: 'SaaS Licenses', BudgetUSD: 600, ActualUSD: 540, Status: 'Paid' },
          ];
      const step: ToolExecutionStep = {
        ...baseStep,
        status: 'success',
        latencyMs: Date.now() - stepStarted,
        httpStatus: 200,
        response: { rows, rowCount: rows.length },
      };
      completedSteps.push(step);
      options.onToolStepComplete(step);
      if (isCrm) {
        sections.push(
          `### CRM Renewals (\`read: sheet\`)\n| Client | Renewal Date | Value (USD) | Stage |\n| --- | --- | --- | --- |\n| Northstar Systems | 28 Dec 2026 | $4,800 | Pending Signature |\n| Indus Freight | 04 Jan 2027 | $7,200 | Invoice Sent |\n| Kestrel Labs | 12 Jan 2027 | $3,600 | Discovery |`
        );
      } else {
        sections.push(
          `### Q4 Expenses Sheet (\`read: sheet\`)\n| Category | Budget (USD) | Actual (USD) | Status |\n| --- | --- | --- | --- |\n| Contractors | $4,000 | $3,400 | On Track |\n| Cloud & Infra | $1,500 | $1,240 | Due Soon |\n| AI API Usage | $900 | $685 | Paid |\n| SaaS Licenses | $600 | $540 | Paid |\n\nTotal actual spend across 4 categories: **$5,865.00** (83.8% of $7,000 budget).`
        );
      }
    } else if (toolId === 'tavily') {
      baseStep.args = {
        url: 'https://api.tavily.com/search',
        method: 'POST',
        body: { query: prompt.slice(0, 140), search_depth: 'basic', max_results: 4 },
      };
      options.onToolStepStart(baseStep);
      await wait(440, signal);

      if (triggerTavilyError) {
        const step: ToolExecutionStep = {
          ...baseStep,
          status: 'auth_error',
          latencyMs: Date.now() - stepStarted,
          httpStatus: 401,
          errorMessage: 'Unauthorized: Tavily API key rejected by https://api.tavily.com/search.',
        };
        completedSteps.push(step);
        options.onToolStepComplete(step);
        errorBanner = {
          title: 'Tavily API authentication failed (HTTP 401)',
          message:
            'The HTTP Request tool POST https://api.tavily.com/search returned 401 Unauthorized. Check your Tavily API key credential in n8n or disable "Simulate Tavily Auth Error" in Settings.',
          code: 'TAVILY_AUTH_401',
          toolId: 'tavily',
        };
        sections.push(
          `### Tavily Web Search — Auth Error\nThe MCP Server received **HTTP 401 Unauthorized** when posting to \`https://api.tavily.com/search\`.\n\n- Verify \`api_key\` inside the **Tavily Web Search** HTTP Request node.\n- Re-save and publish the \`MCP server\` workflow.`
        );
      } else {
        const step: ToolExecutionStep = {
          ...baseStep,
          status: 'success',
          latencyMs: Date.now() - stepStarted,
          httpStatus: 200,
          response: {
            results: [
              {
                title: 'n8n MCP Server Trigger & Client Tool Integration',
                url: 'https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-langchain.mcptrigger/',
                snippet: 'Expose any n8n tool workflow as a Model Context Protocol server endpoint.',
              },
              {
                title: 'Model Context Protocol Specification',
                url: 'https://modelcontextprotocol.io/specification',
                snippet: 'Standardized transport, tool discovery, and structured JSON-RPC execution.',
              },
              {
                title: 'Tavily Search API Reference',
                url: 'https://docs.tavily.com/docs/rest-api/api-reference',
                snippet: 'Low-latency POST /search endpoint tuned for LLM agents and RAG citations.',
              },
            ],
          },
        };
        completedSteps.push(step);
        options.onToolStepComplete(step);
        sections.push(
          `### Tavily Web Research (\`POST tavily\`)\n1. **n8n MCP Server Trigger** — Expose Gmail, Drive, Sheets, Calendar, Calculator, and Code tools over one authenticated SSE/HTTP endpoint.\n2. **Model Context Protocol Spec** — Tool schemas are dynamically discovered by the \`mcp client\` agent before invoking arguments.\n3. **Tavily REST API** — Keep \`search_depth: "basic"\` for snappy agent tool turns and handle \`401\` responses gracefully.`
        );
      }
    } else if (toolId === 'calculator') {
      const calcResult = safeCalculate(prompt);
      const isMargin = lower.includes('margin') && lower.includes('420000');
      const expr = calcResult?.expression || (isMargin ? '(420000 - 287500) / 420000 * 100' : '(185000 * 0.16) + 42500');
      const result = calcResult?.result ?? (isMargin ? 31.5476 : 72100);

      baseStep.args = { expression: expr };
      options.onToolStepStart(baseStep);
      await wait(160, signal);
      const step: ToolExecutionStep = {
        ...baseStep,
        status: 'success',
        latencyMs: Date.now() - stepStarted,
        httpStatus: 200,
        response: { expression: expr, result },
      };
      completedSteps.push(step);
      options.onToolStepComplete(step);
      sections.push(
        `### Calculation (\`Calculator\`)\n- Expression: \`${expr}\`\n- Exact result: **${result.toLocaleString('en-US')}**${isMargin ? '%' : ''}`
      );
    } else if (toolId === 'drive') {
      const targetFiles =
        attachments.length > 0
          ? attachments.map((a) => ({ name: a.name, sizeBytes: a.size, mimeType: a.type }))
          : [{ name: `weekly-ops-briefing-${new Date().toISOString().slice(0, 10)}.md`, sizeBytes: 4280, mimeType: 'text/markdown' }];

      baseStep.args = {
        folderPath: '/Weekly-Ops',
        files: targetFiles,
      };
      options.onToolStepStart(baseStep);
      await wait(360, signal);
      const step: ToolExecutionStep = {
        ...baseStep,
        status: 'success',
        latencyMs: Date.now() - stepStarted,
        httpStatus: 200,
        response: {
          uploadedCount: targetFiles.length,
          folder: '/Weekly-Ops',
          items: targetFiles.map((f, idx) => ({
            id: `1drv_demo_${Date.now().toString(36)}_${idx}`,
            name: f.name,
            webViewLink: `https://drive.google.com/file/d/demo-${idx}/view`,
          })),
        },
      };
      completedSteps.push(step);
      options.onToolStepComplete(step);
      sections.push(
        `### Google Drive Upload (\`upload: file\`)\nPrepared and staged **${targetFiles.length} file${targetFiles.length > 1 ? 's' : ''}** in \`/Weekly-Ops\`:\n${targetFiles.map((f) => `- \`${f.name}\` (${f.mimeType})`).join('\n')}`
      );
    } else if (toolId === 'code') {
      const pkt = getPktSnapshot(settings.timezone);
      baseStep.args = {
        runtime: 'javascript',
        task: lower.includes('group') ? 'groupExpensesByCategory' : 'formatDateTimeAndContext',
        timeZone: settings.timezone,
      };
      options.onToolStepStart(baseStep);
      await wait(190, signal);
      const step: ToolExecutionStep = {
        ...baseStep,
        status: 'success',
        latencyMs: Date.now() - stepStarted,
        httpStatus: 200,
        response: pkt,
      };
      completedSteps.push(step);
      options.onToolStepComplete(step);

      if (lower.includes('group')) {
        sections.push(
          `### Custom Helper (\`Code Tool\`)\n\`\`\`js\nexport function groupByCategory(rows) {\n  return rows.reduce((acc, row) => {\n    const key = row.Category || 'Uncategorized';\n    acc[key] = (acc[key] || 0) + Number(row.ActualUSD || 0);\n    return acc;\n  }, {});\n}\n\`\`\``
        );
      } else {
        sections.push(
          `### Date & Time Context (\`Code Tool\`)\n\`\`\`json\n${JSON.stringify(pkt, null, 2)}\n\`\`\``
        );
      }
    }
  }

  const finalContent = sections.join('\n\n');
  await streamText(finalContent, signal, options.onToken);

  const totalLatency = Date.now() - startedAt;
  const payload: RequestResponsePayload = {
    request: {
      sessionId,
      chatInput: prompt,
      clientWorkflow: 'mcp client',
      serverWorkflow: 'MCP server',
      timezone: settings.timezone,
      enabledTools,
      attachments: attachments.map((a) => ({ name: a.name, size: a.size, type: a.type })),
    },
    response: {
      output: finalContent,
      toolsCalled: completedSteps.map((s) => s.operationTag),
      statuses: completedSteps.map((s) => ({ tool: s.toolName, status: s.status, latencyMs: s.latencyMs })),
    },
    mode: 'demo',
    latencyMs: totalLatency,
    status: errorBanner ? 401 : 200,
  };

  return {
    content: finalContent,
    toolSteps: completedSteps,
    payload,
    errorBanner,
  };
}

async function streamText(
  fullText: string,
  signal: AbortSignal,
  onToken: (partial: string) => void
) {
  const words = fullText.split(/(\s+)/);
  let built = '';
  const step = 3;
  for (let i = 0; i < words.length; i += step) {
    built += words.slice(i, i + step).join('');
    onToken(built);
    await wait(18, signal);
  }
  onToken(fullText);
}
