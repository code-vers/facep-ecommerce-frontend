'use client';

import Link from 'next/link';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import HeroCardsManager from '@/components/dashboard/hero-cards/HeroCardsManager';

export default function HeroCardsDashboardPage() {
  const { session, isLoading } = useAuth();

  if (!isLoading && session?.user?.role !== 'ADMIN') {
    return (
      <div className="w-full min-h-screen bg-white flex items-center justify-center p-6">
        <div className="max-w-md w-full border border-[#E5E5E6] rounded-sm p-6 text-center space-y-3">
          <div className="size-12 rounded-full bg-amber-50 text-[#F09000] flex items-center justify-center mx-auto">
            <ShieldAlert size={24} />
          </div>
          <h1 className="text-[18px] font-semibold text-black">Admin Access Required</h1>
          <p className="text-[13px] text-[#686F7D]">
            Only administrators can manage homepage hero cards.
          </p>
          <Link
            href="/dashboard"
            className="inline-block mt-2 px-4 py-2 rounded-sm bg-[#2b323b] text-white text-[13px] font-medium"
          >
            Back to Dashboard
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 items-start px-4 py-6 sm:px-6 md:px-8 2xl:px-11.25 2xl:py-9 w-full min-h-screen bg-white">
      <HeroCardsManager />
    </div>
  );
}
