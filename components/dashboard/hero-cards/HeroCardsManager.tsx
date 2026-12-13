'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { ExternalLink, Loader2, Palette, PenLine, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import {
  useAdminHeroCards,
  useDeleteHeroCard,
  useHeroSectionSettings,
  useUpdateHeroCard,
  useUpdateHeroSectionSettings,
} from '@/hooks/api/useHeroCard';
import type { HeroCard } from '@/lib/api/heroCard';
import HeroCardVisual from './HeroCardVisual';
import HeroCardFormModal from './HeroCardFormModal';

const HERO_BG_PRESETS = ['#FEF3C7', '#FED7AA', '#BAE6FD', '#A7F3D0', '#DDD6FE', '#FECDD3', '#1E3A8A'];
const HEX_COLOR_REGEX = /^#(?:[0-9a-fA-F]{3}){1,2}$/;

export default function HeroCardsManager() {
  const { data: cards = [], isLoading, isError, refetch } = useAdminHeroCards();
  const { data: heroSettings } = useHeroSectionSettings();
  const updateMutation = useUpdateHeroCard();
  const deleteMutation = useDeleteHeroCard();
  const updateSettingsMutation = useUpdateHeroSectionSettings();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCard, setEditingCard] = useState<HeroCard | null>(null);
  const [bgColorDraft, setBgColorDraft] = useState<string | null>(null);
  const [bgAngleDraft, setBgAngleDraft] = useState<number | null>(null);

  const effectiveBgColor = bgColorDraft !== null ? bgColorDraft : (heroSettings?.heroBgColor ?? '');
  const effectiveBgAngle = bgAngleDraft !== null ? bgAngleDraft : (heroSettings?.heroBgAngle ?? 90);
  const hasValidHexColor = HEX_COLOR_REGEX.test(effectiveBgColor.trim());

  const handleSaveHeroBackground = async () => {
    const trimmed = effectiveBgColor.trim();
    if (trimmed && !HEX_COLOR_REGEX.test(trimmed)) {
      toast.error('Please enter a valid hex color code (e.g. #BAE6FD).');
      return;
    }

    try {
      await updateSettingsMutation.mutateAsync({
        heroBgColor: trimmed || null,
        heroBgAngle: effectiveBgAngle,
      });
      setBgColorDraft(null);
      setBgAngleDraft(null);
      toast.success('Hero section background updated.');
    } catch {
      toast.error('Failed to update hero section background.');
    }
  };

  const handleResetHeroBackground = async () => {
    try {
      await updateSettingsMutation.mutateAsync({
        heroBgColor: null,
        heroBgAngle: 90,
      });
      setBgColorDraft('');
      setBgAngleDraft(90);
      toast.success('Hero section background reset to white.');
    } catch {
      toast.error('Failed to reset hero section background.');
    }
  };

  const openCreateModal = () => {
    setEditingCard(null);
    setIsModalOpen(true);
  };

  const openEditModal = (card: HeroCard) => {
    setEditingCard(card);
    setIsModalOpen(true);
  };

  const handleToggleActive = async (card: HeroCard) => {
    try {
      await updateMutation.mutateAsync({ id: card.id, isActive: !card.isActive });
      toast.success(card.isActive ? 'Hero card hidden from homepage.' : 'Hero card activated.');
    } catch {
      toast.error('Failed to update hero card status.');
    }
  };

  const handleDelete = async (card: HeroCard) => {
    if (!confirm(`Delete hero card "${card.title}"?`)) return;
    try {
      await deleteMutation.mutateAsync(card.id);
      toast.success('Hero card deleted.');
    } catch {
      toast.error('Failed to delete hero card.');
    }
  };

  return (
    <div className="flex flex-col gap-6 p-4 md:p-6 bg-white border border-[#E5E5E6] rounded-sm shadow-xs w-full">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-[#E5E5E6] pb-4">
        <div>
          <h1 className="text-[20px] font-semibold text-black">Homepage Hero Cards</h1>
          <p className="text-[13px] text-[#686F7D] mt-0.5">
            Create and organize category hero cards shown on the storefront homepage carousel.
          </p>
        </div>

        <button
          type="button"
          onClick={openCreateModal}
          className="inline-flex items-center justify-center gap-1.5 bg-[#F09000] hover:bg-[#d88200] text-black font-medium text-[14px] px-4 py-2 rounded-xs cursor-pointer transition-colors self-start sm:self-auto"
        >
          <Plus size={16} />
          <span>Add Hero Card</span>
        </button>
      </div>

      {/* Hero Section Background Gradient Control */}
      <div className="p-4 border border-[#E5E5E6] rounded-sm bg-[#F9FAFB] space-y-3">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <Palette size={16} className="text-[#F09000]" />
              <h2 className="text-[14px] font-semibold text-black">
                Hero Section Background Color
              </h2>
            </div>
            <p className="text-[12px] text-[#686F7D]">
              Fills the full homepage hero cards section background, blending smoothly to white.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {/* Color Swatches */}
            <div className="flex items-center gap-1.5 mr-1">
              {HERO_BG_PRESETS.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  onClick={() => setBgColorDraft(hex)}
                  className={`size-6 rounded-full border cursor-pointer transition-transform ${
                    effectiveBgColor.toLowerCase() === hex.toLowerCase()
                      ? 'ring-2 ring-[#F09000] ring-offset-1 scale-110'
                      : 'border-gray-300'
                  }`}
                  style={{ backgroundColor: hex }}
                  title={hex}
                />
              ))}
            </div>

            {/* Color Picker + Hex Input */}
            <div className="flex items-center gap-1.5 bg-white border border-[#E5E5E6] rounded-sm px-2 py-1">
              <input
                type="color"
                value={hasValidHexColor ? effectiveBgColor : '#FFFFFF'}
                onChange={(e) => setBgColorDraft(e.target.value)}
                className="w-6 h-6 cursor-pointer border-0 bg-transparent p-0"
                title="Pick hero background color"
              />
              <input
                type="text"
                value={effectiveBgColor}
                onChange={(e) => setBgColorDraft(e.target.value)}
                placeholder="#FFFFFF (none)"
                className="w-28 text-[13px] font-mono text-black outline-none"
              />
            </div>

            {/* Gradient Angle Toggle */}
            <div className="flex items-center border border-[#E5E5E6] rounded-sm bg-white overflow-hidden text-[12px]">
              <button
                type="button"
                onClick={() => setBgAngleDraft(90)}
                className={`px-2.5 py-1.5 cursor-pointer font-medium ${
                  effectiveBgAngle === 90
                    ? 'bg-[#2b323b] text-white'
                    : 'text-[#42454D] hover:bg-gray-50'
                }`}
              >
                90deg
              </button>
              <button
                type="button"
                onClick={() => setBgAngleDraft(180)}
                className={`px-2.5 py-1.5 cursor-pointer font-medium border-l border-[#E5E5E6] ${
                  effectiveBgAngle === 180
                    ? 'bg-[#2b323b] text-white'
                    : 'text-[#42454D] hover:bg-gray-50'
                }`}
              >
                Top→Bottom
              </button>
            </div>

            {/* Save & Reset Actions */}
            <button
              type="button"
              onClick={handleSaveHeroBackground}
              disabled={updateSettingsMutation.isPending}
              className="px-3.5 py-1.5 rounded-sm bg-[#2b323b] hover:bg-black text-white text-[12px] font-medium cursor-pointer disabled:opacity-50"
            >
              {updateSettingsMutation.isPending ? 'Saving...' : 'Save Background'}
            </button>

            {(heroSettings?.heroBgColor || effectiveBgColor) && (
              <button
                type="button"
                onClick={handleResetHeroBackground}
                disabled={updateSettingsMutation.isPending}
                className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-sm border border-[#E5E5E6] bg-white hover:bg-gray-50 text-[#42454D] text-[12px] font-medium cursor-pointer disabled:opacity-50"
                title="Reset to plain white"
              >
                <RotateCcw size={12} />
                <span>Reset</span>
              </button>
            )}
          </div>
        </div>

        {/* Live Gradient Strip Preview */}
        <div
          className="h-8 w-full rounded-sm border border-[#E5E5E6] flex items-center px-3 text-[11px] font-medium"
          style={{
            background: hasValidHexColor
              ? `linear-gradient(${effectiveBgAngle}deg, ${effectiveBgColor.trim()} 0%, #FFFFFF 100%)`
              : '#FFFFFF',
          }}
        >
          <span className="bg-white/85 text-[#42454D] px-2 py-0.5 rounded-xs border border-[#E5E5E6]">
            {hasValidHexColor
              ? `Preview: linear-gradient(${effectiveBgAngle}deg, ${effectiveBgColor.trim()} 0%, #FFFFFF 100%)`
              : 'Preview: Plain White (#FFFFFF)'}
          </span>
        </div>
      </div>

      {/* Content */}
      {isLoading ? (
        <div className="py-16 flex flex-col items-center justify-center gap-2 text-[#848995]">
          <Loader2 size={24} className="animate-spin text-[#F09000]" />
          <span className="text-[14px]">Loading hero cards...</span>
        </div>
      ) : isError ? (
        <div className="py-12 text-center text-[14px] text-[#CB1B1B]">
          Failed to load hero cards.{' '}
          <button type="button" onClick={() => refetch()} className="underline font-semibold ml-1">
            Retry
          </button>
        </div>
      ) : cards.length === 0 ? (
        <div className="py-14 px-6 border border-dashed border-[#E5E5E6] rounded-sm bg-[#F9FAFB] text-center space-y-3">
          <h3 className="text-[16px] font-semibold text-black">No custom hero cards yet</h3>
          <p className="text-[13px] text-[#686F7D] max-w-md mx-auto">
            While this list is empty, the homepage hero carousel shows default categories. Add your
            first custom card with a title, subtitle, image or background color, and target category.
          </p>
          <button
            type="button"
            onClick={openCreateModal}
            className="inline-flex items-center gap-1.5 bg-[#2b323b] hover:bg-black text-white text-[13px] font-medium px-4 py-2 rounded-xs cursor-pointer"
          >
            <Plus size={15} />
            <span>Create First Hero Card</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {cards.map((card) => (
            <div
              key={card.id}
              className="border border-[#E5E5E6] rounded-sm bg-white overflow-hidden flex flex-col"
            >
              {/* Card Visual Preview */}
              <div className="p-3 bg-[#F9FAFB] border-b border-[#E5E5E6] flex justify-center">
                <div className="w-45 h-67.5">
                  <HeroCardVisual
                    title={card.title}
                    subtitle={card.subtitle}
                    imageUrl={card.imageUrl}
                    backgroundColor={card.backgroundColor}
                    textColor={card.textColor}
                    items={card.items?.map((item) => ({
                      imageUrl: item.imageUrl,
                      subcategoryName: item.subcategory?.name,
                    }))}
                  />
                </div>
              </div>

              {/* Card Metadata & Actions */}
              <div className="p-3.5 space-y-3 flex-1 flex flex-col justify-between">
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2 text-[12px]">
                    <span className="font-mono text-[#686F7D]">Order: #{card.sortOrder}</span>
                    <button
                      type="button"
                      onClick={() => handleToggleActive(card)}
                      className={`px-2 py-0.5 rounded-xs text-[11px] font-medium cursor-pointer border ${
                        card.isActive
                          ? 'bg-[#F0F4F2] border-[#E0EBE4] text-[#229A4E]'
                          : 'bg-[#F4F0F0] border-[#ECDFDF] text-[#CB1B1B]'
                      }`}
                    >
                      {card.isActive ? 'Active' : 'Hidden'}
                    </button>
                  </div>

                  <div className="text-[12px] text-[#42454D] flex items-center gap-1 truncate">
                    <span className="text-[#848995]">Redirects to:</span>
                    <Link
                      href={`/products?category=${encodeURIComponent(card.category?.name || '')}`}
                      target="_blank"
                      className="text-[#165DD0] hover:underline font-medium inline-flex items-center gap-0.5 truncate"
                    >
                      <span className="truncate">{card.category?.name}</span>
                      <ExternalLink size={11} className="shrink-0" />
                    </Link>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-2 pt-2 border-t border-[#F2F2F3]">
                  <button
                    type="button"
                    onClick={() => openEditModal(card)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xs border border-[#E5E5E6] text-[12px] font-medium text-[#42454D] hover:bg-gray-50 cursor-pointer"
                  >
                    <PenLine size={13} />
                    <span>Edit</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(card)}
                    disabled={deleteMutation.isPending}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xs border border-red-200 text-[12px] font-medium text-[#CB1B1B] hover:bg-red-50 cursor-pointer disabled:opacity-50"
                  >
                    <Trash2 size={13} />
                    <span>Delete</span>
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <HeroCardFormModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        editingCard={editingCard}
        defaultSortOrder={cards.length}
      />
    </div>
  );
}
