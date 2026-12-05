'use client';

import React, { useRef, useState } from 'react';
import imageCompression from 'browser-image-compression';
import { CheckCircle2, ChevronDown, ImageUp, Trash2 } from 'lucide-react';
import { uploadBulkProductImages } from '@/lib/api/product';
import { toast } from 'sonner';

interface BulkImageUploaderProps {
  imageMap: Record<string, string>;
  onImageMapChange: (nextMap: Record<string, string>) => void;
}

export default function BulkImageUploader({
  imageMap,
  onImageMapChange,
}: BulkImageUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isExpanded, setIsExpanded] = useState(false);
  const [isUploading, setIsUploading] = useState(false);

  const uploadedEntries = Object.entries(imageMap);

  const handleFilesSelected = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files ? Array.from(e.target.files) : [];
    if (!files.length) return;

    setIsUploading(true);
    const nextMap: Record<string, string> = { ...imageMap };
    const options = { maxSizeMB: 1, maxWidthOrHeight: 1920, useWebWorker: true };

    try {
      // Compress and upload in chunks of 10 files to respect Multer limits cleanly
      for (let i = 0; i < files.length; i += 10) {
        const chunk = files.slice(i, i + 10);
        const compressedFiles = await Promise.all(
          chunk.map(async (originalFile) => {
            const blob = await imageCompression(originalFile, options);
            return new File([blob], originalFile.name, { type: blob.type || originalFile.type });
          }),
        );
        const uploaded = await uploadBulkProductImages(compressedFiles);
        for (const item of uploaded) {
          nextMap[item.originalName] = item.url;
        }
      }
      onImageMapChange(nextMap);
      toast.success(`Uploaded ${files.length} image(s) and mapped filenames.`);
    } catch {
      toast.error('Failed to upload one or more images.');
    } finally {
      setIsUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const removeMappedFile = (filename: string) => {
    const nextMap = { ...imageMap };
    delete nextMap[filename];
    onImageMapChange(nextMap);
  };

  return (
    <div className="border border-[#e5e5e6] rounded-sm bg-white w-full">
      <button
        type="button"
        onClick={() => setIsExpanded((prev) => !prev)}
        className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-[#f9fafb] transition-colors cursor-pointer"
      >
        <div className="flex items-center gap-2.5">
          <ImageUp size={18} className="text-[#686f7d] shrink-0" />
          <div>
            <p className="text-[14px] font-semibold text-black">
              Optional: Pre-Upload Local Image Files{' '}
              {uploadedEntries.length > 0 && (
                <span className="ml-1.5 text-[12px] font-medium px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700">
                  {uploadedEntries.length} mapped
                </span>
              )}
            </p>
            <p className="text-[12px] text-[#686f7d]">
              Using <code className="bg-gray-100 px-1 rounded">https://...</code> links directly in
              your CSV? Skip this step. Expand only if uploading local files by filename.
            </p>
          </div>
        </div>
        <ChevronDown
          size={18}
          className={`text-[#686f7d] transition-transform ${isExpanded ? 'rotate-180' : ''}`}
        />
      </button>

      {isExpanded && (
        <div className="p-4 pt-2 border-t border-[#e5e5e6] space-y-3">
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            multiple
            className="hidden"
            onChange={handleFilesSelected}
          />
          <div
            onClick={() => !isUploading && inputRef.current?.click()}
            className="border border-dashed border-[#c7c9ce] rounded-sm p-5 flex flex-col items-center justify-center gap-2 bg-[#f9fafb] hover:bg-gray-100 transition cursor-pointer"
          >
            <ImageUp size={22} className="text-[#686f7d]" />
            <p className="text-[13px] font-medium text-black">
              {isUploading
                ? 'Compressing & uploading images...'
                : 'Click to select multiple product images'}
            </p>
            <p className="text-[12px] text-[#686f7d]">
              After uploading, reference the exact filename (e.g.{' '}
              <code className="bg-white px-1 border border-[#e5e5e6] rounded">shoe-1.jpg</code>) in
              your CSV thumbnail/previewImages columns.
            </p>
          </div>

          {uploadedEntries.length > 0 && (
            <div className="space-y-1.5">
              <div className="flex items-center justify-between text-[12px] text-[#686f7d]">
                <span>Mapped filenames ({uploadedEntries.length})</span>
                <button
                  type="button"
                  onClick={() => onImageMapChange({})}
                  className="text-red-600 hover:underline cursor-pointer"
                >
                  Clear all
                </button>
              </div>
              <div className="flex flex-wrap gap-2 max-h-36 overflow-y-auto">
                {uploadedEntries.map(([name]) => (
                  <div
                    key={name}
                    className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-sm bg-[#f2f2f3] border border-[#e5e5e6] text-[12px] text-black"
                  >
                    <CheckCircle2 size={13} className="text-emerald-600 shrink-0" />
                    <span className="max-w-45 truncate" title={name}>
                      {name}
                    </span>
                    <button
                      type="button"
                      onClick={() => removeMappedFile(name)}
                      className="text-[#686f7d] hover:text-red-600 cursor-pointer"
                      aria-label={`Remove ${name}`}
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
