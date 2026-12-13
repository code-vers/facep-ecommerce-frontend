"use client";

import { useCallback, useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useHeroSectionSettings, usePublicHeroCards } from "@/hooks/api/useHeroCard";
import HeroCardVisual, { HeroCardVisualItem } from "@/components/dashboard/hero-cards/HeroCardVisual";

interface HeroCardDataItem {
  id: string;
  title: string;
  subtitle?: string | null;
  imageUrl?: string | null;
  backgroundColor?: string | null;
  textColor?: string | null;
  items?: HeroCardVisualItem[];
  href: string;
}

export default function CategoryHeroCards() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const { data: adminHeroCards, isLoading: isHeroCardsLoading } = usePublicHeroCards();
  const { data: heroSettings } = useHeroSectionSettings();

  const heroSectionStyle = heroSettings?.heroBgColor
    ? {
        background: `linear-gradient(${heroSettings.heroBgAngle ?? 90}deg, ${heroSettings.heroBgColor} 0%, #FFFFFF 100%)`,
      }
    : undefined;

  // Map active hero cards returned by the API without injecting default fallback cards
  const cards: HeroCardDataItem[] = useMemo(() => {
    if (!adminHeroCards || adminHeroCards.length === 0) return [];

    return adminHeroCards.map((card) => ({
      id: card.id,
      title: card.title,
      subtitle: card.subtitle,
      imageUrl: card.imageUrl,
      backgroundColor: card.backgroundColor,
      textColor: card.textColor,
      items: card.items?.map((item) => ({
        imageUrl: item.imageUrl,
        subcategoryName: item.subcategory?.name,
      })),
      href: `/products?category=${encodeURIComponent(card.category?.name || "")}`,
    }));
  }, [adminHeroCards]);

  // Ensure a single logical cycle is wide enough (> 6 cards) before tripling for seamless infinite loop
  const cycleLength = useMemo(() => {
    if (cards.length === 0) return 0;
    const repeatCount = cards.length < 6 ? Math.ceil(6 / cards.length) : 1;
    return cards.length * repeatCount;
  }, [cards.length]);

  const loopedCards = useMemo(() => {
    if (cards.length === 0) return [];
    const repeatCount = cards.length < 6 ? Math.ceil(6 / cards.length) : 1;
    const baseCycle = Array.from({ length: repeatCount }).flatMap(() => cards);
    return [...baseCycle, ...baseCycle, ...baseCycle];
  }, [cards]);

  const isPausedRef = useRef(false);
  const pauseUntilRef = useRef(0);
  const smoothScrollTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const isProgrammaticScrollingRef = useRef(false);

  const getSingleCardStep = useCallback((el: HTMLDivElement): number => {
    const first = el.children[0] as HTMLElement | undefined;
    const second = el.children[1] as HTMLElement | undefined;
    if (first && second) {
      return second.offsetLeft - first.offsetLeft;
    }
    const fallbackWidth =
      window.innerWidth < 640 ? 220 : window.innerWidth < 768 ? 250 : 300;
    return fallbackWidth + 5;
  }, []);

  const getSingleSetWidth = useCallback(
    (el: HTMLDivElement): number => {
      const first = el.children[0] as HTMLElement | undefined;
      const secondSetFirst = el.children[cycleLength] as HTMLElement | undefined;
      if (first && secondSetFirst) {
        return secondSetFirst.offsetLeft - first.offsetLeft;
      }
      return el.scrollWidth / 3;
    },
    [cycleLength],
  );

  const normalizeScrollPosition = useCallback(
    (el: HTMLDivElement) => {
      const setWidth = getSingleSetWidth(el);
      if (setWidth <= 0) return;

      if (el.scrollLeft >= setWidth * 2) {
        el.scrollLeft -= setWidth;
      } else if (el.scrollLeft < setWidth * 0.25) {
        el.scrollLeft += setWidth;
      }
    },
    [getSingleSetWidth],
  );

  // Initialize scroll position at middle set & slide 1 card left every 10 seconds
  useEffect(() => {
    const el = scrollRef.current;
    if (!el || cycleLength === 0) return;

    const initSetWidth = getSingleSetWidth(el);
    if (initSetWidth > 0 && el.scrollLeft < initSetWidth * 0.25) {
      el.scrollLeft = initSetWidth;
    }

    const intervalId = window.setInterval(() => {
      if (
        !isPausedRef.current &&
        !isProgrammaticScrollingRef.current &&
        Date.now() >= pauseUntilRef.current
      ) {
        const cardStep = getSingleCardStep(el);
        const setWidth = getSingleSetWidth(el);

        isProgrammaticScrollingRef.current = true;
        if (setWidth > 0 && el.scrollLeft + el.clientWidth + cardStep > setWidth * 3 - 16) {
          el.scrollLeft -= setWidth;
        }

        el.scrollBy({ left: cardStep, behavior: "smooth" });

        if (smoothScrollTimerRef.current) {
          clearTimeout(smoothScrollTimerRef.current);
        }
        smoothScrollTimerRef.current = setTimeout(() => {
          isProgrammaticScrollingRef.current = false;
          normalizeScrollPosition(el);
        }, 600);
      }
    }, 10000);

    return () => {
      window.clearInterval(intervalId);
      if (smoothScrollTimerRef.current) {
        clearTimeout(smoothScrollTimerRef.current);
      }
    };
  }, [cycleLength, getSingleCardStep, getSingleSetWidth, normalizeScrollPosition]);

  const handleManualScrollEvent = () => {
    const el = scrollRef.current;
    if (!el || isProgrammaticScrollingRef.current) return;
    normalizeScrollPosition(el);
  };

  const scroll = (direction: "left" | "right") => {
    const el = scrollRef.current;
    if (!el) return;

    pauseUntilRef.current = Date.now() + 10000;
    const cardStep = getSingleCardStep(el);
    const scrollAmount = cardStep * 2;
    const setWidth = getSingleSetWidth(el);

    isProgrammaticScrollingRef.current = true;

    if (setWidth > 0) {
      if (direction === "left" && el.scrollLeft < scrollAmount + 16) {
        el.scrollLeft += setWidth;
      } else if (
        direction === "right" &&
        el.scrollLeft + el.clientWidth + scrollAmount > setWidth * 3 - 16
      ) {
        el.scrollLeft -= setWidth;
      }
    }

    el.scrollBy({
      left: direction === "left" ? -scrollAmount : scrollAmount,
      behavior: "smooth",
    });

    if (smoothScrollTimerRef.current) {
      clearTimeout(smoothScrollTimerRef.current);
    }
    smoothScrollTimerRef.current = setTimeout(() => {
      isProgrammaticScrollingRef.current = false;
      normalizeScrollPosition(el);
    }, 600);
  };

  if (isHeroCardsLoading) {
    return (
      <section
        aria-label="Featured Categories Carousel"
        className="w-full bg-white pt-2 pb-3 md:pt-3 md:pb-4 overflow-hidden"
        style={heroSectionStyle}
      >
        <div className="flex w-full overflow-hidden pt-1 pb-3" style={{ gap: "5px" }}>
          {Array.from({ length: 7 }).map((_, idx) => (
            <div
              key={`hero-skeleton-${idx}`}
              className="shrink-0 w-55 min-w-55 h-85 sm:w-62.5 sm:min-w-62.5 sm:h-100 md:w-75 md:min-w-75 md:h-125 rounded-xl md:rounded-2xl bg-black/5 animate-pulse border border-[#E5E5E6]"
            />
          ))}
        </div>
      </section>
    );
  }

  if (cards.length === 0) {
    return null;
  }

  return (
    <section
      aria-label="Featured Categories Carousel"
      className="w-full bg-white pt-2 pb-3 md:pt-3 md:pb-4 overflow-hidden"
      style={heroSectionStyle}
    >
      <div
        className="relative w-full group/hero"
        onMouseEnter={() => {
          isPausedRef.current = true;
        }}
        onMouseLeave={() => {
          isPausedRef.current = false;
        }}
        onTouchStart={() => {
          isPausedRef.current = true;
        }}
        onTouchEnd={() => {
          isPausedRef.current = false;
          pauseUntilRef.current = Date.now() + 1800;
        }}
        onFocusCapture={() => {
          isPausedRef.current = true;
        }}
        onBlurCapture={() => {
          isPausedRef.current = false;
        }}
      >
        {/* Previous Arrow Button */}
        <button
          type="button"
          onClick={() => scroll("left")}
          className="absolute left-2 sm:left-3 md:left-4 top-1/2 -translate-y-1/2 z-20 flex h-10 w-10 md:h-12 md:w-12 items-center justify-center rounded-full border border-[#E5E5E6] bg-white text-black shadow-lg transition-all hover:bg-gray-100 hover:scale-105 active:scale-95 cursor-pointer focus-visible:outline-none"
          aria-label="Previous categories"
        >
          <ChevronLeft className="h-5 w-5 md:h-6 md:w-6 text-black" />
        </button>

        {/* Cards Track */}
        <div
          ref={scrollRef}
          onScroll={handleManualScrollEvent}
          className="flex w-full overflow-x-auto pt-1 pb-3 scrollbar-none [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
          style={{ gap: '5px' }}
        >
          {loopedCards.map((card, index) => {
            const cardClassName =
              "relative shrink-0 w-55 min-w-55 h-85 sm:w-62.5 sm:min-w-62.5 sm:h-100 md:w-75 md:min-w-75 md:h-125 block cursor-pointer";
            const visual = (
              <HeroCardVisual
                title={card.title}
                subtitle={card.subtitle}
                imageUrl={card.imageUrl}
                backgroundColor={card.backgroundColor}
                textColor={card.textColor}
                items={card.items}
                categoryHref={card.href}
                interactive
              />
            );

            if (card.items && card.items.length > 0) {
              return (
                <div key={`${card.id}-${index}`} className={cardClassName}>
                  {visual}
                </div>
              );
            }

            return (
              <Link
                key={`${card.id}-${index}`}
                href={card.href}
                className={cardClassName}
              >
                {visual}
              </Link>
            );
          })}
        </div>

        {/* Next Arrow Button */}
        <button
          type="button"
          onClick={() => scroll("right")}
          className="absolute right-2 sm:right-3 md:right-4 top-1/2 -translate-y-1/2 z-20 flex h-10 w-10 md:h-12 md:w-12 items-center justify-center rounded-full border border-[#E5E5E6] bg-white text-black shadow-lg transition-all hover:bg-gray-100 hover:scale-105 active:scale-95 cursor-pointer focus-visible:outline-none"
          aria-label="Next categories"
        >
          <ChevronRight className="h-5 w-5 md:h-6 md:w-6 text-black" />
        </button>
      </div>
    </section>
  );
}
