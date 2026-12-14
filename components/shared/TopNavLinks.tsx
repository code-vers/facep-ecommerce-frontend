'use client';

import React, { useState, useRef, useEffect } from 'react';
import { Menu } from 'lucide-react';
import AllCategoriesDrawer from '@/components/shared/AllCategoriesDrawer';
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
    badgeClass: 'bg-[#FEF3C7] text-[#92400E] border-[#FDE68A] hover:bg-[#FDE68A]',
  },
  {
    label: 'Holiday Deals',
    href: '/holiday-deals',
    dropdown: 'holiday',
    badgeClass: 'bg-[#FFE4E6] text-[#9F1239] border-[#FECDD3] hover:bg-[#FECDD3]',
  },
  {
    label: 'Special Products',
    href: '/special-products',
    dropdown: 'special',
    badgeClass: 'bg-[#EDE9FE] text-[#5B21B6] border-[#DDD6FE] hover:bg-[#DDD6FE]',
  },
  // { label: 'Coupons', href: '/coupons' },
  {
    label: 'Orders',
    href: '/orders',
    dropdown: 'orders',
    badgeClass: 'bg-[#E0F2FE] text-[#075985] border-[#BAE6FD] hover:bg-[#BAE6FD]',
  },
  {
    label: 'Buy Again',
    href: '/buy-again',
    dropdown: 'buy-again',
    badgeClass: 'bg-[#D1FAE5] text-[#065F46] border-[#A7F3D0] hover:bg-[#A7F3D0]',
  },
  {
    label: 'Browsing History',
    href: '/browsing-history',
    dropdown: 'history',
    badgeClass: 'bg-[#E0E7FF] text-[#3730A3] border-[#C7D2FE] hover:bg-[#C7D2FE]',
  },
  {
    label: 'Toys & Games',
    href: '/toys-and-games',
    dropdown: 'toys',
    badgeClass: 'bg-[#FCE7F3] text-[#9D174D] border-[#FBCFE8] hover:bg-[#FBCFE8]',
  },
  // {
  //   label: 'Groceries',
  //   href: '/groceries',
  //   dropdown: 'groceries',
  //   badgeClass: 'bg-[#ECFCCB] text-[#3F6212] border-[#D9F99D] hover:bg-[#D9F99D]',
  // },
  {
    label: 'Become a Seller',
    href: '/seller',
    badgeClass: 'bg-[#CCFBF1] text-[#115E59] border-[#99F6E4] hover:bg-[#99F6E4]',
  },
  {
    label: 'Customer Service',
    href: '/customer-service',
    badgeClass: 'bg-[#F1F5F9] text-[#1E293B] border-[#E2E8F0] hover:bg-[#E2E8F0]',
  },
];

export default function TopNavLinks() {
  const [isCategoryDrawerOpen, setIsCategoryDrawerOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<NavDropdownType | null>(null);
  const closeTimerRef = useRef<NodeJS.Timeout | null>(null);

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
    <section className="relative w-full bg-linear-to-r from-[#C2410C] via-[#D94E14] to-[#C2410C] text-white border-b border-[#9A3412]/30 select-none">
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
