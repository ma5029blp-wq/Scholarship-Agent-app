import { API_ROUTES } from '../config/n8nConfig';
import { SAMPLE_SCHOLARSHIPS } from '../data/scholarships';
import type {
  ChatAttachment,
  ChatMessage,
  ConnectionStatus,
  Scholarship,
  SearchFilters,
  StudentProfile,
} from '../types/scholarship';

export const DEFAULT_CONNECTION_STATUS: ConnectionStatus = {
  chatTriggerConfigured: false,
  webhookSecretConfigured: false,
};

/**
 * Safe recursive-descent arithmetic evaluator for local quick calculations (no eval/Function).
 */
export function evaluateMathExpression(input: string): number | null {
  const cleaned = input.replace(/[,$€£¥\s]/g, '').replace(/×/g, '*').replace(/÷/g, '/');
  if (!cleaned || !/^[0-9.+\-*/()^%]+$/.test(cleaned)) return null;

  let pos = 0;

  function parseExpression(): number {
    let val = parseTerm();
    while (pos < cleaned.length && (cleaned[pos] === '+' || cleaned[pos] === '-')) {
      const op = cleaned[pos++];
      const rhs = parseTerm();
      val = op === '+' ? val + rhs : val - rhs;
    }
    return val;
  }

  function parseTerm(): number {
    let val = parsePower();
    while (pos < cleaned.length && (cleaned[pos] === '*' || cleaned[pos] === '/' || cleaned[pos] === '%')) {
      const op = cleaned[pos++];
      const rhs = parsePower();
      if (op === '*') val *= rhs;
      else if (op === '/') val = rhs === 0 ? NaN : val / rhs;
      else val = rhs === 0 ? NaN : val % rhs;
    }
    return val;
  }

  function parsePower(): number {
    let val = parseUnary();
    if (pos < cleaned.length && cleaned[pos] === '^') {
      pos++;
      val = Math.pow(val, parsePower());
    }
    return val;
  }

  function parseUnary(): number {
    if (cleaned[pos] === '-') {
      pos++;
      return -parseUnary();
    }
    if (cleaned[pos] === '+') {
      pos++;
      return parseUnary();
    }
    return parsePrimary();
  }

  function parsePrimary(): number {
    if (cleaned[pos] === '(') {
      pos++;
      const val = parseExpression();
      if (cleaned[pos] === ')') pos++;
      return val;
    }
    const start = pos;
    while (pos < cleaned.length && /[0-9.]/.test(cleaned[pos])) pos++;
    if (start === pos) return NaN;
    const num = Number(cleaned.slice(start, pos));
    return Number.isFinite(num) ? num : NaN;
  }

  try {
    const result = parseExpression();
    if (pos !== cleaned.length || !Number.isFinite(result)) return null;
    return Math.round(result * 10000) / 10000;
  } catch {
    return null;
  }
}

export function convertCgpaLocally(cgpa: number, fromScale: number, toScale: number) {
  const ratio = cgpa / fromScale;
  const converted = Math.round(ratio * toScale * 100) / 100;
  const percentage = Math.round(ratio * 1000) / 10;
  return {
    converted,
    percentage,
    formula: `(${cgpa} ÷ ${fromScale}) × ${toScale} = ${converted}`,
    explanation: `Linear proportional scaling places ${cgpa}/${fromScale} at roughly ${percentage}% of the source scale, corresponding to approximately ${converted}/${toScale} on the target scale.`,
  };
}

export async function fetchConnectionStatus(): Promise<ConnectionStatus> {
  try {
    const res = await fetch(API_ROUTES.configStatus);
    if (!res.ok) return DEFAULT_CONNECTION_STATUS;
    const data = (await res.json()) as Partial<ConnectionStatus>;
    return {
      chatTriggerConfigured: Boolean(data.chatTriggerConfigured),
      webhookSecretConfigured: Boolean(data.webhookSecretConfigured),
    };
  } catch {
    return DEFAULT_CONNECTION_STATUS;
  }
}

function extractTextFromWebhookResponse(data: unknown): string | null {
  if (typeof data === 'string' && data.trim()) return data;
  const target = Array.isArray(data) ? data[0] : data;
  if (target && typeof target === 'object') {
    const obj = target as Record<string, unknown>;
    if (typeof obj.output === 'string' && obj.output.trim()) return obj.output;
    if (typeof obj.reply === 'string' && obj.reply.trim()) return obj.reply;
    if (typeof obj.text === 'string' && obj.text.trim()) return obj.text;
    if (typeof obj.message === 'string' && obj.message.trim()) return obj.message;
  }
  return null;
}

export function filterLocalScholarships(filters: SearchFilters): Scholarship[] {
  const q = filters.query.trim().toLowerCase();
  const nowMs = Date.now();

  return SAMPLE_SCHOLARSHIPS.filter((s) => {
    const matchesQuery =
      !q ||
      s.title.toLowerCase().includes(q) ||
      s.provider.toLowerCase().includes(q) ||
      s.country.toLowerCase().includes(q) ||
      s.fields.some((f) => f.toLowerCase().includes(q)) ||
      s.eligibilityHighlights.some((e) => e.toLowerCase().includes(q));

    const matchesCountry =
      !filters.country || filters.country === 'All' || s.country === filters.country;

    const matchesLevel =
      !filters.level ||
      filters.level === 'All' ||
      s.studyLevel.some((l) => l === filters.level);

    const matchesField =
      !filters.field ||
      filters.field === 'All' ||
      s.fields.some((f) => f === filters.field);

    const matchesFunding =
      !filters.fundingType ||
      filters.fundingType === 'All' ||
      s.fundingType === filters.fundingType;

    const matchesEligibility =
      !filters.eligibility ||
      filters.eligibility === 'All' ||
      s.eligibilityTag.toLowerCase().includes(filters.eligibility.toLowerCase()) ||
      s.eligibilityHighlights.some((e) =>
        e.toLowerCase().includes(filters.eligibility.toLowerCase())
      );

    let matchesDeadline = true;
    if (filters.deadlineWindow && filters.deadlineWindow !== 'all') {
      const days = Number(filters.deadlineWindow);
      const targetMs = new Date(`${s.deadline}T23:59:59`).getTime();
      const diffDays = (targetMs - nowMs) / (1000 * 60 * 60 * 24);
      matchesDeadline = diffDays >= 0 && diffDays <= days;
    }

    return (
      matchesQuery &&
      matchesCountry &&
      matchesLevel &&
      matchesField &&
      matchesFunding &&
      matchesEligibility &&
      matchesDeadline
    );
  });
}

function buildDemoChatResponse(
  message: string,
  profile: StudentProfile,
  attachment?: ChatAttachment
): Omit<ChatMessage, 'id' | 'role' | 'timestamp'> {
  const lower = message.toLowerCase();

  if (attachment) {
    return {
      content: `I received **${attachment.name}** (${Math.max(1, Math.round(attachment.size / 1024))} KB) in **Demo Mode**. Once the live n8n Chat Trigger is connected, your message and document context will be sent to the Scholarship Agent so it can use its connected knowledge base and MCP tools.\n\n### Sample matches to explore now\nBased on your current profile (**${profile.studyLevel}** in **${profile.fieldOfStudy}**, CGPA **${profile.currentCgpa}/${profile.currentScale}**):`,
      scholarships: SAMPLE_SCHOLARSHIPS.slice(0, 3),
      sources: [
        { title: 'DAAD Official Portal', url: 'https://www.daad.de/en/' },
        { title: 'Erasmus Mundus Catalogue', url: 'https://erasmus-plus.ec.europa.eu/' },
      ],
      nextSteps: [
        'Save your top picks to compare documents side by side',
        'Preview deadline planning in the Deadlines view',
      ],
      isDemo: true,
    };
  }

  if (/\b(cgpa|gpa|convert|scale)\b/.test(lower)) {
    const numMatch = lower.match(/(\d+(?:\.\d+)?)\s*(?:\/|out of)\s*(\d+(?:\.\d+)?)/);
    const val = numMatch ? Number(numMatch[1]) : Number(profile.currentCgpa) || 3.6;
    const from = numMatch ? Number(numMatch[2]) : Number(profile.currentScale) || 4.0;
    const to = lower.includes('5') ? 5.0 : lower.includes('10') ? 10.0 : lower.includes('100') ? 100 : 4.0;
    const targetScale = from === to ? (from === 4 ? 5 : 4) : to;
    const calc = convertCgpaLocally(Math.min(val, from), from, targetScale);
    return {
      content: `### Estimated CGPA Conversion (Demo Mode)\n- Input: **${Math.min(val, from)} / ${from}**\n- Proportional estimate: **${calc.converted} / ${targetScale}** (~${calc.percentage}%)\n- Formula: \`${calc.formula}\`\n\n*Note: Grading equivalencies vary by institution. Open **CGPA Converter** to test other scales, and confirm official equivalencies with each university.*`,
      nextSteps: ['Open CGPA Converter for more scale options', 'Browse matching scholarships in Find Scholarships'],
      isDemo: true,
    };
  }

  if (/\b(deadline|plan|timeline|schedule|calendar|reminder)\b/.test(lower)) {
    return {
      content: `### Recommended Application Timeline (Demo Mode)\n- **2+ weeks ahead:** Finalize shortlist and request 2–3 academic recommendation letters.\n- **3–4 weeks before deadline:** Draft Statement of Purpose / Motivation Letter and verify English scores.\n- **7 days before deadline:** Upload PDFs, verify signatures, and confirm referee submissions.\n\nHere are the earliest sample deadlines — click **Add deadline** or **Email reminder** to preview the confirmation flow locally:`,
      scholarships: [...SAMPLE_SCHOLARSHIPS]
        .sort((a, b) => a.deadline.localeCompare(b.deadline))
        .slice(0, 3),
      nextSteps: [
        'Use Deadlines view to inspect dates on the monthly calendar',
        'Connect the live n8n Chat Trigger in Settings to run Calendar & Gmail actions via the agent',
      ],
      isDemo: true,
    };
  }

  if (/\b(profile|match|recommend|me|my)\b/.test(lower)) {
    const matches = SAMPLE_SCHOLARSHIPS.filter((s) => {
      const levelOk =
        !profile.studyLevel ||
        s.studyLevel.some((l) => l.toLowerCase() === profile.studyLevel.toLowerCase());
      const fieldOk =
        !profile.fieldOfStudy ||
        s.fields.some((f) => f.toLowerCase().includes(profile.fieldOfStudy.toLowerCase()));
      const countryOk =
        !profile.targetCountry ||
        profile.targetCountry === 'Any' ||
        s.country.toLowerCase() === profile.targetCountry.toLowerCase();
      return levelOk && (fieldOk || countryOk);
    });
    const list = matches.length > 0 ? matches.slice(0, 3) : SAMPLE_SCHOLARSHIPS.slice(0, 3);
    return {
      content: `### Profile-Matched Opportunities (Demo Mode)\nUsing your saved profile — **${profile.studyLevel}**, **${profile.fieldOfStudy}**, target country **${profile.targetCountry}**, CGPA **${profile.currentCgpa}/${profile.currentScale}** — here are sample matches:`,
      scholarships: list,
      sources: list.map((s) => ({ title: `${s.provider}`, url: s.officialUrl })),
      nextSteps: [
        'Adjust your target country or CGPA in Settings',
        'Save scholarships to review required documents together',
      ],
      isDemo: true,
    };
  }

  const matched = SAMPLE_SCHOLARSHIPS.filter((s) => {
    if (lower.includes('germany') || lower.includes('daad')) return s.country === 'Germany';
    if (lower.includes('uk') || lower.includes('britain')) return s.country === 'United Kingdom';
    if (lower.includes('us') || lower.includes('america') || lower.includes('fulbright'))
      return s.country === 'United States';
    if (lower.includes('canada')) return s.country === 'Canada';
    if (lower.includes('phd')) return s.studyLevel.includes('PhD');
    if (lower.includes('bachelor') || lower.includes('undergrad'))
      return s.studyLevel.includes("Bachelor's");
    return true;
  }).slice(0, 3);

  return {
    content: `### Featured Scholarships for International Students (Demo Mode)\nYou are viewing sample responses because the live **n8n Chat Trigger** is not configured yet. Once connected, this chat sends your prompt directly to your Scholarship Agent, which uses its MCP tools for search, calculations, deadlines, email, and Google Sheets.`,
    scholarships: matched.length > 0 ? matched : SAMPLE_SCHOLARSHIPS.slice(0, 3),
    sources: matched.map((s) => ({ title: `${s.provider}`, url: s.officialUrl })),
    nextSteps: [
      'Explore all sample awards in Find Scholarships',
      'Check Settings for the single Chat Trigger setup note',
    ],
    isDemo: true,
  };
}

/**
 * Sends chat messages to `/api/chat`, which forwards to N8N_CHAT_WEBHOOK_URL when configured.
 * Never calls the MCP tool server directly from the browser.
 */
export async function sendChatToNavigator(params: {
  sessionId: string;
  message: string;
  history: ChatMessage[];
  profile: StudentProfile;
  attachment?: ChatAttachment;
}): Promise<Omit<ChatMessage, 'id' | 'role' | 'timestamp'>> {
  const res = await fetch(API_ROUTES.chat, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      sessionId: params.sessionId,
      message: params.message,
      history: params.history.slice(-12).map((m) => ({
        role: m.role,
        content: m.content,
      })),
      profile: params.profile,
      attachment: params.attachment,
    }),
  });

  if (!res.ok) {
    const errBody = (await res.json().catch(() => ({}))) as { error?: string };
    throw new Error(errBody.error || 'Could not reach the scholarship assistant.');
  }

  const json = (await res.json()) as {
    demo?: boolean;
    configured?: boolean;
    data?: unknown;
  };

  if (json.demo) {
    await new Promise((r) => setTimeout(r, 420));
    return buildDemoChatResponse(params.message, params.profile, params.attachment);
  }

  const replyText = extractTextFromWebhookResponse(json.data);
  if (!replyText) {
    throw new Error('The n8n Chat Trigger returned an empty response.');
  }

  const rawObj =
    (Array.isArray(json.data) ? json.data[0] : json.data) as Record<string, unknown> | undefined;
  const scholarships = Array.isArray(rawObj?.scholarships)
    ? (rawObj.scholarships as Scholarship[])
    : undefined;
  const sources = Array.isArray(rawObj?.sources)
    ? (rawObj.sources as Array<{ title: string; url: string }>)
    : undefined;

  return {
    content: replyText,
    scholarships,
    sources,
    isDemo: false,
  };
}

export function safeExternalHref(url?: string): string | null {
  if (!url) return null;
  try {
    const parsed = new URL(url);
    return parsed.protocol === 'https:' || parsed.protocol === 'http:' ? parsed.toString() : null;
  } catch {
    return null;
  }
}

export function formatDisplayDate(isoDate: string): string {
  try {
    const date = new Date(`${isoDate}T00:00:00`);
    if (Number.isNaN(date.getTime())) return isoDate;
    return date.toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  } catch {
    return isoDate;
  }
}

export function daysUntil(isoDate: string): number {
  const target = new Date(`${isoDate}T23:59:59`).getTime();
  return Math.ceil((target - Date.now()) / (1000 * 60 * 60 * 24));
}
