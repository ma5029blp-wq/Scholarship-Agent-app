import type { ReactNode } from 'react';
import { safeExternalHref } from '../services/navigatorApi';

interface SafeMarkdownProps {
  content: string;
}

function renderInline(text: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const regex = /(\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|\*\*([^*]+)\*\*|\*([^*]+)\*|`([^`]+)`)/g;
  let last = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > last) {
      nodes.push(text.slice(last, match.index));
    }

    if (match[2] && match[3]) {
      const safeUrl = safeExternalHref(match[3]);
      if (safeUrl) {
        nodes.push(
          <a
            key={key++}
            href={safeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-teal-700 font-medium underline decoration-teal-400 underline-offset-2 hover:text-teal-900 break-words"
          >
            {match[2]}
          </a>
        );
      } else {
        nodes.push(match[2]);
      }
    } else if (match[4]) {
      nodes.push(
        <strong key={key++} className="font-semibold text-slate-900">
          {match[4]}
        </strong>
      );
    } else if (match[5]) {
      nodes.push(
        <em key={key++} className="italic text-slate-700">
          {match[5]}
        </em>
      );
    } else if (match[6]) {
      nodes.push(
        <code
          key={key++}
          className="px-1.5 py-0.5 rounded bg-slate-100 border border-slate-200 font-mono text-[12px] text-slate-800"
        >
          {match[6]}
        </code>
      );
    }

    last = regex.lastIndex;
  }

  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

export function SafeMarkdown({ content }: SafeMarkdownProps) {
  const lines = content.replace(/\r\n/g, '\n').split('\n');
  const blocks: ReactNode[] = [];
  let i = 0;
  let key = 0;

  while (i < lines.length) {
    const line = lines[i];
    if (!line.trim()) {
      i++;
      continue;
    }

    const heading = line.match(/^(#{1,3})\s+(.*)$/);
    if (heading) {
      blocks.push(
        <h4
          key={key++}
          className="font-display text-[15px] font-semibold text-slate-900 mt-3 mb-1 first:mt-0"
        >
          {renderInline(heading[2])}
        </h4>
      );
      i++;
      continue;
    }

    if (/^\s*[-*•]\s+/.test(line)) {
      const items: ReactNode[] = [];
      let idx = 0;
      while (i < lines.length && /^\s*[-*•]\s+/.test(lines[i])) {
        items.push(<li key={idx++}>{renderInline(lines[i].replace(/^\s*[-*•]\s+/, ''))}</li>);
        i++;
      }
      blocks.push(
        <ul
          key={key++}
          className="my-1.5 pl-5 list-disc space-y-1 marker:text-teal-600 text-[14px] leading-relaxed text-slate-700"
        >
          {items}
        </ul>
      );
      continue;
    }

    if (/^\s*\d+\.\s+/.test(line)) {
      const items: ReactNode[] = [];
      let idx = 0;
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        items.push(<li key={idx++}>{renderInline(lines[i].replace(/^\s*\d+\.\s+/, ''))}</li>);
        i++;
      }
      blocks.push(
        <ol
          key={key++}
          className="my-1.5 pl-5 list-decimal space-y-1 marker:text-teal-700 text-[14px] leading-relaxed text-slate-700"
        >
          {items}
        </ol>
      );
      continue;
    }

    const paraLines: ReactNode[] = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^#{1,3}\s+/.test(lines[i]) &&
      !/^\s*[-*•]\s+/.test(lines[i]) &&
      !/^\s*\d+\.\s+/.test(lines[i])
    ) {
      if (paraLines.length > 0) paraLines.push(<br key={`br-${key}-${paraLines.length}`} />);
      paraLines.push(...renderInline(lines[i]));
      i++;
    }

    blocks.push(
      <p key={key++} className="my-1.5 text-[14px] leading-relaxed text-slate-700 break-words">
        {paraLines}
      </p>
    );
  }

  return <div>{blocks}</div>;
}
