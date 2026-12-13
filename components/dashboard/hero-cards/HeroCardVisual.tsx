'use client';

import Image from 'next/image';
import { ArrowRight } from 'lucide-react';
import { getImageUrl } from '@/lib/utils';
import { cn } from '@/lib/utils';

export interface HeroCardVisualProps {
  title: string;
  subtitle?: string | null;
  imageUrl?: string | null;
  backgroundColor?: string | null;
  textColor?: string | null;
  categoryName?: string | null;
  className?: string;
  sizes?: string;
}

export default function HeroCardVisual({
  title,
  subtitle,
  imageUrl,
  backgroundColor,
  textColor = '#FFFFFF',
  categoryName,
  className,
  sizes = '(max-width: 639px) 220px, (max-width: 767px) 250px, 300px',
}: HeroCardVisualProps) {
  const hasImage = Boolean(imageUrl && imageUrl.trim());
  const bg = backgroundColor || '#1F2937';
  const effectiveTextColor = hasImage ? '#FFFFFF' : textColor || '#FFFFFF';
  const isDarkText =
    !hasImage &&
    ['#000', '#000000', '#111827', '#1e293b', '#0f172a'].includes(
      effectiveTextColor.toLowerCase(),
    );

  return (
    <div
      className={cn(
        'group relative w-full h-full overflow-hidden rounded-xl md:rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 select-none border border-[#E5E5E6]',
        className,
      )}
      style={!hasImage ? { backgroundColor: bg } : undefined}
    >
      {hasImage ? (
        <>
          <Image
            src={getImageUrl(imageUrl)}
            alt={title}
            fill
            unoptimized
            sizes={sizes}
            className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-linear-to-b from-black/75 via-black/20 to-black/55 pointer-events-none" />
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
            textShadow: hasImage ? '0 2px 6px rgba(0,0,0,0.65)' : undefined,
          }}
        >
          {title || 'Hero Card Title'}
        </h3>
        {subtitle && (
          <p
            className="text-[12px] sm:text-[13px] md:text-[14px] font-medium leading-snug line-clamp-2"
            style={{
              color: hasImage
                ? 'rgba(255,255,255,0.92)'
                : isDarkText
                  ? 'rgba(17,24,39,0.8)'
                  : 'rgba(255,255,255,0.88)',
              textShadow: hasImage ? '0 1px 4px rgba(0,0,0,0.6)' : undefined,
            }}
          >
            {subtitle}
          </p>
        )}
      </div>

      {/* Bottom Category Action Pill */}
      <div className="absolute bottom-4 left-4 right-4 md:bottom-5 md:left-5 md:right-5 z-10 flex items-center justify-between">
        <span
          className={cn(
            'inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] sm:text-[12px] font-semibold backdrop-blur-xs transition-transform duration-300 group-hover:translate-x-0.5',
            hasImage
              ? 'bg-white/20 border border-white/30 text-white'
              : isDarkText
                ? 'bg-black/10 border border-black/15 text-[#111827]'
                : 'bg-white/15 border border-white/25 text-white',
          )}
        >
          <span className="truncate max-w-42.5">
            {categoryName ? `Shop ${categoryName}` : 'Shop Now'}
          </span>
          <ArrowRight size={12} className="shrink-0" />
        </span>
      </div>
    </div>
  );
}
