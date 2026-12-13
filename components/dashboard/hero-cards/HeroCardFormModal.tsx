'use client';

import React, { useRef, useState } from 'react';
import imageCompression from 'browser-image-compression';
import { Film, ImageUp, Palette, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';
import { apiClient } from '@/lib/api/axios';
import { useCategories } from '@/hooks/api/useCategory';
import { useCreateHeroCard, useUpdateHeroCard } from '@/hooks/api/useHeroCard';
import type { HeroCard } from '@/lib/api/heroCard';
import HeroCardVisual, { isHeroVideoUrl } from './HeroCardVisual';

const VIDEO_EXT_REGEX = /\.(mp4|webm|mov|m4v|ogv|ogg)$/i;
const MAX_VIDEO_BYTES = 100 * 1024 * 1024; // 100MB
const isVideoFile = (file: File) =>
  file.type.startsWith('video/') || VIDEO_EXT_REGEX.test(file.name);

const PRESET_COLORS = [
  '#111827',
  '#1E3A8A',
  '#065F46',
  '#7C2D12',
  '#581C87',
  '#9F1239',
  '#B45309',
  '#DEC33A',
  '#F3F4F6',
];

interface HeroCardFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  editingCard: HeroCard | null;
  defaultSortOrder: number;
}

export default function HeroCardFormModal({
  isOpen,
  onClose,
  editingCard,
  defaultSortOrder,
}: HeroCardFormModalProps) {
  if (!isOpen) return null;

  return (
    <HeroCardFormContent
      key={editingCard?.id ?? 'new'}
      onClose={onClose}
      editingCard={editingCard}
      defaultSortOrder={defaultSortOrder}
    />
  );
}

interface HeroCardFormContentProps {
  onClose: () => void;
  editingCard: HeroCard | null;
  defaultSortOrder: number;
}

function HeroCardFormContent({
  onClose,
  editingCard,
  defaultSortOrder,
}: HeroCardFormContentProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [title, setTitle] = useState(editingCard?.title ?? '');
  const [subtitle, setSubtitle] = useState(editingCard?.subtitle ?? '');
  const [visualType, setVisualType] = useState<'media' | 'color'>(
    editingCard ? (editingCard.imageUrl ? 'media' : 'color') : 'media'
  );
  const [imageUrl, setImageUrl] = useState(editingCard?.imageUrl ?? '');
  const [backgroundColor, setBackgroundColor] = useState(
    editingCard?.backgroundColor ?? '#1E3A8A'
  );
  const [textColor, setTextColor] = useState(editingCard?.textColor ?? '#FFFFFF');
  const [categoryId, setCategoryId] = useState(editingCard?.categoryId ?? '');
  const [sortOrder, setSortOrder] = useState(editingCard?.sortOrder ?? defaultSortOrder);
  const [isActive, setIsActive] = useState(editingCard?.isActive ?? true);
  const [isUploading, setIsUploading] = useState(false);

  const { data: categoriesData } = useCategories(1, 100);
  const categories = categoriesData?.data || [];
  const effectiveCategoryId = categoryId || categories[0]?.id || '';

  const createMutation = useCreateHeroCard();
  const updateMutation = useUpdateHeroCard();

  const handleMediaUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const isVideo = isVideoFile(file);
    if (isVideo && file.size > MAX_VIDEO_BYTES) {
      toast.error(`"${file.name}" exceeds the 100MB video size limit.`);
      e.target.value = '';
      return;
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      if (isVideo) {
        formData.append('files', file, file.name);
      } else {
        const compressed = await imageCompression(file, {
          maxSizeMB: 1,
          maxWidthOrHeight: 1600,
          useWebWorker: true,
        });
        formData.append('files', compressed, file.name);
      }
      const res = await apiClient.post('/uploads?folder=hero-cards', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
      const urls: string[] = res.data?.data || [];
      if (urls[0]) {
        setImageUrl(urls[0]);
        setVisualType('media');
        toast.success(isVideo ? 'Hero card video uploaded.' : 'Hero card image uploaded.');
      }
    } catch {
      toast.error(isVideo ? 'Failed to upload video.' : 'Failed to upload image.');
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!title.trim()) {
      toast.error('Please enter a card title.');
      return;
    }
    if (!effectiveCategoryId) {
      toast.error('Please select a redirect category.');
      return;
    }
    if (visualType === 'media' && !imageUrl.trim()) {
      toast.error('Please upload an image/video or switch to Background Color.');
      return;
    }

    const payload = {
      title: title.trim(),
      subtitle: subtitle.trim() || null,
      imageUrl: visualType === 'media' ? imageUrl.trim() : null,
      backgroundColor: visualType === 'color' ? backgroundColor : null,
      textColor: visualType === 'color' ? textColor : '#FFFFFF',
      categoryId: effectiveCategoryId,
      sortOrder: Number.isFinite(sortOrder) ? sortOrder : 0,
      isActive,
    };

    try {
      if (editingCard) {
        await updateMutation.mutateAsync({ id: editingCard.id, ...payload });
        toast.success('Hero card updated successfully.');
      } else {
        await createMutation.mutateAsync(payload);
        toast.success('Hero card added successfully.');
      }
      onClose();
    } catch (err: unknown) {
      const message =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        'Failed to save hero card.';
      toast.error(message);
    }
  };

  const isSaving = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
      <div className="bg-white rounded-sm border border-[#E5E5E6] shadow-2xl w-full max-w-4xl max-h-[90vh] flex flex-col overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E5E5E6]">
          <div>
            <h2 className="text-[18px] font-semibold text-black">
              {editingCard ? 'Edit Hero Card' : 'Add New Hero Card'}
            </h2>
            <p className="text-[12px] text-[#686F7D]">
              Configure card text, visual style (image, video, or color), and category destination.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-sm text-[#686F7D] hover:text-black hover:bg-gray-100 cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {/* Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Left Form Column */}
            <div className="lg:col-span-7 space-y-4">
              {/* Title */}
              <div className="space-y-1.5">
                <label className="block text-[13px] font-medium text-black">
                  Card Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Modern Lighting Collection"
                  maxLength={120}
                  className="w-full border border-[#E5E5E6] rounded-sm px-3 py-2 text-[14px] text-black outline-none focus:border-[#F09000]"
                />
              </div>

              {/* Subtitle */}
              <div className="space-y-1.5">
                <label className="block text-[13px] font-medium text-black">
                  Subtitle <span className="text-[#848995] font-normal">(Optional)</span>
                </label>
                <input
                  type="text"
                  value={subtitle}
                  onChange={(e) => setSubtitle(e.target.value)}
                  placeholder="e.g. Up to 30% off warm LED & designer fixtures"
                  maxLength={200}
                  className="w-full border border-[#E5E5E6] rounded-sm px-3 py-2 text-[14px] text-black outline-none focus:border-[#F09000]"
                />
              </div>

              {/* Redirect Category */}
              <div className="space-y-1.5">
                <label className="block text-[13px] font-medium text-black">
                  Redirect Category <span className="text-red-500">*</span>
                </label>
                <select
                  value={effectiveCategoryId}
                  onChange={(e) => setCategoryId(e.target.value)}
                  className="w-full border border-[#E5E5E6] rounded-sm px-3 py-2 text-[14px] text-black bg-white outline-none focus:border-[#F09000]"
                >
                  <option value="" disabled>
                    Select a category
                  </option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Card Background Style Switch */}
              <div className="space-y-2.5 pt-1">
                <label className="block text-[13px] font-medium text-black">
                  Card Appearance
                </label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setVisualType('media')}
                    className={`flex items-center justify-center gap-2 py-2 px-3 rounded-sm border text-[13px] font-medium cursor-pointer transition-colors ${
                      visualType === 'media'
                        ? 'border-[#F09000] bg-amber-50 text-black'
                        : 'border-[#E5E5E6] bg-white text-[#42454D] hover:bg-gray-50'
                    }`}
                  >
                    <ImageUp size={15} />
                    <span>Image or Video</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setVisualType('color')}
                    className={`flex items-center justify-center gap-2 py-2 px-3 rounded-sm border text-[13px] font-medium cursor-pointer transition-colors ${
                      visualType === 'color'
                        ? 'border-[#F09000] bg-amber-50 text-black'
                        : 'border-[#E5E5E6] bg-white text-[#42454D] hover:bg-gray-50'
                    }`}
                  >
                    <Palette size={15} />
                    <span>Background Color</span>
                  </button>
                </div>

                {visualType === 'media' ? (
                  <div className="border border-dashed border-[#C7C9CE] rounded-sm p-4 bg-[#F9FAFB] space-y-2">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*,video/mp4,video/webm,video/quicktime,video/*"
                      className="hidden"
                      onChange={handleMediaUpload}
                    />
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        disabled={isUploading}
                        className="inline-flex items-center gap-2 px-3.5 py-2 rounded-sm bg-white border border-[#E5E5E6] text-[13px] font-medium text-black hover:bg-gray-100 cursor-pointer disabled:opacity-50"
                      >
                        {isHeroVideoUrl(imageUrl) ? <Film size={15} /> : <ImageUp size={15} />}
                        <span>
                          {isUploading
                            ? 'Uploading...'
                            : imageUrl
                              ? 'Change Image / Video'
                              : 'Choose Image or Video'}
                        </span>
                      </button>
                      {imageUrl && (
                        <button
                          type="button"
                          onClick={() => setImageUrl('')}
                          className="inline-flex items-center gap-1 text-[12px] text-red-600 hover:underline cursor-pointer"
                        >
                          <Trash2 size={13} />
                          <span>Remove</span>
                        </button>
                      )}
                    </div>
                    <p className="text-[11px] text-[#686F7D]">
                      Supports portrait images (recommended 3:5, 600×1000px) or looping videos (MP4, WebM, MOV up to 100MB). Videos autoplay continuously.
                    </p>
                  </div>
                ) : (
                  <div className="border border-[#E5E5E6] rounded-sm p-4 bg-[#F9FAFB] space-y-3">
                    <div className="flex flex-wrap items-center gap-2">
                      {PRESET_COLORS.map((hex) => (
                        <button
                          key={hex}
                          type="button"
                          onClick={() => {
                            setBackgroundColor(hex);
                            setTextColor(
                              hex.toLowerCase() === '#f3f4f6' || hex.toLowerCase() === '#dec33a'
                                ? '#111827'
                                : '#FFFFFF',
                            );
                          }}
                          className={`size-7 rounded-full border cursor-pointer transition-transform ${
                            backgroundColor.toLowerCase() === hex.toLowerCase()
                              ? 'ring-2 ring-[#F09000] ring-offset-2 scale-110'
                              : 'border-gray-300'
                          }`}
                          style={{ backgroundColor: hex }}
                          title={hex}
                        />
                      ))}
                    </div>

                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <div className="flex items-center gap-2">
                        <input
                          type="color"
                          value={backgroundColor}
                          onChange={(e) => setBackgroundColor(e.target.value)}
                          className="w-8 h-8 cursor-pointer border-0 bg-transparent p-0"
                        />
                        <input
                          type="text"
                          value={backgroundColor}
                          onChange={(e) => setBackgroundColor(e.target.value)}
                          className="w-24 border border-[#E5E5E6] bg-white rounded-sm px-2 py-1 text-[13px] font-mono outline-none"
                        />
                      </div>

                      <div className="flex items-center gap-1.5 text-[12px]">
                        <span className="text-[#686F7D]">Text:</span>
                        <button
                          type="button"
                          onClick={() => setTextColor('#FFFFFF')}
                          className={`px-2.5 py-1 rounded-sm border cursor-pointer ${
                            textColor === '#FFFFFF'
                              ? 'bg-[#2b323b] text-white border-[#2b323b]'
                              : 'bg-white text-black border-[#E5E5E6]'
                          }`}
                        >
                          White
                        </button>
                        <button
                          type="button"
                          onClick={() => setTextColor('#111827')}
                          className={`px-2.5 py-1 rounded-sm border cursor-pointer ${
                            textColor === '#111827'
                              ? 'bg-[#2b323b] text-white border-[#2b323b]'
                              : 'bg-white text-black border-[#E5E5E6]'
                          }`}
                        >
                          Dark
                        </button>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* Sort Order & Active Status */}
              <div className="grid grid-cols-2 gap-4 pt-1">
                <div className="space-y-1.5">
                  <label className="block text-[13px] font-medium text-black">Display Order</label>
                  <input
                    type="number"
                    min={0}
                    value={sortOrder}
                    onChange={(e) => setSortOrder(Math.max(0, Number(e.target.value) || 0))}
                    className="w-full border border-[#E5E5E6] rounded-sm px-3 py-2 text-[14px] text-black outline-none focus:border-[#F09000]"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="block text-[13px] font-medium text-black">Visibility</label>
                  <label className="flex items-center gap-2.5 border border-[#E5E5E6] rounded-sm px-3 py-2 cursor-pointer select-none">
                    <input
                      type="checkbox"
                      checked={isActive}
                      onChange={(e) => setIsActive(e.target.checked)}
                      className="w-4 h-4 accent-[#F09000]"
                    />
                    <span className="text-[13px] text-black">Active on Homepage</span>
                  </label>
                </div>
              </div>
            </div>

            {/* Right Live Card Preview Column */}
            <div className="lg:col-span-5 flex flex-col items-center bg-[#F9FAFB] border border-[#E5E5E6] rounded-sm p-4">
              <p className="text-[12px] font-semibold uppercase tracking-wider text-[#686F7D] mb-3 self-start">
                Live Homepage Preview
              </p>
              <div className="w-60 h-97.5">
                <HeroCardVisual
                  title={title || 'Card Headline'}
                  subtitle={subtitle || 'Optional subtitle text appears here'}
                  imageUrl={visualType === 'media' ? imageUrl : null}
                  backgroundColor={visualType === 'color' ? backgroundColor : null}
                  textColor={textColor}
                />
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 pt-5 mt-5 border-t border-[#E5E5E6]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-sm border border-[#E5E5E6] bg-white text-[13px] font-medium text-[#42454D] hover:bg-gray-50 cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSaving || isUploading}
              className="px-5 py-2 rounded-sm bg-[#F09000] hover:bg-[#d88200] text-white text-[13px] font-semibold cursor-pointer disabled:opacity-50"
            >
              {isSaving ? 'Saving...' : editingCard ? 'Update Card' : 'Create Hero Card'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
