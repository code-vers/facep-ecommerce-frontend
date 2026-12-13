'use client';

import Image from 'next/image';
import { getImageUrl, cn } from '@/lib/utils';

const HERO_VIDEO_EXT_REGEX = /\.(mp4|webm|mov|m4v|ogv|ogg)(?:[?#]|$)/i;

export const isHeroVideoUrl = (url?: string | null): boolean =>
  Boolean(url && HERO_VIDEO_EXT_REGEX.test(url.trim()));

export interface HeroCardVisualProps {
  title: string;
  subtitle?: string | null;
  imageUrl?: string | null;
  backgroundColor?: string | null;
  textColor?: string | null;
  className?: string;
  sizes?: string;
}

export default function HeroCardVisual({
  title,
  subtitle,
  imageUrl,
  backgroundColor,
  textColor = '#FFFFFF',
  className,
  sizes = '(max-width: 639px) 220px, (max-width: 767px) 250px, 300px',
}: HeroCardVisualProps) {
  const hasMedia = Boolean(imageUrl && imageUrl.trim());
  const isVideo = isHeroVideoUrl(imageUrl);
  const bg = backgroundColor || '#1F2937';
  const effectiveTextColor = hasMedia ? '#FFFFFF' : textColor || '#FFFFFF';
  const isDarkText =
    !hasMedia &&
    ['#000', '#000000', '#111827', '#1e293b', '#0f172a'].includes(
      effectiveTextColor.toLowerCase(),
    );

  return (
    <div
      className={cn(
        'group relative w-full h-full overflow-hidden rounded-xl md:rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 select-none border border-[#E5E5E6]',
        className,
      )}
      style={!hasMedia ? { backgroundColor: bg } : undefined}
    >
      {hasMedia ? (
        <>
          {isVideo ? (
            <video
              key={imageUrl}
              src={getImageUrl(imageUrl)}
              autoPlay
              loop
              muted
              playsInline
              preload="auto"
              aria-label={title}
              className="absolute inset-0 w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-105 pointer-events-none"
            />
          ) : (
            <Image
              src={getImageUrl(imageUrl)}
              alt={title}
              fill
              unoptimized
              sizes={sizes}
              className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
            />
          )}
          <div className="absolute inset-0 bg-linear-to-b from-black/70 via-black/15 to-transparent pointer-events-none" />
        </>
      ) : (
        <div
          className="absolute inset-0 pointer-events-none"
          style={{
            background:
              'radial-gradient(circle at 85% 15%, rgba(255,255,255,0.22) 0%, rgba(255,255,255,0) 58%)',
          }}
        />
      )}

      {/* Top Copy: Title + Subtitle */}
      <div className="absolute top-4 left-4 right-4 md:top-5 md:left-5 md:right-5 z-10 flex flex-col gap-1.5">
        <h3
          className="text-[19px] sm:text-[22px] md:text-[25px] font-bold leading-tight tracking-tight"
          style={{
            color: effectiveTextColor,
            textShadow: hasMedia ? '0 2px 6px rgba(0,0,0,0.65)' : undefined,
          }}
        >
          {title || 'Hero Card Title'}
        </h3>
        {subtitle && (
          <p
            className="text-[12px] sm:text-[13px] md:text-[14px] font-medium leading-snug line-clamp-2"
            style={{
              color: hasMedia
                ? 'rgba(255,255,255,0.92)'
                : isDarkText
                  ? 'rgba(17,24,39,0.8)'
                  : 'rgba(255,255,255,0.88)',
              textShadow: hasMedia ? '0 1px 4px rgba(0,0,0,0.6)' : undefined,
            }}
          >
            {subtitle}
          </p>
        )}
      </div>
    </div>
  );
}
