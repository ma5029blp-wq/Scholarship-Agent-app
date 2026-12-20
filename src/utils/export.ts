import type { ChatSession } from '../types/mcp';

function downloadBlob(content: string, filename: string, mimeType: string) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function slugify(value: string): string {
  return (
    value
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '')
      .slice(0, 48) || 'chat-session'
  );
}

export function exportSessionAsJson(session: ChatSession) {
  const payload = {
    exportedAt: new Date().toISOString(),
    studio: 'Personal AI MCP Studio',
    session,
  };
  downloadBlob(
    JSON.stringify(payload, null, 2),
    `${slugify(session.title)}.json`,
    'application/json'
  );
}

export function exportSessionAsMarkdown(session: ChatSession, timezone = 'Asia/Karachi') {
  const lines: string[] = [
    `# ${session.title}`,
    '',
    `Exported: ${formatTimeInZone(new Date().toISOString(), timezone, true)}`,
    '',
    '---',
    '',
  ];

  for (const msg of session.messages) {
    const label = msg.role === 'user' ? 'User' : 'Assistant (n8n AI Agent)';
    lines.push(`## ${label} · ${formatTimeInZone(msg.timestamp, timezone, true)}`);
    lines.push('');
    if (msg.attachments?.length) {
      lines.push(
        `Attachments: ${msg.attachments.map((a) => `${a.name} (${formatBytes(a.size)})`).join(', ')}`
      );
      lines.push('');
    }
    if (msg.toolSteps?.length) {
      lines.push('Tools invoked:');
      for (const step of msg.toolSteps) {
        lines.push(
          `- **${step.toolName}** (\`${step.operationTag}\`) — ${step.status.toUpperCase()} (${step.latencyMs}ms)`
        );
      }
      lines.push('');
    }
    lines.push(msg.content);
    lines.push('');
  }

  downloadBlob(lines.join('\n'), `${slugify(session.title)}.md`, 'text/markdown;charset=utf-8');
}

export function exportJsonObject(data: unknown, filename = 'mcp-payload.json') {
  downloadBlob(JSON.stringify(data, null, 2), filename, 'application/json');
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function formatTimeInZone(
  isoString: string,
  timeZone = 'Asia/Karachi',
  includeDate = false
): string {
  try {
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return isoString;
    if (includeDate) {
      return new Intl.DateTimeFormat('en-GB', {
        timeZone,
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      }).format(date) + (timeZone === 'Asia/Karachi' ? ' PKT' : '');
    }
    return new Intl.DateTimeFormat('en-GB', {
      timeZone,
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).format(date);
  } catch {
    return isoString;
  }
}

export function formatShortTime(isoString: string, timeZone = 'Asia/Karachi'): string {
  try {
    const date = new Date(isoString);
    if (Number.isNaN(date.getTime())) return '';
    return new Intl.DateTimeFormat('en-GB', {
      timeZone,
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }).format(date);
  } catch {
    return '';
  }
}
