'use client';

import React, { useRef, useState } from 'react';
import Link from 'next/link';
import {
  BookOpen,
  CheckCircle2,
  Download,
  FileSpreadsheet,
  RefreshCw,
  Upload,
} from 'lucide-react';
import { toast } from 'sonner';
import type { AxiosError } from 'axios';
import {
  useBulkImportReference,
  useCommitBulkProductCsv,
  usePreviewBulkProductCsv,
} from '@/hooks/api/useProduct';
import type { BulkImportCommitResult, BulkImportPreviewResult } from '@/lib/api/product';
import BulkImageUploader from './BulkImageUploader';
import CatalogReferenceModal from './CatalogReferenceModal';
import CsvPreviewTable from './CsvPreviewTable';
import { downloadFailedRowsCsv, downloadProductCsvTemplate } from './csvTemplates';

export default function CsvBulkImportFlow() {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imageMap, setImageMap] = useState<Record<string, string>>({});
  const [skipInvalidRows, setSkipInvalidRows] = useState(true);
  const [isReferenceOpen, setIsReferenceOpen] = useState(false);

  const [previewResult, setPreviewResult] = useState<BulkImportPreviewResult | null>(null);
  const [commitResult, setCommitResult] = useState<BulkImportCommitResult | null>(null);
  const [errorMessage, setErrorMessage] = useState('');

  const { data: reference, isLoading: isReferenceLoading } = useBulkImportReference(true);
  const previewMutation = usePreviewBulkProductCsv();
  const commitMutation = useCommitBulkProductCsv();

  const runPreview = async (file: File, nextImageMap: Record<string, string> = imageMap) => {
    setErrorMessage('');
    setCommitResult(null);
    try {
      const res = await previewMutation.mutateAsync({ file, imageMap: nextImageMap });
      setPreviewResult(res);
    } catch (err) {
      const axiosErr = err as AxiosError<{ message?: string }>;
      const msg = axiosErr.response?.data?.message || 'Failed to parse CSV file.';
      setPreviewResult(null);
      setErrorMessage(msg);
      toast.error(msg);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.name.toLowerCase().endsWith('.csv')) {
      toast.error('Please select a valid .csv file.');
      return;
    }
    setSelectedFile(file);
    runPreview(file);
  };

  const handleImageMapChange = (nextMap: Record<string, string>) => {
    setImageMap(nextMap);
    if (selectedFile) {
      runPreview(selectedFile, nextMap);
    }
  };

  const handleCommitImport = async () => {
    if (!selectedFile) return;
    setErrorMessage('');
    try {
      const result = await commitMutation.mutateAsync({
        file: selectedFile,
        imageMap,
        skipInvalidRows,
      });
      setCommitResult(result);
      toast.success(`Successfully added ${result.summary.createdCount} product(s)!`);
    } catch (err) {
      const axiosErr = err as AxiosError<{ message?: string }>;
      const msg = axiosErr.response?.data?.message || 'Bulk import failed.';
      setErrorMessage(msg);
      toast.error(msg);
    }
  };

  const handleReset = () => {
    setSelectedFile(null);
    setPreviewResult(null);
    setCommitResult(null);
    setErrorMessage('');
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="flex flex-col gap-6 p-4 md:px-6 xl:px-11.25 xl:py-8 w-full bg-white">
      {/* ── Step 1: CSV Templates & Format Guide ── */}
      <div className="border border-[#e5e5e6] rounded-sm p-4 md:p-6 space-y-4">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="text-[20px] font-semibold text-black">
              1. Prepare Your Product Spreadsheet
            </h2>
            <p className="text-[13px] text-[#686f7d] mt-1">
              Download a template, paste your <code className="bg-gray-100 px-1 rounded">https://</code> image links, and save as CSV.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <button
              type="button"
              onClick={() => downloadProductCsvTemplate('quick', reference)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm bg-[#2b323b] hover:bg-black text-white text-[13px] font-medium cursor-pointer transition-colors"
            >
              <Download size={15} />
              <span>Quick Start CSV</span>
            </button>
            <button
              type="button"
              onClick={() => downloadProductCsvTemplate('full', reference)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm border border-[#e5e5e6] bg-white hover:bg-[#f9fafb] text-black text-[13px] font-medium cursor-pointer transition-colors"
            >
              <FileSpreadsheet size={15} />
              <span>Full Schema CSV (All Fields)</span>
            </button>
            <button
              type="button"
              onClick={() => setIsReferenceOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm border border-[#165dd0]/30 bg-blue-50/50 hover:bg-blue-50 text-[#165dd0] text-[13px] font-medium cursor-pointer transition-colors"
            >
              <BookOpen size={15} />
              <span>Category &amp; Shipping Names</span>
            </button>
          </div>
        </div>

        {/* Concise Formatting Rules */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3 pt-2 border-t border-[#e5e5e6] text-[12px] text-[#42454d]">
          <div className="bg-[#f9fafb] border border-[#e5e5e6] rounded-sm p-3">
            <p className="font-semibold text-black mb-1">HTTPS Image Links</p>
            <p>
              Paste direct <code className="bg-white px-1 rounded border border-[#e5e5e6]">https://...</code> URLs in <span className="font-medium">thumbnail</span>, <span className="font-medium">previewImages</span> (separated by <code className="bg-white px-1 rounded">|</code>), and <span className="font-medium">variantImage</span>.
            </p>
          </div>
          <div className="bg-[#f9fafb] border border-[#e5e5e6] rounded-sm p-3">
            <p className="font-semibold text-black mb-1">Multiple Variants</p>
            <p>
              Repeat the same parent <span className="font-medium">sku</span> across rows and fill <span className="font-medium">variantSku</span>, <span className="font-medium">variantColor</span>, <span className="font-medium">variantSize</span>, <span className="font-medium">variantPrice</span>, &amp; <span className="font-medium">variantStock</span>.
            </p>
          </div>
          <div className="bg-[#f9fafb] border border-[#e5e5e6] rounded-sm p-3">
            <p className="font-semibold text-black mb-1">Specs, Colors &amp; Duplicate SKUs</p>
            <p>
              Use <code className="bg-white px-1 rounded">Name: Value | Name2: Value2</code> for specifications and hex codes (<code className="bg-white px-1 rounded">#000000</code>) for colors. Existing SKUs are safely rejected.
            </p>
          </div>
        </div>
      </div>

      {/* ── Step 2: Optional Local Images + CSV File Upload ── */}
      <div className="border border-[#e5e5e6] rounded-sm p-4 md:p-6 space-y-4">
        <h2 className="text-[20px] font-semibold text-black">2. Upload &amp; Validate CSV</h2>

        <BulkImageUploader imageMap={imageMap} onImageMapChange={handleImageMapChange} />

        <input
          ref={fileInputRef}
          type="file"
          accept=".csv,text/csv"
          className="hidden"
          onChange={handleFileChange}
        />

        <div
          onClick={() => !previewMutation.isPending && fileInputRef.current?.click()}
          className="border-2 border-dashed border-[#c7c9ce] hover:border-[#f09000] rounded-sm px-6 py-8 flex flex-col items-center justify-center gap-2 bg-[#f9fafb] hover:bg-amber-50/20 transition-colors cursor-pointer text-center"
        >
          <div className="size-11 rounded-full bg-white border border-[#e5e5e6] flex items-center justify-center">
            <Upload size={20} className="text-[#f09000]" />
          </div>
          {selectedFile ? (
            <>
              <p className="text-[14px] font-semibold text-black">{selectedFile.name}</p>
              <p className="text-[12px] text-[#686f7d]">
                {(selectedFile.size / 1024).toFixed(1)} KB • Click to upload a different CSV file
              </p>
            </>
          ) : (
            <>
              <p className="text-[14px] font-semibold text-black">
                {previewMutation.isPending
                  ? 'Parsing & validating CSV...'
                  : 'Click to upload your .csv file (Max 5MB, 1,000 rows)'}
              </p>
              <p className="text-[12px] text-[#686f7d]">
                All rows are validated in a dry-run preview before anything is saved.
              </p>
            </>
          )}
        </div>

        {selectedFile && !commitResult && (
          <div className="flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={handleReset}
              className="text-[13px] text-[#686f7d] hover:text-black cursor-pointer"
            >
              Clear selection
            </button>
            <button
              type="button"
              onClick={() => runPreview(selectedFile)}
              disabled={previewMutation.isPending}
              className="inline-flex items-center gap-1.5 text-[13px] font-medium text-[#165dd0] hover:underline cursor-pointer disabled:opacity-50"
            >
              <RefreshCw size={13} className={previewMutation.isPending ? 'animate-spin' : ''} />
              <span>Re-validate CSV</span>
            </button>
          </div>
        )}

        {errorMessage && (
          <div className="p-3 bg-red-50 text-red-700 border border-red-200 rounded-sm text-[13px]">
            {errorMessage}
          </div>
        )}
      </div>

      {/* ── Step 3: Dry-Run Preview & Confirm Import ── */}
      {previewResult && !commitResult && (
        <div className="space-y-4">
          <CsvPreviewTable preview={previewResult} />

          <div className="border border-[#e5e5e6] rounded-sm bg-[#f9fafb] p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <label className="flex items-center gap-2.5 text-[13px] text-[#42454d] cursor-pointer select-none">
              <input
                type="checkbox"
                checked={skipInvalidRows}
                onChange={(e) => setSkipInvalidRows(e.target.checked)}
                className="w-4 h-4 accent-[#f09000]"
              />
              <span>
                Skip invalid rows and import only the{' '}
                <strong className="text-black">{previewResult.summary.validCount}</strong> valid
                product(s)
              </span>
            </label>

            <button
              type="button"
              onClick={handleCommitImport}
              disabled={
                commitMutation.isPending ||
                previewResult.summary.validCount === 0 ||
                (!skipInvalidRows && previewResult.summary.errorCount > 0)
              }
              className="px-6 py-2.5 rounded-sm bg-[#f09000] hover:bg-[#d98200] text-white font-semibold text-[14px] transition-colors cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {commitMutation.isPending
                ? 'Importing Products...'
                : `Import ${previewResult.summary.validCount} Product${
                    previewResult.summary.validCount === 1 ? '' : 's'
                  }`}
            </button>
          </div>
        </div>
      )}

      {/* ── Completion Receipt ── */}
      {commitResult && (
        <div className="border border-emerald-200 rounded-sm bg-emerald-50/40 p-6 space-y-4">
          <div className="flex items-start gap-3">
            <CheckCircle2 size={24} className="text-emerald-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-[18px] font-semibold text-black">
                Bulk Import Completed ({commitResult.summary.createdCount} Product
                {commitResult.summary.createdCount === 1 ? '' : 's'} Added)
              </h3>
              <p className="text-[13px] text-[#42454d] mt-1">
                Skipped / Failed rows: {commitResult.errors.length}. Newly added products are now
                visible in Product Management.
              </p>
            </div>
          </div>

          {commitResult.createdProducts.length > 0 && (
            <div className="bg-white border border-[#e5e5e6] rounded-sm p-3 max-h-56 overflow-y-auto divide-y divide-[#e5e5e6] text-[13px]">
              {commitResult.createdProducts.map((p) => (
                <div key={p.id} className="py-2 flex items-center justify-between gap-3">
                  <div>
                    <span className="font-medium text-black">{p.name}</span>
                    <span className="ml-2 font-mono text-[12px] text-[#686f7d]">{p.sku}</span>
                  </div>
                  <Link
                    href={`/products/${p.slug}`}
                    className="text-[12px] font-medium text-[#165dd0] hover:underline shrink-0"
                  >
                    View Product →
                  </Link>
                </div>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href="/dashboard/products"
              className="px-4 py-2 rounded-sm bg-[#f09000] hover:bg-[#d98200] text-white text-[13px] font-semibold"
            >
              Go to Product Management
            </Link>
            {commitResult.errors.length > 0 && (
              <button
                type="button"
                onClick={() => downloadFailedRowsCsv(commitResult.errors)}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-sm border border-red-200 bg-red-50 text-red-700 text-[13px] font-medium cursor-pointer"
              >
                <Download size={14} />
                <span>Download Failed Rows (.csv)</span>
              </button>
            )}
            <button
              type="button"
              onClick={handleReset}
              className="px-4 py-2 rounded-sm border border-[#e5e5e6] bg-white text-black text-[13px] font-medium hover:bg-gray-50 cursor-pointer"
            >
              Import Another CSV
            </button>
          </div>
        </div>
      )}

      <CatalogReferenceModal
        isOpen={isReferenceOpen}
        onClose={() => setIsReferenceOpen(false)}
        reference={reference}
        isLoading={isReferenceLoading}
      />
    </div>
  );
}
