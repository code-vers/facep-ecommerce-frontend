"use client";

import { useCallback, useEffect, useMemo, useRef } from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useCategories } from "@/hooks/api/useCategory";
import { getImageUrl } from "@/lib/utils";

interface HeroCardItem {
  name: string;
  image: string;
  href: string;
}

const FALLBACK_HERO_CATEGORIES: HeroCardItem[] = [
  {
    name: "Lighting Solutions",
    image:
      "https://images.unsplash.com/photo-1507473885765-e6ed057f782c?q=80&w=600&auto=format&fit=crop",
    href: "/products?category=Lighting%20Solutions",
  },
  {
    name: "Home Decor",
    image:
      "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?q=80&w=600&auto=format&fit=crop",
    href: "/products?category=Home%20Decor",
  },
  {
    name: "Smart Home",
    image:
      "https://images.unsplash.com/photo-1558002038-1055907df827?q=80&w=600&auto=format&fit=crop",
    href: "/products?category=Smart%20Home%20%26%20Lighting",
  },
  {
    name: "Home Appliances",
    image:
      "https://images.unsplash.com/photo-1584622650111-993a426fbf0a?q=80&w=600&auto=format&fit=crop",
    href: "/products?category=Home%20Appliances",
  },
  {
    name: "Living Room",
    image:
      "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?q=80&w=600&auto=format&fit=crop",
    href: "/products?category=Living%20Room%20Furniture",
  },
  {
    name: "Bedroom & Bedding",
    image:
      "https://images.unsplash.com/photo-1505693416388-ac5ce068fe85?q=80&w=600&auto=format&fit=crop",
    href: "/products?category=Bedroom%20Furniture%20%26%20Bedding",
  },
  {
    name: "Kitchen Appliances",
    image:
      "https://images.unsplash.com/photo-1556911220-e15b29be8c8f?q=80&w=600&auto=format&fit=crop",
    href: "/products?category=Kitchen%20Appliances",
  },
  {
    name: "Kitchenware",
    image:
      "https://images.unsplash.com/photo-1590794056226-79ef3a8147e1?q=80&w=600&auto=format&fit=crop",
    href: "/products?category=Kitchenware%20%26%20Utensils",
  },
  {
    name: "Dining Room",
    image:
      "https://images.unsplash.com/photo-1617806118233-18e1de247200?q=80&w=600&auto=format&fit=crop",
    href: "/products?category=Dining%20Room%20Furniture",
  },
  {
    name: "Office & Setup",
    image:
      "https://images.unsplash.com/photo-1524758631624-e2822e304c36?q=80&w=600&auto=format&fit=crop",
    href: "/products?category=Office%20Furniture%20%26%20Setup",
  },
];

export default function CategoryHeroCards() {
  const scrollRef = useRef<HTMLDivElement>(null);
  const { data: categoriesData } = useCategories(1, 10);

  // Ensure total of exactly 10 cards, then triple for seamless infinite loop
  const cards: HeroCardItem[] = useMemo(() => {
    const apiCategories: HeroCardItem[] = (categoriesData?.data || []).map(
      (cat, idx) => ({
        name: cat.name,
        image: cat.imageUrl
          ? getImageUrl(cat.imageUrl)
          : FALLBACK_HERO_CATEGORIES[idx]?.image || "/banner.png",
        href: `/products?category=${encodeURIComponent(cat.name)}`,
      }),
    );

    return [
      ...apiCategories,
      ...FALLBACK_HERO_CATEGORIES.slice(apiCategories.length),
    ].slice(0, 10);
  }, [categoriesData]);

  const loopedCards = useMemo(() => [...cards, ...cards, ...cards], [cards]);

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
      const secondSetFirst = el.children[cards.length] as HTMLElement | undefined;
      if (first && secondSetFirst) {
        return secondSetFirst.offsetLeft - first.offsetLeft;
      }
      return el.scrollWidth / 3;
    },
    [cards.length],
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

  const advanceCarousel = useCallback(
    (direction: "left" | "right", cardCount: number) => {
      const el = scrollRef.current;
      if (!el) return;

      const cardStep = getSingleCardStep(el);
      const scrollAmount = cardStep * cardCount;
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
    },
    [getSingleCardStep, getSingleSetWidth, normalizeScrollPosition],
  );

  // Initialize scroll position at middle set & slide 1 card left every 10 seconds
  useEffect(() => {
    const el = scrollRef.current;
    if (!el || cards.length === 0) return;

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
        advanceCarousel("right", 1);
      }
    }, 10000);

    return () => {
      window.clearInterval(intervalId);
      if (smoothScrollTimerRef.current) {
        clearTimeout(smoothScrollTimerRef.current);
      }
    };
  }, [advanceCarousel, cards.length, getSingleSetWidth]);

  const handleManualScrollEvent = () => {
    const el = scrollRef.current;
    if (!el || isProgrammaticScrollingRef.current) return;
    normalizeScrollPosition(el);
  };

  const scroll = (direction: "left" | "right") => {
    pauseUntilRef.current = Date.now() + 10000;
    advanceCarousel(direction, 2);
  };

  return (
    <section
      aria-label="Featured Categories Carousel"
      className="w-full bg-white pt-2 pb-2 md:pt-3 md:pb-3"
    >
      <div className="mx-auto w-full max-w-[1760px] px-4 sm:px-6 lg:px-10">
        <div
          className="relative group/hero"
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
            className="absolute -left-2 sm:-left-3 md:-left-5 top-1/2 -translate-y-1/2 z-20 flex h-10 w-10 md:h-12 md:w-12 items-center justify-center rounded-full border border-[#E5E5E6] bg-white text-black shadow-lg transition-all hover:bg-gray-100 hover:scale-105 active:scale-95 cursor-pointer focus-visible:outline-none"
            aria-label="Previous categories"
          >
            <ChevronLeft className="h-5 w-5 md:h-6 md:w-6 text-black" />
          </button>

          {/* Cards Track */}
          <div
            ref={scrollRef}
            onScroll={handleManualScrollEvent}
            className="flex overflow-x-auto pt-1 pb-3 px-1 scrollbar-none [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
            style={{ gap: '5px' }}
          >
            {loopedCards.map((card, index) => (
              <Link
                key={`${card.name}-${index}`}
                href={card.href}
                className="group relative shrink-0 w-55 min-w-55 h-85 sm:w-62.5 sm:min-w-62.5 sm:h-100 md:w-75 md:min-w-75 md:h-125 overflow-hidden rounded-xl md:rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer block select-none border border-[#E5E5E6]"
              >
                {/* Full Card Category Image */}
                <Image
                  src={card.image}
                  alt={card.name}
                  fill
                  unoptimized
                  sizes="(max-width: 639px) 220px, (max-width: 767px) 250px, 300px"
                  className="object-cover transition-transform duration-500 ease-out group-hover:scale-105"
                />

                {/* Subtle top gradient overlay to guarantee text readability */}
                <div className="absolute inset-0 bg-linear-to-b from-black/60 via-black/15 to-transparent pointer-events-none" />

                {/* Category Name in Top Left Corner */}
                <div className="absolute top-4 left-4 right-4 md:top-5 md:left-5 md:right-5 z-10">
                  <h3 className="text-[19px] sm:text-[22px] md:text-[26px] font-bold text-white leading-tight drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] tracking-tight">
                    {card.name}
                  </h3>
                </div>
              </Link>
            ))}
          </div>

          {/* Next Arrow Button */}
          <button
            type="button"
            onClick={() => scroll("right")}
            className="absolute -right-2 sm:-right-3 md:-right-5 top-1/2 -translate-y-1/2 z-20 flex h-10 w-10 md:h-12 md:w-12 items-center justify-center rounded-full border border-[#E5E5E6] bg-white text-black shadow-lg transition-all hover:bg-gray-100 hover:scale-105 active:scale-95 cursor-pointer focus-visible:outline-none"
            aria-label="Next categories"
          >
            <ChevronRight className="h-5 w-5 md:h-6 md:w-6 text-black" />
          </button>
        </div>
      </div>
    </section>
  );
}
