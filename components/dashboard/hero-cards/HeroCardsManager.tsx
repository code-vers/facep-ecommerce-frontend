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
import { useSixHourSlot } from '@/lib/navTheme';
import HeroCardVisual from './HeroCardVisual';
import HeroCardFormModal from './HeroCardFormModal';

const HERO_BG_PRESETS = ['#FEF3C7', '#FED7AA', '#BAE6FD', '#A7F3D0', '#DDD6FE', '#FECDD3', '#1E3A8A'];
const HEX_COLOR_REGEX = /^#(?:[0-9a-fA-F]{3}){1,2}$/;

interface DualNavColorCardProps {
  title: string;
  description: string;
  color1: string;
  color2: string;
  defaultPreview1: string;
  defaultPreview2: string;
  activeSlot: 0 | 1;
  onChangeColor1: (val: string) => void;
  onChangeColor2: (val: string) => void;
}

function DualNavColorCard({
  title,
  description,
  color1,
  color2,
  defaultPreview1,
  defaultPreview2,
  activeSlot,
  onChangeColor1,
  onChangeColor2,
}: DualNavColorCardProps) {
  const valid1 = HEX_COLOR_REGEX.test(color1.trim());
  const valid2 = HEX_COLOR_REGEX.test(color2.trim());

  const slots = [
    { label: 'Color 1', val: color1, valid: valid1, fallback: defaultPreview1, onChange: onChangeColor1, slot: 0 },
    { label: 'Color 2', val: color2, valid: valid2, fallback: defaultPreview2, onChange: onChangeColor2, slot: 1 },
  ] as const;

  return (
    <div className="p-3.5 border border-[#E5E5E6] rounded-sm bg-white space-y-2.5">
      <div className="flex items-start justify-between gap-2">
        <div>
          <h3 className="text-[13px] font-semibold text-black">{title}</h3>
          <p className="text-[11px] text-[#686F7D]">{description}</p>
        </div>
        <span className="text-[11px] font-medium px-2 py-0.5 rounded-xs bg-amber-50 border border-amber-200 text-amber-800 shrink-0">
          Switches every 6h
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {slots.map(({ label, val, valid, fallback, onChange, slot }) => {
          const isCurrentlyActive = activeSlot === slot || (!valid1 && valid2 && slot === 1) || (valid1 && !valid2 && slot === 0);
          return (
            <div
              key={label}
              className="flex items-center justify-between gap-2 border border-[#E5E5E6] rounded-sm px-2.5 py-1.5 bg-[#F9FAFB]"
            >
              <div className="flex items-center gap-2 min-w-0">
                <input
                  type="color"
                  value={valid ? val.trim() : fallback}
                  onChange={(e) => onChange(e.target.value)}
                  className="w-6 h-6 cursor-pointer border-0 bg-transparent p-0 shrink-0"
                  title={`Pick ${label}`}
                />
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-medium text-[#42454D]">{label}</span>
                    {(valid1 || valid2) && isCurrentlyActive && (
                      <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 border border-emerald-200 px-1 rounded-xs">
                        Active Now
                      </span>
                    )}
                  </div>
                  <input
                    type="text"
                    value={val}
                    onChange={(e) => onChange(e.target.value)}
                    placeholder={`Default (${fallback})`}
                    className="w-28 text-[12px] font-mono text-black bg-transparent outline-none"
                  />
                </div>
              </div>
              {val && (
                <button
                  type="button"
                  onClick={() => onChange('')}
                  className="text-[11px] text-[#686F7D] hover:text-red-600 cursor-pointer shrink-0"
                  title={`Clear ${label}`}
                >
                  Clear
                </button>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function HeroCardsManager() {
  const { data: cards = [], isLoading, isError, refetch } = useAdminHeroCards();
  const { data: heroSettings } = useHeroSectionSettings();
  const slotIndex = useSixHourSlot();
  const updateMutation = useUpdateHeroCard();
  const deleteMutation = useDeleteHeroCard();
  const updateSettingsMutation = useUpdateHeroSectionSettings();

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCard, setEditingCard] = useState<HeroCard | null>(null);
  const [bgColorDraft, setBgColorDraft] = useState<string | null>(null);
  const [bgAngleDraft, setBgAngleDraft] = useState<number | null>(null);
  const [topNavColor1Draft, setTopNavColor1Draft] = useState<string | null>(null);
  const [topNavColor2Draft, setTopNavColor2Draft] = useState<string | null>(null);
  const [subNavColor1Draft, setSubNavColor1Draft] = useState<string | null>(null);
  const [subNavColor2Draft, setSubNavColor2Draft] = useState<string | null>(null);

  const effectiveBgColor = bgColorDraft !== null ? bgColorDraft : (heroSettings?.heroBgColor ?? '');
  const effectiveBgAngle = bgAngleDraft !== null ? bgAngleDraft : (heroSettings?.heroBgAngle ?? 90);
  const effectiveTopNav1 =
    topNavColor1Draft !== null ? topNavColor1Draft : (heroSettings?.topNavColor1 ?? '');
  const effectiveTopNav2 =
    topNavColor2Draft !== null ? topNavColor2Draft : (heroSettings?.topNavColor2 ?? '');
  const effectiveSubNav1 =
    subNavColor1Draft !== null ? subNavColor1Draft : (heroSettings?.subNavColor1 ?? '');
  const effectiveSubNav2 =
    subNavColor2Draft !== null ? subNavColor2Draft : (heroSettings?.subNavColor2 ?? '');

  const hasValidHexColor = HEX_COLOR_REGEX.test(effectiveBgColor.trim());
  const hasAnyThemeOverride = Boolean(
    heroSettings?.heroBgColor ||
      heroSettings?.topNavColor1 ||
      heroSettings?.topNavColor2 ||
      heroSettings?.subNavColor1 ||
      heroSettings?.subNavColor2 ||
      effectiveBgColor ||
      effectiveTopNav1 ||
      effectiveTopNav2 ||
      effectiveSubNav1 ||
      effectiveSubNav2,
  );

  const handleSaveThemeSettings = async () => {
    const colorChecks = [
      { label: 'Hero Background', value: effectiveBgColor.trim() },
      { label: '1st Navbar Color 1', value: effectiveTopNav1.trim() },
      { label: '1st Navbar Color 2', value: effectiveTopNav2.trim() },
      { label: '2nd Navbar Color 1', value: effectiveSubNav1.trim() },
      { label: '2nd Navbar Color 2', value: effectiveSubNav2.trim() },
    ];

    for (const check of colorChecks) {
      if (check.value && !HEX_COLOR_REGEX.test(check.value)) {
        toast.error(`Invalid hex color code in ${check.label} (e.g. #1D4ED8).`);
        return;
      }
    }

    try {
      await updateSettingsMutation.mutateAsync({
        heroBgColor: effectiveBgColor.trim() || null,
        heroBgAngle: effectiveBgAngle,
        topNavColor1: effectiveTopNav1.trim() || null,
        topNavColor2: effectiveTopNav2.trim() || null,
        subNavColor1: effectiveSubNav1.trim() || null,
        subNavColor2: effectiveSubNav2.trim() || null,
      });
      setBgColorDraft(null);
      setBgAngleDraft(null);
      setTopNavColor1Draft(null);
      setTopNavColor2Draft(null);
      setSubNavColor1Draft(null);
      setSubNavColor2Draft(null);
      toast.success('Hero & navbar colors updated.');
    } catch {
      toast.error('Failed to update theme colors.');
    }
  };

  const handleResetThemeSettings = async () => {
    try {
      await updateSettingsMutation.mutateAsync({
        heroBgColor: null,
        heroBgAngle: 90,
        topNavColor1: null,
        topNavColor2: null,
        subNavColor1: null,
        subNavColor2: null,
      });
      setBgColorDraft('');
      setBgAngleDraft(90);
      setTopNavColor1Draft('');
      setTopNavColor2Draft('');
      setSubNavColor1Draft('');
      setSubNavColor2Draft('');
      toast.success('All hero & navbar colors reset to default.');
    } catch {
      toast.error('Failed to reset theme colors.');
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

        {/* 1st & 2nd Navbar 6-Hour Alternating Colors */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 pt-1">
          <DualNavColorCard
            title="1st Navbar Colors (Logo, Search & Cart)"
            description="Select 2 colors (e.g. Blue & Orange); switches automatically every 6 hours."
            color1={effectiveTopNav1}
            color2={effectiveTopNav2}
            defaultPreview1="#FB923C"
            defaultPreview2="#2563EB"
            activeSlot={slotIndex}
            onChangeColor1={setTopNavColor1Draft}
            onChangeColor2={setTopNavColor2Draft}
          />
          <DualNavColorCard
            title="2nd Navbar Colors (Category Links Bar)"
            description="Select 2 colors for the category bar; switches automatically every 6 hours."
            color1={effectiveSubNav1}
            color2={effectiveSubNav2}
            defaultPreview1="#C2410C"
            defaultPreview2="#1E40AF"
            activeSlot={slotIndex}
            onChangeColor1={setSubNavColor1Draft}
            onChangeColor2={setSubNavColor2Draft}
          />
        </div>

        {/* Save & Reset Footer for Hero & Navbar Colors */}
        <div className="flex flex-wrap items-center justify-end gap-2.5 pt-3 border-t border-[#E5E5E6]">
          {hasAnyThemeOverride && (
            <button
              type="button"
              onClick={handleResetThemeSettings}
              disabled={updateSettingsMutation.isPending}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-sm border border-[#E5E5E6] bg-white hover:bg-gray-50 text-[#42454D] text-[13px] font-medium cursor-pointer disabled:opacity-50"
              title="Reset all hero and navbar colors to default"
            >
              <RotateCcw size={13} />
              <span>Reset All</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleSaveThemeSettings}
            disabled={updateSettingsMutation.isPending}
            className="px-5 py-2 rounded-sm bg-[#2b323b] hover:bg-black text-white text-[13px] font-semibold cursor-pointer disabled:opacity-50"
          >
            {updateSettingsMutation.isPending ? 'Saving Colors...' : 'Save Hero & Navbar Colors'}
          </button>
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
