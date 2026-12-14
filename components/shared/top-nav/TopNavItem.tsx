'use client';

import React from 'react';
import Link from 'next/link';
import { ChevronDown, LucideIcon } from 'lucide-react';
import { cn } from '@/lib/utils';

interface TopNavItemProps {
  label: string;
  href?: string;
  isOpen?: boolean;
  hasDropdown?: boolean;
  icon?: LucideIcon;
  badgeClass?: string;
  isLightSurface?: boolean;
  onClick?: () => void;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
}

export default function TopNavItem({
  label,
  href,
  isOpen = false,
  hasDropdown = false,
  icon: Icon,
  badgeClass,
  isLightSurface = false,
  onClick,
  onMouseEnter,
  onMouseLeave,
}: TopNavItemProps) {
  const itemClasses = cn(
    'flex shrink-0 items-center transition-all focus-visible:outline-none',
    badgeClass
      ? cn(
          'gap-1 px-2.5 py-1.5 rounded-md border shadow-xs',
          badgeClass,
          isOpen && (isLightSurface ? 'ring-2 ring-black/40' : 'ring-2 ring-white/80'),
        )
      : isLightSurface
        ? cn(
            'gap-1.5 px-2 py-1 rounded-xs text-[#1C1917] hover:bg-black/10 focus-visible:bg-black/15',
            isOpen && 'bg-black/15',
          )
        : cn(
            'gap-1.5 px-2 py-1 rounded-xs text-white hover:bg-white/15 hover:text-[#FFF7ED] focus-visible:bg-white/20',
            isOpen && 'bg-white/20 text-[#FFF7ED]',
          ),
  );

  // Clickable button without link (e.g. "All" drawer trigger)
  if (onClick) {
    return (
      <button
        type="button"
        onClick={onClick}
        className={cn(itemClasses, 'cursor-pointer')}
        aria-label={label}
      >
        {Icon && <Icon size={18} className="shrink-0" strokeWidth={2.2} />}
        <span>{label}</span>
      </button>
    );
  }

  // Hover dropdown trigger with direct link
  if (hasDropdown && href) {
    return (
      <div
        onMouseEnter={onMouseEnter}
        onMouseLeave={onMouseLeave}
        className="shrink-0 flex items-center h-full"
      >
        <Link href={href} className={itemClasses}>
          {Icon && <Icon size={18} className="shrink-0" strokeWidth={2.2} />}
          <span>{label}</span>
          <ChevronDown
            size={14}
            className={cn(
              'transition-transform duration-200 opacity-85',
              isOpen && 'rotate-180',
            )}
          />
        </Link>
      </div>
    );
  }

  // Plain link
  if (href) {
    return (
      <Link href={href} className={itemClasses}>
        {Icon && <Icon size={18} className="shrink-0" strokeWidth={2.2} />}
        <span>{label}</span>
      </Link>
    );
  }

  return (
    <button type="button" className={cn(itemClasses, 'cursor-pointer')}>
      {Icon && <Icon size={18} className="shrink-0" strokeWidth={2.2} />}
      <span>{label}</span>
    </button>
  );
}
