import { useState, type ReactNode } from 'react';
import { ExternalLink, ImageOff } from 'lucide-react';

interface ShowroomMessageContentProps {
  content: string;
}

const IMAGE_URL_REGEX =
  /^https?:\/\/[^\s"'<>]+\.(?:png|jpe?g|webp|gif|avif|bmp|svg)(?:\?[^\s"'<>]*)?$/i;

function isLikelyImageUrl(url: string): boolean {
  const trimmed = url.trim();
  if (IMAGE_URL_REGEX.test(trimmed)) return true;
  // Also recognize common image proxy/CDN patterns with image format query params
  if (/^https?:\/\//i.test(trimmed)) {
    try {
      const parsed = new URL(trimmed);
      const pathLower = parsed.pathname.toLowerCase();
      if (
        pathLower.endsWith('.jpg') ||
        pathLower.endsWith('.jpeg') ||
        pathLower.endsWith('.png') ||
        pathLower.endsWith('.webp') ||
        pathLower.endsWith('.gif') ||
        pathLower.endsWith('.avif')
      ) {
        return true;
      }
      if (
        parsed.searchParams.has('fm') &&
        /^(jpg|jpeg|png|webp|avif)$/i.test(parsed.searchParams.get('fm') || '')
      ) {
        return true;
      }
      if (parsed.hostname.includes('images.unsplash.com') || parsed.hostname.includes('cdn.shopify.com')) {
        return true;
      }
    } catch {
      return false;
    }
  }
  return false;
}

/**
 * Product image card rendered automatically when the assistant reply includes an image URL.
 */
function ProductImageCard({ url, alt }: { url: string; alt: string }) {
  const [failed, setFailed] = useState(false);

  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className="group block overflow-hidden rounded-2xl border border-[#EAE0D7] bg-[#FAF6F2] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md hover:border-[#B89352]/60"
    >
      {failed ? (
        <div className="aspect-[4/3] flex flex-col items-center justify-center gap-2 px-4 text-center bg-[#F5EFE3]">
          <ImageOff className="w-6 h-6 text-[#9B8662]" />
          <span className="text-xs text-[#66565B] line-clamp-2">
            {alt || 'Open product photo'}
          </span>
        </div>
      ) : (
        <div className="aspect-[4/3] overflow-hidden bg-white">
          <img
            src={url}
            alt={alt || 'Featured shoe from Mariam Showroom'}
            referrerPolicy="no-referrer"
            loading="lazy"
            onError={() => setFailed(true)}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
          />
        </div>
      )}
      <div className="px-3 py-2 flex items-center justify-between gap-2 border-t border-[#EAE0D7]/70">
        <span className="text-xs font-medium text-[#231A1D] truncate">
          {alt && alt !== 'Image' ? alt : 'View shoe image'}
        </span>
        <ExternalLink className="w-3.5 h-3.5 text-[#7A1F3D] shrink-0" />
      </div>
    </a>
  );
}

/**
 * Renders inline Markdown safely without dangerouslySetInnerHTML.
 * Supports bold, italic, inline code, links (new tab), and inline images collected for card display.
 */
function renderInline(
  text: string,
  extractedImages: Array<{ url: string; alt: string }>
): ReactNode[] {
  const nodes: ReactNode[] = [];
  // Matches: ![alt](url) | [label](url) | **bold** | *italic* | `code` | bare URL
  const tokenRegex =
    /(!\[([^\]]*)\]\((https?:\/\/[^\s)]+)\)|\[([^\]]+)\]\((https?:\/\/[^\s)]+)\)|\*\*([^*]+)\*\*|\*([^*]+)\*|`([^`]+)`|(https?:\/\/[^\s<>"')\]]+))/g;

  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let key = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(text.slice(lastIndex, match.index));
    }

    if (match[2] !== undefined && match[3]) {
      // Markdown image: ![alt](url)
      extractedImages.push({ url: match[3], alt: match[2].trim() || 'Shoe preview' });
    } else if (match[4] && match[5]) {
      // Markdown link: [label](url)
      const label = match[4];
      const url = match[5];
      if (isLikelyImageUrl(url)) {
        extractedImages.push({ url, alt: label });
      } else {
        nodes.push(
          <a
            key={key++}
            href={url}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#7A1F3D] font-medium underline decoration-[#B89352]/70 underline-offset-2 hover:text-[#611730] transition-colors break-words"
          >
            {label}
          </a>
        );
      }
    } else if (match[6]) {
      // Bold
      nodes.push(
        <strong key={key++} className="font-semibold text-[#231A1D]">
          {match[6]}
        </strong>
      );
    } else if (match[7]) {
      // Italic
      nodes.push(
        <em key={key++} className="italic text-[#3E2F34]">
          {match[7]}
        </em>
      );
    } else if (match[8]) {
      // Inline code
      nodes.push(
        <code
          key={key++}
          className="px-1.5 py-0.5 rounded bg-[#F5EFE3] text-[#7A1F3D] text-[13px] font-medium"
        >
          {match[8]}
        </code>
      );
    } else if (match[9]) {
      // Bare URL — trim trailing punctuation
      const rawUrl = match[9];
      const cleanUrl = rawUrl.replace(/[.,;:!?]+$/, '');
      const trailing = rawUrl.slice(cleanUrl.length);

      if (isLikelyImageUrl(cleanUrl)) {
        extractedImages.push({ url: cleanUrl, alt: 'Featured footwear' });
      } else {
        nodes.push(
          <a
            key={key++}
            href={cleanUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[#7A1F3D] font-medium underline decoration-[#B89352]/70 underline-offset-2 hover:text-[#611730] transition-colors break-all"
          >
            {cleanUrl}
          </a>
        );
      }
      if (trailing) nodes.push(trailing);
    }

    lastIndex = tokenRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    nodes.push(text.slice(lastIndex));
  }

  return nodes;
}

export function ShowroomMessageContent({ content }: ShowroomMessageContentProps) {
  const lines = content.replace(/\r\n/g, '\n').split('\n');
  const blocks: ReactNode[] = [];
  const extractedImages: Array<{ url: string; alt: string }> = [];

  let i = 0;
  let blockKey = 0;

  while (i < lines.length) {
    const line = lines[i];

    // Skip empty lines (paragraph spacing handles rhythm)
    if (!line.trim()) {
      i++;
      continue;
    }

    // Headings
    const headingMatch = line.match(/^(#{1,3})\s+(.*)$/);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const rendered = renderInline(headingMatch[2], extractedImages);
      blocks.push(
        level === 1 ? (
          <h3 key={blockKey++} className="font-display text-xl font-semibold text-[#231A1D] mt-2 mb-1">
            {rendered}
          </h3>
        ) : (
          <h4 key={blockKey++} className="text-[15px] font-semibold text-[#231A1D] mt-2.5 mb-1">
            {rendered}
          </h4>
        )
      );
      i++;
      continue;
    }

    // Bullet lists (- or *)
    if (/^\s*[-*•]\s+/.test(line)) {
      const items: ReactNode[] = [];
      let itemIdx = 0;
      while (i < lines.length && /^\s*[-*•]\s+/.test(lines[i])) {
        const raw = lines[i].replace(/^\s*[-*•]\s+/, '');
        const rendered = renderInline(raw, extractedImages);
        const hasVisibleText = rendered.some(
          (n) => (typeof n === 'string' && n.trim().length > 0) || typeof n !== 'string'
        );
        if (hasVisibleText) {
          items.push(<li key={itemIdx++}>{rendered}</li>);
        }
        i++;
      }
      if (items.length > 0) {
        blocks.push(
          <ul
            key={blockKey++}
            className="my-2 pl-5 list-disc space-y-1.5 marker:text-[#B89352] text-[14.5px] leading-relaxed text-[#2F2428]"
          >
            {items}
          </ul>
        );
      }
      continue;
    }

    // Numbered lists (1. 2. ...)
    if (/^\s*\d+\.\s+/.test(line)) {
      const items: ReactNode[] = [];
      let itemIdx = 0;
      while (i < lines.length && /^\s*\d+\.\s+/.test(lines[i])) {
        const raw = lines[i].replace(/^\s*\d+\.\s+/, '');
        const rendered = renderInline(raw, extractedImages);
        items.push(<li key={itemIdx++}>{rendered}</li>);
        i++;
      }
      blocks.push(
        <ol
          key={blockKey++}
          className="my-2 pl-5 list-decimal space-y-1.5 marker:text-[#7A1F3D] marker:font-medium text-[14.5px] leading-relaxed text-[#2F2428]"
        >
          {items}
        </ol>
      );
      continue;
    }

    // Regular paragraph (preserving intentional single line breaks)
    const paraLines: ReactNode[] = [];
    while (
      i < lines.length &&
      lines[i].trim() &&
      !/^#{1,3}\s+/.test(lines[i]) &&
      !/^\s*[-*•]\s+/.test(lines[i]) &&
      !/^\s*\d+\.\s+/.test(lines[i])
    ) {
      const rendered = renderInline(lines[i], extractedImages);
      const hasVisible = rendered.some(
        (n) => (typeof n === 'string' && n.trim().length > 0) || typeof n !== 'string'
      );
      if (hasVisible) {
        if (paraLines.length > 0) {
          paraLines.push(<br key={`br-${blockKey}-${paraLines.length}`} />);
        }
        paraLines.push(...rendered);
      }
      i++;
    }

    if (paraLines.length > 0) {
      blocks.push(
        <p key={blockKey++} className="my-1.5 text-[14.5px] leading-[1.65] text-[#2F2428]">
          {paraLines}
        </p>
      );
    }
  }

  // Deduplicate image URLs while preserving order
  const uniqueImages = extractedImages.filter(
    (img, idx, arr) => arr.findIndex((other) => other.url === img.url) === idx
  );

  return (
    <div className="space-y-2">
      <div className="break-words">{blocks}</div>

      {uniqueImages.length > 0 && (
        <div
          className={`pt-2 grid gap-3 ${
            uniqueImages.length === 1 ? 'grid-cols-1 max-w-xs' : 'grid-cols-1 sm:grid-cols-2'
          }`}
        >
          {uniqueImages.map((img) => (
            <ProductImageCard key={img.url} url={img.url} alt={img.alt} />
          ))}
        </div>
      )}
    </div>
  );
}
