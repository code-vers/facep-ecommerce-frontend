'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { FileSpreadsheet, Layers, ShieldAlert } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import AddNewProductFlow from '@/components/dashboard/add-new-product/AddNewProductFlow';
import CsvBulkImportFlow from '@/components/dashboard/add-new-product/csv-import/CsvBulkImportFlow';

export default function AddNewProductPage() {
  const { session, isLoading } = useAuth();
  const [mode, setMode] = useState<'single' | 'csv'>('single');

  if (!isLoading && session?.user?.role === 'ADMIN') {
    return (
      <div className="w-full min-h-screen bg-white flex items-center justify-center p-6">
        <div className="max-w-md w-full border border-[#e5e5e6] rounded-sm p-6 text-center space-y-3">
          <div className="size-12 rounded-full bg-amber-50 text-[#f09000] flex items-center justify-center mx-auto">
            <ShieldAlert size={24} />
          </div>
          <h1 className="text-[18px] font-semibold text-black">Vendor-Only Feature</h1>
          <p className="text-[13px] text-[#686f7d]">
            Only vendor accounts can add new products. Admin accounts monitor and manage catalog
            approvals from Product Management.
          </p>
          <Link
            href="/dashboard/products"
            className="inline-block mt-2 px-4 py-2 rounded-sm bg-[#2b323b] text-white text-[13px] font-medium"
          >
            Go to Product Management
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="w-full min-h-screen bg-white">
      {/* Header & Creation Mode Switcher */}
      <div className="border-b border-[#e5e5e6] bg-[#f9fafb] px-4 py-4 md:px-6 xl:px-11.25 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-[20px] font-semibold text-black">Add New Products</h1>
          <p className="text-[13px] text-[#686f7d]">
            Create a single product step-by-step or bulk import multiple products via CSV.
          </p>
        </div>

        <div className="inline-flex rounded-sm border border-[#e5e5e6] bg-white p-1 self-start sm:self-auto">
          <button
            type="button"
            onClick={() => setMode('single')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-sm text-[13px] font-medium transition-colors cursor-pointer ${
              mode === 'single' ? 'bg-[#f09000] text-white' : 'text-[#42454d] hover:text-black'
            }`}
          >
            <Layers size={15} />
            <span>Single Product</span>
          </button>
          <button
            type="button"
            onClick={() => setMode('csv')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-sm text-[13px] font-medium transition-colors cursor-pointer ${
              mode === 'csv' ? 'bg-[#f09000] text-white' : 'text-[#42454d] hover:text-black'
            }`}
          >
            <FileSpreadsheet size={15} />
            <span>Bulk CSV Import</span>
          </button>
        </div>
      </div>

      {mode === 'single' ? <AddNewProductFlow /> : <CsvBulkImportFlow />}
    </div>
  );
}
