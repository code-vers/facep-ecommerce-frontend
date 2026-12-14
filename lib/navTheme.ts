import { useCallback, useSyncExternalStore } from 'react';

export const SIX_HOURS_MS = 6 * 60 * 60 * 1000;

export function computeAnchoredSixHourSlot(
  startSlot = 0,
  switchedAt?: string | null,
  nowMs = Date.now(),
): 0 | 1 {
  const base = startSlot === 1 ? 1 : 0;
  const anchorMs = switchedAt ? new Date(switchedAt).getTime() : 0;
  if (!anchorMs || Number.isNaN(anchorMs)) {
    return ((base + Math.floor(nowMs / SIX_HOURS_MS)) % 2) as 0 | 1;
  }
  const elapsed = Math.max(0, nowMs - anchorMs);
  const steps = Math.floor(elapsed / SIX_HOURS_MS);
  return ((base + steps) % 2) as 0 | 1;
}

export function getRemainingSixHourMs(
  switchedAt?: string | null,
  nowMs = Date.now(),
): number {
  const anchorMs = switchedAt ? new Date(switchedAt).getTime() : 0;
  if (!anchorMs || Number.isNaN(anchorMs)) {
    const nextBoundary = (Math.floor(nowMs / SIX_HOURS_MS) + 1) * SIX_HOURS_MS;
    return Math.max(0, nextBoundary - nowMs);
  }
  const elapsed = Math.max(0, nowMs - anchorMs);
  const nextStep = Math.floor(elapsed / SIX_HOURS_MS) + 1;
  return Math.max(0, anchorMs + nextStep * SIX_HOURS_MS - nowMs);
}

/**
 * Returns 0 or 1, flipping automatically every 6 hours anchored to switchedAt
 * without hydration mismatches.
 */
export function useSixHourSlot(startSlot = 0, switchedAt?: string | null): 0 | 1 {
  const subscribe = useCallback(
    (onChange: () => void) => {
      if (typeof window === 'undefined') return () => {};
      let timerId: number | null = null;

      const scheduleNext = () => {
        const delay = Math.max(1000, getRemainingSixHourMs(switchedAt) + 50);
        timerId = window.setTimeout(() => {
          onChange();
          scheduleNext();
        }, delay);
      };

      scheduleNext();
      return () => {
        if (timerId !== null) window.clearTimeout(timerId);
      };
    },
    [switchedAt],
  );

  const getSnapshot = useCallback(
    () => computeAnchoredSixHourSlot(startSlot, switchedAt),
    [startSlot, switchedAt],
  );
  const getServerSnapshot = useCallback(
    () => (startSlot === 1 ? 1 : 0) as 0 | 1,
    [startSlot],
  );

  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}

/**
 * Returns a human-readable countdown until the next automatic 6h color flip (updates every minute).
 */
export function useNextSwitchLabel(switchedAt?: string | null): string {
  const subscribe = useCallback((onChange: () => void) => {
    if (typeof window === 'undefined') return () => {};
    const id = window.setInterval(onChange, 60 * 1000);
    return () => window.clearInterval(id);
  }, []);

  const getSnapshot = useCallback(() => {
    const remaining = getRemainingSixHourMs(switchedAt);
    const totalMinutes = Math.max(1, Math.ceil(remaining / 60000));
    const hours = Math.floor(totalMinutes / 60);
    const mins = totalMinutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
  }, [switchedAt]);

  return useSyncExternalStore(subscribe, getSnapshot, () => '6h 0m');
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
