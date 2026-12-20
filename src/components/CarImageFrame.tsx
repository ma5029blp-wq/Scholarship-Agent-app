import { useState } from 'react';
import { CarFront } from 'lucide-react';
import { cn } from '../lib/utils.ts';

interface CarImageFrameProps {
  src: string;
  alt: string;
  className?: string;
  imgClassName?: string;
  objectPosition?: string;
  scale?: string;
  priority?: boolean;
}

export function CarImageFrame({
  src,
  alt,
  className,
  imgClassName,
  objectPosition,
  scale,
  priority = false,
}: CarImageFrameProps) {
  const [failed, setFailed] = useState(false);

  return (
    <div className={cn('relative overflow-hidden bg-[#111118]', className)}>
      {failed ? (
        <div className="flex h-full w-full flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#171722] via-[#111118] to-[#0B0B0F] text-[#9A9AA6]">
          <CarFront className="h-8 w-8 stroke-[1.5]" aria-hidden="true" />
          <span className="px-4 text-center text-xs">{alt}</span>
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          loading={priority ? 'eager' : 'lazy'}
          decoding={priority ? 'sync' : 'async'}
          referrerPolicy="no-referrer"
          onError={() => setFailed(true)}
          style={objectPosition ? { objectPosition } : undefined}
          className={cn(
            'h-full w-full object-cover transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]',
            scale,
            imgClassName,
          )}
        />
      )}
    </div>
  );
}
