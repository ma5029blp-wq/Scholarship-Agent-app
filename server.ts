import 'dotenv/config';
import express from 'express';
import path from 'path';
import fs from 'fs';
import { z } from 'zod';
import { createServer as createViteServer } from 'vite';

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

// Single server-side n8n Chat Trigger URL.
// The Scholarship Agent uses its connected MCP tools internally — the browser never calls MCP directly.
const N8N_CHAT_WEBHOOK_URL = process.env.N8N_CHAT_WEBHOOK_URL?.trim() || '';
const N8N_WEBHOOK_SECRET = process.env.N8N_WEBHOOK_SECRET?.trim() || '';

function validateExternalUrl(rawUrl: string): URL | null {
  try {
    const parsed = new URL(rawUrl);
    if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') return null;
    const host = parsed.hostname.toLowerCase();
    // Block loopback, link-local metadata, and private RFC1918 ranges
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host === '::1' ||
      host === '0.0.0.0' ||
      host === '169.254.169.254' ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      /^172\.(1[6-9]|2\d|3[01])\./.test(host)
    ) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

async function forwardToChatTrigger(payload: Record<string, unknown>): Promise<{
  configured: boolean;
  ok: boolean;
  status: number;
  data?: unknown;
  error?: string;
}> {
  if (!N8N_CHAT_WEBHOOK_URL) {
    return { configured: false, ok: false, status: 503 };
  }

  const safeUrl = validateExternalUrl(N8N_CHAT_WEBHOOK_URL);
  if (!safeUrl) {
    return {
      configured: true,
      ok: false,
      status: 400,
      error: 'Configured N8N_CHAT_WEBHOOK_URL must be a valid public http:// or https:// address.',
    };
  }

  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    Accept: 'application/json, text/plain, */*',
  };
  if (N8N_WEBHOOK_SECRET) {
    headers['X-Webhook-Token'] = N8N_WEBHOOK_SECRET;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 30000);

  try {
    const upstream = await fetch(safeUrl.toString(), {
      method: 'POST',
      headers,
      body: JSON.stringify(payload),
      signal: controller.signal,
    });

    const rawText = await upstream.text();
    let parsed: unknown = rawText;
    try {
      parsed = JSON.parse(rawText);
    } catch {
      // Leave plain text as-is
    }

    if (!upstream.ok) {
      return {
        configured: true,
        ok: false,
        status: upstream.status,
        data: parsed,
        error: `n8n Chat Trigger returned HTTP ${upstream.status}.`,
      };
    }

    return { configured: true, ok: true, status: upstream.status, data: parsed };
  } catch (err) {
    const isAbort = err instanceof Error && err.name === 'AbortError';
    return {
      configured: true,
      ok: false,
      status: isAbort ? 504 : 502,
      error: isAbort
        ? 'The n8n Scholarship Agent timed out after 30 seconds.'
        : 'Could not reach the configured n8n Chat Trigger URL.',
    };
  } finally {
    clearTimeout(timeout);
  }
}

const chatSchema = z.object({
  sessionId: z.string().min(1).max(160),
  message: z.string().min(1).max(4000),
  history: z
    .array(
      z.object({
        role: z.enum(['user', 'assistant']),
        content: z.string().max(6000),
      })
    )
    .max(30)
    .optional(),
  profile: z.record(z.string(), z.unknown()).optional(),
  attachment: z
    .object({
      name: z.string().max(240),
      type: z.string().max(120),
      size: z.number().nonnegative().max(20_000_000),
      textPreview: z.string().max(3000).optional(),
    })
    .optional(),
});

async function createServer() {
  const app = express();
  app.set('trust proxy', 1);
  app.disable('x-powered-by');
  app.use(express.json({ limit: '1mb' }));

  app.use((_req, res, next) => {
    res.setHeader('X-Content-Type-Options', 'nosniff');
    res.setHeader('Referrer-Policy', 'strict-origin-when-cross-origin');
    next();
  });

  // Expose only boolean live/demo status (never actual webhook URLs or secrets)
  app.get('/api/config/status', (_req, res) => {
    res.json({
      chatTriggerConfigured: Boolean(N8N_CHAT_WEBHOOK_URL),
      webhookSecretConfigured: Boolean(N8N_WEBHOOK_SECRET),
    });
  });

  // Single endpoint forwarding messages to the n8n Scholarship Agent Chat Trigger.
  // The agent executes search, calculator, CGPA conversion, Calendar, Gmail, and Sheets via MCP tools.
  app.post('/api/chat', async (req, res) => {
    const parsed = chatSchema.safeParse(req.body);
    if (!parsed.success) {
      res.status(400).json({ error: 'Invalid chat message payload.' });
      return;
    }

    if (!N8N_CHAT_WEBHOOK_URL) {
      res.status(200).json({ demo: true, configured: false });
      return;
    }

    const result = await forwardToChatTrigger({
      action: 'sendMessage',
      sessionId: parsed.data.sessionId,
      chatInput: parsed.data.message,
      history: parsed.data.history ?? [],
      studentProfile: parsed.data.profile ?? {},
      attachment: parsed.data.attachment,
      timestamp: new Date().toISOString(),
    });

    if (!result.ok) {
      res.status(result.status >= 400 ? result.status : 502).json({
        demo: false,
        configured: true,
        error: result.error || 'Chat Trigger request failed.',
      });
      return;
    }

    res.json({ demo: false, configured: true, data: result.data });
  });

  if (!isProduction) {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    if (fs.existsSync(distDir)) {
      app.use(express.static(distDir));
      app.get('*', (_req, res) => {
        res.sendFile(path.join(distDir, 'index.html'));
      });
    }
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Scholarship Navigator server listening on http://localhost:${PORT}`);
  });
}

createServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
