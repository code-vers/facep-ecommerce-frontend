'use client';

import Image from 'next/image';
import Link from 'next/link';
import { getImageUrl, cn } from '@/lib/utils';

const HERO_VIDEO_EXT_REGEX = /\.(mp4|webm|mov|m4v|ogv|ogg)(?:[?#]|$)/i;

export const isHeroVideoUrl = (url?: string | null): boolean =>
  Boolean(url && HERO_VIDEO_EXT_REGEX.test(url.trim()));

export interface HeroCardVisualItem {
  imageUrl: string;
  subcategoryName?: string | null;
}

export interface HeroCardVisualProps {
  title: string;
  subtitle?: string | null;
  imageUrl?: string | null;
  backgroundColor?: string | null;
  textColor?: string | null;
  items?: HeroCardVisualItem[];
  categoryHref?: string;
  interactive?: boolean;
  className?: string;
  sizes?: string;
}

export default function HeroCardVisual({
  title,
  subtitle,
  imageUrl,
  backgroundColor,
  textColor = '#FFFFFF',
  items = [],
  categoryHref,
  interactive = false,
  className,
  sizes = '(max-width: 639px) 220px, (max-width: 767px) 250px, 300px',
}: HeroCardVisualProps) {
  const hasMedia = Boolean(imageUrl && imageUrl.trim());
  const isVideo = isHeroVideoUrl(imageUrl);
  const collageItems = !hasMedia ? items.filter((item) => Boolean(item.imageUrl)).slice(0, 4) : [];
  const hasCollage = collageItems.length > 0;
  const bg = backgroundColor || '#1F2937';
  const effectiveTextColor = hasMedia ? '#FFFFFF' : textColor || '#FFFFFF';
  const isDarkText =
    !hasMedia &&
    ['#000', '#000000', '#111827', '#1e293b', '#0f172a'].includes(
      effectiveTextColor.toLowerCase(),
    );

  const collageGridClass =
    collageItems.length === 1
      ? 'grid-cols-1 grid-rows-1 flex-1 min-h-0'
      : collageItems.length === 2
        ? 'grid-cols-1 grid-rows-2 flex-1 min-h-0'
        : collageItems.length === 3
          ? 'grid-cols-2 grid-rows-[minmax(0,1fr)_auto] flex-1 min-h-0'
          : 'grid-cols-2 mt-auto';

  return (
    <div
      className={cn(
        '@container group relative w-full h-full overflow-hidden rounded-xl md:rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 select-none border border-[#E5E5E6]',
        hasCollage && 'flex flex-col p-3 sm:p-4 gap-2 sm:gap-2.5',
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

      {/* Sibling card link when interactive + collage tiles exist (prevents nested <a> tags) */}
      {interactive && hasCollage && categoryHref && (
        <Link href={categoryHref} className="absolute inset-0 z-10" aria-label={title} />
      )}

      {/* Card Headline & Subtitle */}
      <div
        className={cn(
          hasCollage
            ? 'shrink-0 relative z-20 pointer-events-none flex flex-col gap-1'
            : 'absolute top-4 left-4 right-4 md:top-5 md:left-5 md:right-5 z-10 flex flex-col gap-1.5',
        )}
      >
        <h3
          className={cn(
            'font-bold leading-tight tracking-tight',
            hasCollage
              ? 'text-[17px] sm:text-[20px] md:text-[23px] line-clamp-2'
              : 'text-[19px] sm:text-[22px] md:text-[25px]',
          )}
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

      {/* Color Card Subcategory Showcase Grid (1 to 4 images on white background) */}
      {hasCollage && (
        <div
          className={cn(
            'grid gap-2 sm:gap-2.5 relative z-20 pointer-events-none',
            collageGridClass,
          )}
        >
          {collageItems.map((item, idx) => {
            const canLinkSubcategory = Boolean(interactive && categoryHref && item.subcategoryName);
            const subHref = canLinkSubcategory
              ? `${categoryHref}${categoryHref!.includes('?') ? '&' : '?'}subcategory=${encodeURIComponent(
                  item.subcategoryName!,
                )}`
              : null;

            const isPairTile =
              collageItems.length === 4 || (collageItems.length === 3 && idx > 0);

            const tileClassName = cn(
              'group/tile relative w-full bg-white rounded-lg md:rounded-xl overflow-hidden shadow-xs border border-black/5',
              isPairTile
                ? 'aspect-[9/10] @min-[240px]:aspect-[4/5] @min-[280px]:aspect-[4/6]'
                : 'h-full',
              collageItems.length === 3 && idx === 0 && 'col-span-2',
              subHref && 'pointer-events-auto cursor-pointer',
            );

            const content = (
              <Image
                src={getImageUrl(item.imageUrl)}
                alt={item.subcategoryName || title}
                fill
                unoptimized
                sizes={sizes}
                className="object-contain p-1.5 transition-transform duration-300 group-hover/tile:scale-105"
              />
            );

            return subHref ? (
              <Link
                key={`${item.imageUrl}-${idx}`}
                href={subHref}
                title={item.subcategoryName || undefined}
                aria-label={item.subcategoryName ? `${title} - ${item.subcategoryName}` : title}
                className={tileClassName}
              >
                {content}
              </Link>
            ) : (
              <div key={`${item.imageUrl}-${idx}`} className={tileClassName}>
                {content}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
