import { useEffect, useRef, useState } from 'react';
import type { TimelineMonthGroup } from './timelinePageModel';

/**
 * Client-only month navigation for the timeline ledger.
 * Selection is derived from the currently filtered month groups, so a filter
 * change that removes the selected month falls back to the newest remaining one.
 */
export function useTimelineMonthNavigation(monthGroups: TimelineMonthGroup[]) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [selectedMonth, setSelectedMonth] = useState<string | null>(null);

  const activeMonth =
    selectedMonth && monthGroups.some((group) => group.key === selectedMonth)
      ? selectedMonth
      : (monthGroups[0]?.key ?? null);

  // Drop stale selections when a filter replaces the visible months, so clearing
  // the filter later falls back to the newest month instead of resurrecting it.
  useEffect(() => {
    if (selectedMonth && !monthGroups.some((group) => group.key === selectedMonth)) {
      setSelectedMonth(null);
    }
  }, [monthGroups, selectedMonth]);

  const selectMonth = (monthKey: string) => {
    const target = monthGroups.find((group) => group.key === monthKey);
    if (!target) return;
    setSelectedMonth(monthKey);
    const anchor = scrollRef.current?.querySelector<HTMLElement>(
      `[data-timeline-day="${target.firstDayKey}"]`,
    );
    if (!anchor) return;
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    anchor.scrollIntoView({
      behavior: reducedMotion ? 'auto' : 'smooth',
      block: 'start',
    });
  };

  return { scrollRef, activeMonth, selectMonth };
}
