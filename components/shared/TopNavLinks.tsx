'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Menu } from 'lucide-react';
import AllCategoriesDrawer from '@/components/shared/AllCategoriesDrawer';
import { useHeroSectionSettings } from '@/hooks/api/useHeroCard';
import { isLightHexColor, resolveAlternatingColor, useSixHourSlot } from '@/lib/navTheme';
import TopNavItem from './top-nav/TopNavItem';
import EarlyDealsPopover from './top-nav/EarlyDealsPopover';
import HolidayDealsPopover from './top-nav/HolidayDealsPopover';
import SpecialProductsPopover from './top-nav/SpecialProductsPopover';
import OrdersPopover from './top-nav/OrdersPopover';
import BuyAgainPopover from './top-nav/BuyAgainPopover';
import BrowsingHistoryPopover from './top-nav/BrowsingHistoryPopover';
import ToysAndGamesPopover from './top-nav/ToysAndGamesPopover';
import GroceriesPopover from './top-nav/GroceriesPopover';

export type NavDropdownType =
  | 'early'
  | 'holiday'
  | 'special'
  | 'orders'
  | 'buy-again'
  | 'history'
  | 'toys'
  | 'groceries';

interface NavItemConfig {
  label: string;
  href?: string;
  dropdown?: NavDropdownType;
  isDrawerTrigger?: boolean;
  badgeClass?: string;
}

const navItems: NavItemConfig[] = [
  { label: 'All', isDrawerTrigger: true },
  {
    label: 'Early Deals',
    href: '/early-deals',
    dropdown: 'early',
    badgeClass: 'bg-[#92400E] text-white border-[#B45309] hover:bg-[#78350F]',
  },
  {
    label: 'Holiday Deals',
    href: '/holiday-deals',
    dropdown: 'holiday',
    badgeClass: 'bg-[#9F1239] text-white border-[#BE123C] hover:bg-[#881337]',
  },
  {
    label: 'Special Products',
    href: '/special-products',
    dropdown: 'special',
    badgeClass: 'bg-[#5B21B6] text-white border-[#6D28D9] hover:bg-[#4C1D95]',
  },
  // { label: 'Coupons', href: '/coupons' },
  {
    label: 'Orders',
    href: '/orders',
    dropdown: 'orders',
    badgeClass: 'bg-[#075985] text-white border-[#0369A1] hover:bg-[#0C4A6E]',
  },
  {
    label: 'Buy Again',
    href: '/buy-again',
    dropdown: 'buy-again',
    badgeClass: 'bg-[#065F46] text-white border-[#047857] hover:bg-[#064E3B]',
  },
  {
    label: 'Browsing History',
    href: '/browsing-history',
    dropdown: 'history',
    badgeClass: 'bg-[#3730A3] text-white border-[#4338CA] hover:bg-[#312E81]',
  },
  {
    label: 'Toys & Games',
    href: '/toys-and-games',
    dropdown: 'toys',
    badgeClass: 'bg-[#9D174D] text-white border-[#BE185D] hover:bg-[#831843]',
  },
  // {
  //   label: 'Groceries',
  //   href: '/groceries',
  //   dropdown: 'groceries',
  //   badgeClass: 'bg-[#3F6212] text-white border-[#4D7C0F] hover:bg-[#365314]',
  // },
  {
    label: 'Become a Seller',
    href: '/seller',
    badgeClass: 'bg-[#115E59] text-white border-[#0F766E] hover:bg-[#134E4A]',
  },
  {
    label: 'Customer Service',
    href: '/customer-service',
    badgeClass: 'bg-[#1E293B] text-white border-[#334155] hover:bg-[#0F172A]',
  },
];

export default function TopNavLinks() {
  const [isCategoryDrawerOpen, setIsCategoryDrawerOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<NavDropdownType | null>(null);
  const closeTimerRef = useRef<NodeJS.Timeout | null>(null);
  const { data: heroSettings } = useHeroSectionSettings();
  const slotIndex = useSixHourSlot(
    heroSettings?.subNavStartSlot,
    heroSettings?.subNavSwitchedAt,
  );

  const activeSubColor = resolveAlternatingColor(
    heroSettings?.subNavColor1,
    heroSettings?.subNavColor2,
    slotIndex,
  );
  const isLightSubNav = activeSubColor ? isLightHexColor(activeSubColor) : false;

  const clearTimer = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const handleMouseEnter = (type: NavDropdownType) => {
    clearTimer();
    setActiveDropdown(type);
  };

  const handleMouseLeave = () => {
    clearTimer();
    closeTimerRef.current = setTimeout(() => {
      setActiveDropdown(null);
    }, 200);
  };

  const handleClose = () => {
    clearTimer();
    setActiveDropdown(null);
  };

  useEffect(() => {
    return () => {
      clearTimer();
    };
  }, []);

  return (
    <section
      className={`relative w-full select-none transition-colors duration-500 ${
        activeSubColor
          ? isLightSubNav
            ? 'text-[#1C1917] border-b border-black/10'
            : 'text-white border-b border-black/20'
          : 'bg-linear-to-r from-[#C2410C] via-[#D94E14] to-[#C2410C] text-white border-b border-[#9A3412]/30'
      }`}
      style={activeSubColor ? { backgroundColor: activeSubColor } : undefined}
    >
      <div className="w-full px-2.5 sm:px-3.5 md:px-4">
        <nav
          aria-label="Secondary navigation"
          className="flex h-11 sm:h-11.5 xl:h-12 items-center gap-2 sm:gap-2.5 md:gap-3 xl:gap-3.5 overflow-x-auto whitespace-nowrap scroll-smooth scrollbar-none [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden text-[13px] sm:text-[13.5px] xl:text-[14px] leading-none font-semibold"
        >
          {navItems.map((item) => (
            <TopNavItem
              key={item.label}
              label={item.label}
              href={item.href}
              icon={item.isDrawerTrigger ? Menu : undefined}
              badgeClass={item.badgeClass}
              isLightSurface={isLightSubNav}
              onClick={item.isDrawerTrigger ? () => setIsCategoryDrawerOpen(true) : undefined}
              hasDropdown={Boolean(item.dropdown)}
              isOpen={activeDropdown === item.dropdown}
              onMouseEnter={item.dropdown ? () => handleMouseEnter(item.dropdown!) : undefined}
              onMouseLeave={item.dropdown ? handleMouseLeave : undefined}
            />
          ))}
        </nav>
      </div>

      {/* Popovers */}
      <EarlyDealsPopover
        isOpen={activeDropdown === 'early'}
        onMouseEnter={() => handleMouseEnter('early')}
        onMouseLeave={handleMouseLeave}
        onClose={handleClose}
      />

      <HolidayDealsPopover
        isOpen={activeDropdown === 'holiday'}
        onMouseEnter={() => handleMouseEnter('holiday')}
        onMouseLeave={handleMouseLeave}
        onClose={handleClose}
      />

      <SpecialProductsPopover
        isOpen={activeDropdown === 'special'}
        onMouseEnter={() => handleMouseEnter('special')}
        onMouseLeave={handleMouseLeave}
        onClose={handleClose}
      />

      <OrdersPopover
        isOpen={activeDropdown === 'orders'}
        onMouseEnter={() => handleMouseEnter('orders')}
        onMouseLeave={handleMouseLeave}
        onClose={handleClose}
      />

      <BuyAgainPopover
        isOpen={activeDropdown === 'buy-again'}
        onMouseEnter={() => handleMouseEnter('buy-again')}
        onMouseLeave={handleMouseLeave}
        onClose={handleClose}
      />

      <BrowsingHistoryPopover
        isOpen={activeDropdown === 'history'}
        onMouseEnter={() => handleMouseEnter('history')}
        onMouseLeave={handleMouseLeave}
        onClose={handleClose}
      />

      <ToysAndGamesPopover
        isOpen={activeDropdown === 'toys'}
        onMouseEnter={() => handleMouseEnter('toys')}
        onMouseLeave={handleMouseLeave}
        onClose={handleClose}
      />

      <GroceriesPopover
        isOpen={activeDropdown === 'groceries'}
        onMouseEnter={() => handleMouseEnter('groceries')}
        onMouseLeave={handleMouseLeave}
        onClose={handleClose}
      />

      {/* All Categories Drawer */}
      <AllCategoriesDrawer
        isOpen={isCategoryDrawerOpen}
        onClose={() => setIsCategoryDrawerOpen(false)}
      />
    </section>
  );
}
