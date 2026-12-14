import { useSyncExternalStore } from 'react';

export const SIX_HOURS_MS = 6 * 60 * 60 * 1000;

export function getSixHourSlot(): 0 | 1 {
  return (Math.floor(Date.now() / SIX_HOURS_MS) % 2) as 0 | 1;
}

function subscribeSixHourBoundary(onChange: () => void): () => void {
  if (typeof window === 'undefined') return () => {};

  let timerId: number | null = null;
  const scheduleNext = () => {
    const now = Date.now();
    const nextBoundary = (Math.floor(now / SIX_HOURS_MS) + 1) * SIX_HOURS_MS;
    const delay = Math.max(1000, nextBoundary - now + 50);
    // Keep within 32-bit timer max safely
    timerId = window.setTimeout(() => {
      onChange();
      scheduleNext();
    }, delay);
  };

  scheduleNext();
  return () => {
    if (timerId !== null) window.clearTimeout(timerId);
  };
}

/**
 * Returns 0 or 1, flipping automatically every 6 hours without hydration mismatches.
 */
export function useSixHourSlot(): 0 | 1 {
  return useSyncExternalStore(
    subscribeSixHourBoundary,
    getSixHourSlot,
    () => 0,
  );
}

/**
 * Picks Color 1 or Color 2 according to the current 6-hour slot (falls back to whichever color is configured).
 */
export function resolveAlternatingColor(
  color1?: string | null,
  color2?: string | null,
  slot: 0 | 1 = 0,
): string | null {
  const c1 = color1?.trim() || null;
  const c2 = color2?.trim() || null;
  if (c1 && c2) return slot === 1 ? c2 : c1;
  return c1 || c2 || null;
}

/**
 * Computes perceived brightness (0..1) of a hex color to pick readable foreground contrast.
 */
export function getHexBrightness(hex?: string | null): number {
  if (!hex) return 1;
  const clean = hex.trim().replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((ch) => ch + ch)
          .join('')
      : clean;
  if (full.length !== 6) return 1;

  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  if ([r, g, b].some(Number.isNaN)) return 1;

  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}

export function isLightHexColor(hex?: string | null): boolean {
  return getHexBrightness(hex) > 0.56;
}
