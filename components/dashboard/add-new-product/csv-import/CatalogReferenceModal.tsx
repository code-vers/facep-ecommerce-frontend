'use client';

import React, { useMemo, useState } from 'react';
import { Check, Copy, Search, X } from 'lucide-react';
import type { BulkImportReferenceData } from '@/lib/api/product';

interface CatalogReferenceModalProps {
  isOpen: boolean;
  onClose: () => void;
  reference?: BulkImportReferenceData;
  isLoading: boolean;
}

export default function CatalogReferenceModal({
  isOpen,
  onClose,
  reference,
  isLoading,
}: CatalogReferenceModalProps) {
  const [search, setSearch] = useState('');
  const [copiedValue, setCopiedValue] = useState<string | null>(null);

  const filteredCategories = useMemo(() => {
    const list = reference?.categories || [];
    if (!search.trim()) return list;
    const q = search.trim().toLowerCase();
    return list.filter(
      (cat) =>
        cat.name.toLowerCase().includes(q) ||
        cat.subcategories.some((sub) => sub.name.toLowerCase().includes(q)),
    );
  }, [reference, search]);

  if (!isOpen) return null;

  const copyText = (val: string) => {
    navigator.clipboard.writeText(val);
    setCopiedValue(val);
    setTimeout(() => setCopiedValue(null), 1500);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-sm border border-[#e5e5e6] shadow-2xl w-full max-w-3xl max-h-[85vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-[#e5e5e6]">
          <div>
            <h3 className="text-[18px] font-semibold text-black">
              Valid Category &amp; Shipping Names
            </h3>
            <p className="text-[13px] text-[#686f7d] mt-0.5">
              Click any name to copy it verbatim into your CSV spreadsheet.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-sm text-[#686f7d] hover:text-black hover:bg-gray-100 cursor-pointer"
            aria-label="Close reference modal"
          >
            <X size={18} />
          </button>
        </div>

        {/* Search */}
        <div className="px-5 py-3 border-b border-[#e5e5e6] bg-[#f9fafb]">
          <div className="flex items-center gap-2 bg-white border border-[#e5e5e6] rounded-sm px-3 py-2">
            <Search size={16} className="text-[#848995] shrink-0" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search category or subcategory..."
              className="w-full bg-transparent outline-none text-[13px] text-black placeholder:text-[#848995]"
            />
          </div>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-5 space-y-6">
          {isLoading ? (
            <p className="text-[13px] text-[#686f7d]">Loading active categories &amp; shipping options...</p>
          ) : (
            <>
              {/* Categories & Subcategories */}
              <section>
                <h4 className="text-[14px] font-semibold text-black mb-2.5">
                  Categories &amp; Subcategories ({filteredCategories.length})
                </h4>
                {filteredCategories.length === 0 ? (
                  <p className="text-[13px] text-[#686f7d]">No matching categories found.</p>
                ) : (
                  <div className="space-y-2.5">
                    {filteredCategories.map((cat) => (
                      <div
                        key={cat.id}
                        className="border border-[#e5e5e6] rounded-sm p-3 bg-white"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="font-semibold text-[13px] text-black">{cat.name}</span>
                          <button
                            type="button"
                            onClick={() => copyText(cat.name)}
                            className="inline-flex items-center gap-1 text-[12px] text-[#165dd0] hover:underline cursor-pointer"
                          >
                            {copiedValue === cat.name ? (
                              <>
                                <Check size={12} /> Copied
                              </>
                            ) : (
                              <>
                                <Copy size={12} /> Copy Category
                              </>
                            )}
                          </button>
                        </div>
                        {cat.subcategories.length > 0 && (
                          <div className="flex flex-wrap gap-1.5 mt-2">
                            {cat.subcategories.map((sub) => (
                              <button
                                key={sub.id}
                                type="button"
                                onClick={() => copyText(sub.name)}
                                className="inline-flex items-center gap-1 text-[12px] px-2 py-0.5 rounded-sm bg-[#f2f2f3] hover:bg-[#e5e5e6] text-[#42454d] border border-[#e5e5e6] cursor-pointer"
                                title="Click to copy subcategory name"
                              >
                                <span>{sub.name}</span>
                                {copiedValue === sub.name && (
                                  <Check size={11} className="text-emerald-600" />
                                )}
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* Shipping Zones & Couriers */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-[#e5e5e6]">
                <section>
                  <h4 className="text-[14px] font-semibold text-black mb-2">
                    Shipping Zones ({reference?.shippingZones?.length ?? 0})
                  </h4>
                  <div className="space-y-1.5">
                    {(reference?.shippingZones || []).map((z) => (
                      <div
                        key={z.id}
                        className="flex items-center justify-between border border-[#e5e5e6] rounded-sm px-3 py-2 text-[13px]"
                      >
                        <span className="text-black font-medium">{z.zoneName}</span>
                        <button
                          type="button"
                          onClick={() => copyText(z.zoneName)}
                          className="text-[12px] text-[#165dd0] hover:underline cursor-pointer"
                        >
                          {copiedValue === z.zoneName ? 'Copied' : 'Copy'}
                        </button>
                      </div>
                    ))}
                    {(!reference?.shippingZones || reference.shippingZones.length === 0) && (
                      <p className="text-[12px] text-[#686f7d]">No active shipping zones.</p>
                    )}
                  </div>
                </section>

                <section>
                  <h4 className="text-[14px] font-semibold text-black mb-2">
                    Couriers ({reference?.couriers?.length ?? 0})
                  </h4>
                  <div className="space-y-1.5">
                    {(reference?.couriers || []).map((c) => (
                      <div
                        key={c.id}
                        className="flex items-center justify-between border border-[#e5e5e6] rounded-sm px-3 py-2 text-[13px]"
                      >
                        <span className="text-black font-medium">{c.name}</span>
                        <button
                          type="button"
                          onClick={() => copyText(c.name)}
                          className="text-[12px] text-[#165dd0] hover:underline cursor-pointer"
                        >
                          {copiedValue === c.name ? 'Copied' : 'Copy'}
                        </button>
                      </div>
                    ))}
                    {(!reference?.couriers || reference.couriers.length === 0) && (
                      <p className="text-[12px] text-[#686f7d]">No active couriers.</p>
                    )}
                  </div>
                </section>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
