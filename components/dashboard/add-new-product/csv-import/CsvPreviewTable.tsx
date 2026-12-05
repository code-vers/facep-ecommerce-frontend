'use client';

import React, { useState } from 'react';
import Image from 'next/image';
import { AlertCircle, CheckCircle2, Download, Layers, Package } from 'lucide-react';
import type { BulkImportPreviewResult } from '@/lib/api/product';
import { formatPriceCurrency, formatProductImageUrl } from '@/hooks/api/useProduct';
import { downloadFailedRowsCsv } from './csvTemplates';

interface CsvPreviewTableProps {
  preview: BulkImportPreviewResult;
}

export default function CsvPreviewTable({ preview }: CsvPreviewTableProps) {
  const [filter, setFilter] = useState<'all' | 'valid' | 'errors'>(
    preview.errors.length > 0 && preview.validProducts.length === 0 ? 'errors' : 'all',
  );

  const { summary, validProducts, errors } = preview;

  const showValid = filter === 'all' || filter === 'valid';
  const showErrors = filter === 'all' || filter === 'errors';

  return (
    <div className="border border-[#e5e5e6] rounded-sm bg-white p-4 md:p-6 space-y-5 w-full">
      {/* KPI Summary Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <div className="border border-[#e5e5e6] rounded-sm p-3 bg-[#f9fafb]">
          <p className="text-[12px] text-[#686f7d]">CSV Data Rows</p>
          <p className="text-[20px] font-semibold text-black mt-0.5">{summary.totalRows}</p>
        </div>
        <div className="border border-[#e5e5e6] rounded-sm p-3 bg-[#f9fafb]">
          <p className="text-[12px] text-[#686f7d]">Grouped Products</p>
          <p className="text-[20px] font-semibold text-black mt-0.5">{summary.totalProducts}</p>
        </div>
        <div className="border border-emerald-200 rounded-sm p-3 bg-emerald-50/60">
          <p className="text-[12px] text-emerald-700">Ready to Import</p>
          <p className="text-[20px] font-semibold text-emerald-700 mt-0.5">{summary.validCount}</p>
        </div>
        <div
          className={`border rounded-sm p-3 ${
            summary.errorCount > 0
              ? 'border-red-200 bg-red-50/60'
              : 'border-[#e5e5e6] bg-[#f9fafb]'
          }`}
        >
          <p
            className={`text-[12px] ${
              summary.errorCount > 0 ? 'text-red-700' : 'text-[#686f7d]'
            }`}
          >
            Invalid / Blocked
          </p>
          <p
            className={`text-[20px] font-semibold mt-0.5 ${
              summary.errorCount > 0 ? 'text-red-700' : 'text-black'
            }`}
          >
            {summary.errorCount}
          </p>
        </div>
      </div>

      {/* Filter Tabs + Download Failed Rows */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#e5e5e6] pb-3">
        <div className="flex items-center gap-2">
          {(
            [
              { key: 'all', label: `All (${summary.totalProducts})` },
              { key: 'valid', label: `Ready (${summary.validCount})` },
              { key: 'errors', label: `Errors (${summary.errorCount})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setFilter(tab.key)}
              className={`px-3 py-1.5 rounded-sm text-[13px] font-medium transition-colors cursor-pointer ${
                filter === tab.key
                  ? 'bg-[#2b323b] text-white'
                  : 'bg-[#f2f2f3] text-[#42454d] hover:bg-[#e5e5e6]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {errors.length > 0 && (
          <button
            type="button"
            onClick={() => downloadFailedRowsCsv(errors)}
            className="inline-flex items-center gap-1.5 text-[13px] font-medium text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 px-3 py-1.5 rounded-sm cursor-pointer transition-colors"
          >
            <Download size={14} />
            <span>Download Failed Rows (.csv)</span>
          </button>
        )}
      </div>

      {/* Errors Section */}
      {showErrors && errors.length > 0 && (
        <div className="space-y-2.5">
          <h4 className="text-[14px] font-semibold text-red-700 flex items-center gap-1.5">
            <AlertCircle size={16} />
            <span>Validation Errors ({errors.length})</span>
          </h4>
          <div className="border border-red-200 rounded-sm divide-y divide-red-100 bg-red-50/30">
            {errors.map((err, idx) => (
              <div key={`${err.sku}-${idx}`} className="p-3.5 text-[13px] space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="px-2 py-0.5 rounded bg-red-100 text-red-800 font-semibold text-[12px]">
                    Row {err.rowNumbers.join(', ')}
                  </span>
                  {err.sku && (
                    <span className="font-mono text-[12px] text-black bg-white px-2 py-0.5 border border-[#e5e5e6] rounded">
                      SKU: {err.sku}
                    </span>
                  )}
                  {err.name && <span className="font-medium text-black">{err.name}</span>}
                </div>
                <ul className="list-disc pl-5 space-y-0.5 text-red-700 text-[12px]">
                  {err.fieldErrors.map((fe, i) => (
                    <li key={i}>
                      <span className="font-semibold">{fe.field}:</span> {fe.message}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Valid Products Table */}
      {showValid && validProducts.length > 0 && (
        <div className="space-y-2.5">
          <h4 className="text-[14px] font-semibold text-emerald-700 flex items-center gap-1.5">
            <CheckCircle2 size={16} />
            <span>Ready to Import ({validProducts.length})</span>
          </h4>
          <div className="overflow-x-auto border border-[#e5e5e6] rounded-sm">
            <table className="w-full text-left border-collapse min-w-190">
              <thead>
                <tr className="bg-[#f2f2f3] border-b border-[#e5e5e6] text-[12px] font-semibold text-black">
                  <th className="py-2.5 px-3">Row(s)</th>
                  <th className="py-2.5 px-3">Product</th>
                  <th className="py-2.5 px-3">SKU</th>
                  <th className="py-2.5 px-3">Category</th>
                  <th className="py-2.5 px-3">Base Price</th>
                  <th className="py-2.5 px-3">Stock</th>
                  <th className="py-2.5 px-3">Variants</th>
                  <th className="py-2.5 px-3">Shipping</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e5e5e6] text-[13px]">
                {validProducts.map((item) => (
                  <tr key={item.sku} className="hover:bg-[#f9fafb]">
                    <td className="py-2.5 px-3 text-[12px] text-[#686f7d] font-mono">
                      {item.rowNumbers.join(', ')}
                    </td>
                    <td className="py-2.5 px-3">
                      <div className="flex items-center gap-2.5">
                        <div className="relative size-10 rounded-sm border border-[#e5e5e6] bg-gray-50 overflow-hidden shrink-0">
                          <Image
                            src={formatProductImageUrl(item.thumbnail)}
                            alt={item.name}
                            fill
                            unoptimized
                            className="object-cover"
                          />
                        </div>
                        <span className="font-medium text-black line-clamp-2 max-w-60">
                          {item.name}
                        </span>
                      </div>
                    </td>
                    <td className="py-2.5 px-3 font-mono text-[12px] text-[#42454d]">
                      {item.sku}
                    </td>
                    <td className="py-2.5 px-3 text-[12px] text-[#42454d]">
                      <span>{item.categoryName}</span>
                      {item.subcategoryName && (
                        <span className="text-[#848995]"> / {item.subcategoryName}</span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 font-medium text-black">
                      {formatPriceCurrency(item.basePrice)}
                    </td>
                    <td className="py-2.5 px-3 text-[#42454d]">{item.stockQuantity}</td>
                    <td className="py-2.5 px-3">
                      {item.hasVariants ? (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-amber-50 text-amber-800 border border-amber-200 text-[11px] font-medium">
                          <Layers size={11} />
                          {item.variantCount} variants
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-gray-100 text-[#42454d] text-[11px]">
                          <Package size={11} />
                          Simple
                        </span>
                      )}
                    </td>
                    <td className="py-2.5 px-3 text-[12px] text-[#42454d]">
                      {item.shippingFeeType}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
