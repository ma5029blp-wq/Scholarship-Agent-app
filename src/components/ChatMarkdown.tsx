import type { ReactNode } from 'react';

interface ChatMarkdownProps {
  content: string;
}

/**
 * Safely renders basic Markdown (bold, italic, links, bullet lists, numbered lists, line breaks)
 * without using dangerouslySetInnerHTML.
 */
function renderInline(text: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const pattern =
    /(\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|\*\*([^*]+)\*\*|\*([^*]+)\*|(https?:\/\/[^\s<>"')\]]+))/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = pattern.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    if (match[2] && match[3]) {
      nodes.push(
        <a
          key={key++}
          href={match[3]}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#E5C158] underline decoration-[#D4AF37]/60 underline-offset-2 hover:text-white break-words"
        >
          {match[2]}
        </a>
      );
    } else if (match[4]) {
      nodes.push(
        <strong key={key++} className="font-semibold text-white">
          {match[4]}
        </strong>
      );
    } else if (match[5]) {
      nodes.push(
        <em key={key++} className="italic text-slate-200">
          {match[5]}
        </em>
      );
    } else if (match[6]) {
      const cleanUrl = match[6].replace(/[.,;:!?]+$/, '');
      const trailing = match[6].slice(cleanUrl.length);
      nodes.push(
        <a
          key={key++}
          href={cleanUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="text-[#E5C158] underline decoration-[#D4AF37]/60 underline-offset-2 hover:text-white break-all"
        >
          {cleanUrl}
        </a>
      );
      if (trailing) nodes.push(trailing);
    }

    lastIndex = pattern.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

export function ChatMarkdown({ content }: ChatMarkdownProps) {
  const lines = content.replace(/\r\n/g, '\n').split('\n');
  const blocks: ReactNode[] = [];
  let i = 0;
  let blockKey = 0;

  while (i < lines.length) {
    const line = lines[i];

    if (!line.trim()) {
      i++;
      continue;
    }

    // Bullet list
    if (/^\s*[-*•]\s+/.test(line)) {
      const items: ReactNode[] = [];
      let idx = 0;
      while (i < lines.length && /^\s*[-*•]\s+/.test(lines[i])) {
        const raw = lines[i].replace(/^\s*[-*•]\s+/, '');
        items.push(<li key={idx++}>{renderInline(raw)}</li>);
        i++;
      }
      blocks.push(
        <ul
          key={blockKey++}
          className="my-1.5 pl-4 list-disc space-y-1 marker:text-[#D4AF37] text-[13.5px] leading-relaxed text-slate-100"
        >
          {items}
        </ul>
      );
      continue;
    }

    // Numbered list
    if (/^\s*\d+\.\s+/.test(line)) {
      const items: ReactNode[] = [];
      let idx = 0;
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        const raw = lines[i].replace(/^\s*\d+\.\s+/, '');
        items.push(<li key={idx++}>{renderInline(raw)}</li>);
        i++;
      }
      blocks.push(
        <ol
          key={blockKey++}
          className="my-1.5 pl-5 list-decimal space-y-1 marker:text-[#D4AF37] text-[13.5px] leading-relaxed text-slate-100"
        >
          {items}
        </ol>
      );
      continue;
    }

    // Paragraph preserving single line breaks
    const paraLines: ReactNode[] = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^\s*[-*•]\s+/.test(lines[i]) &&
      !/^\s*\d+\.\s+/.test(lines[i])
    ) {
      if (paraLines.length > 0) {
        paraLines.push(<br key={`br-${blockKey}-${paraLines.length}`} />);
      }
      paraLines.push(...renderInline(lines[i]));
      i++;
    }

    blocks.push(
      <p key={blockKey++} className="my-1 text-[13.5px] leading-relaxed text-slate-100 break-words">
        {paraLines}
      </p>
    );
  }

  return <div>{blocks}</div>;
}
