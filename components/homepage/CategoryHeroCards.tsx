"use client";

import { useCallback, useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCategories } from "@/hooks/api/useCategory";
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

const FALLBACK_HERO_CATEGORIES: HeroCardDataItem[] = [
  {
    id: "fallback-1",
    title: "Lighting Solutions",
    subtitle: "Modern fixtures & ambient glow",
    imageUrl:
      "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?q=80&w=600&auto=format&fit=crop",
    href: "/products?category=Lighting%20Solutions",
  },
  {
    id: "fallback-2",
    title: "Home Decor",
    subtitle: "Curated accents for every space",
    imageUrl:
      "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?q=80&w=600&auto=format&fit=crop",
    href: "/products?category=Home%20Decor",
  },
  {
    id: "fallback-3",
    title: "Smart Home",
    subtitle: "Connected living essentials",
    imageUrl:
      "https://images.unsplash.com/photo-1558002038-1055907df827?q=80&w=600&auto=format&fit=crop",
    href: "/products?category=Smart%20Home%20%26%20Lighting",
  },
  {
    id: "fallback-4",
    title: "Home Appliances",
    subtitle: "Reliable everyday performance",
    imageUrl:
      "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?q=80&w=600&auto=format&fit=crop",
    href: "/products?category=Home%20Appliances",
  },
  {
    id: "fallback-5",
    title: "Living Room",
    subtitle: "Comfort-first seating & tables",
    imageUrl:
      "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?q=80&w=600&auto=format&fit=crop",
    href: "/products?category=Living%20Room%20Furniture",
  },
  {
    id: "fallback-6",
    title: "Bedroom & Bedding",
    subtitle: "Restful luxury textiles",
    imageUrl:
      "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?q=80&w=600&auto=format&fit=crop",
    href: "/products?category=Bedroom%20Furniture%20%26%20Bedding",
  },
  {
    id: "fallback-7",
    title: "Kitchen Appliances",
    subtitle: "Cook smarter every day",
    imageUrl:
      "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?q=80&w=600&auto=format&fit=crop",
    href: "/products?category=Kitchen%20Appliances",
  },
  {
    id: "fallback-8",
    title: "Kitchenware",
    subtitle: "Chef-grade prep & cookware",
    imageUrl:
      "https://images.unsplash.com/photo-1590794056226-79ef3a8147e1?q=80&w=600&auto=format&fit=crop",
    href: "/products?category=Kitchenware%20%26%20Utensils",
  },
  {
    id: "fallback-9",
    title: "Dining Room",
    subtitle: "Gather around timeless design",
    imageUrl:
      "https://images.unsplash.com/photo-1617806118233-18e1de247200?q=80&w=600&auto=format&fit=crop",
    href: "/products?category=Dining%20Room%20Furniture",
  },
  {
    id: "fallback-10",
    title: "Office & Setup",
    subtitle: "Ergonomic desks & gear",
    imageUrl:
      "https://images.unsplash.com/photo-1524758631624-e2822e304c36?q=80&w=600&auto=format&fit=crop",
    href: "/products?category=Office%20Furniture%20%26%20Setup",
  },
];

export default function CategoryHeroCards() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const { data: adminHeroCards } = usePublicHeroCards();
  const { data: heroSettings } = useHeroSectionSettings();
  const { data: categoriesData } = useCategories(1, 10);

  const heroSectionStyle = heroSettings?.heroBgColor
    ? {
        background: `linear-gradient(${heroSettings.heroBgAngle ?? 90}deg, ${heroSettings.heroBgColor} 0%, #FFFFFF 100%)`,
      }
    : undefined;

  // Use admin-configured hero cards if any active cards exist; otherwise fall back to categories
  const cards: HeroCardDataItem[] = useMemo(() => {
    if (adminHeroCards && adminHeroCards.length > 0) {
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
    }

    const apiCategories: HeroCardDataItem[] = (categoriesData?.data || []).map(
      (cat, idx) => ({
        id: cat.id,
        title: cat.name,
        imageUrl: cat.imageUrl || FALLBACK_HERO_CATEGORIES[idx]?.imageUrl || "/banner.png",
        href: `/products?category=${encodeURIComponent(cat.name)}`,
      }),
    );

    return [
      ...apiCategories,
      ...FALLBACK_HERO_CATEGORIES.slice(apiCategories.length),
    ].slice(0, 10);
  }, [adminHeroCards, categoriesData]);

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
