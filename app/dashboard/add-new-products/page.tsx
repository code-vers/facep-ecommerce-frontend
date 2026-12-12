'use client';

import React, { useState } from 'react';
import { FileSpreadsheet, Layers } from 'lucide-react';
import AddNewProductFlow from '@/components/dashboard/add-new-product/AddNewProductFlow';
import CsvBulkImportFlow from '@/components/dashboard/add-new-product/csv-import/CsvBulkImportFlow';

export default function AddNewProductPage() {
  const [mode, setMode] = useState<'single' | 'csv'>('single');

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
