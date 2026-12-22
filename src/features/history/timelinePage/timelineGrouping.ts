import {
  dayGroupKey,
  dayGroupLabel,
  type TimelineEntryDTO,
} from '../../../lib/gitkeep';

export interface TimelineDayGroup {
  label: string;
  items: TimelineEntryDTO[];
  added: number;
  removed: number;
}

export interface TimelineMonthGroup {
  key: string;
  year: string;
  monthNumber: number;
  count: number;
  added: number;
  removed: number;
  firstDayKey: string;
}

export function groupTimelineByDay(
  entries: TimelineEntryDTO[],
): Array<[string, TimelineDayGroup]> {
  const map = new Map<string, TimelineDayGroup>();
  for (const item of entries) {
    const key = dayGroupKey(item.createdAt);
    const grp = map.get(key) ?? {
      label: dayGroupLabel(item.createdAt),
      items: [],
      added: 0,
      removed: 0,
    };
    grp.items.push(item);
    if (item.entryType === 'commit') {
      grp.added += item.addedLines ?? 0;
      grp.removed += item.removedLines ?? 0;
    }
    map.set(key, grp);
  }
  return Array.from(map.entries());
}

/**
 * Derive a read-only month ledger from the already filtered day groups.
 * Uses the YYYY-MM-DD day key so it never depends on locale or timezone parsing.
 */
export function groupTimelineByMonth(
  grouped: Array<[string, TimelineDayGroup]>,
): TimelineMonthGroup[] {
  const map = new Map<string, TimelineMonthGroup>();
  for (const [dayKey, group] of grouped) {
    const key = dayKey.slice(0, 7);
    const year = dayKey.slice(0, 4);
    const monthNumber = Number(dayKey.slice(5, 7));
    const existing = map.get(key);
    if (existing) {
      existing.count += group.items.length;
      existing.added += group.added;
      existing.removed += group.removed;
    } else {
      map.set(key, {
        key,
        year,
        monthNumber,
        count: group.items.length,
        added: group.added,
        removed: group.removed,
        firstDayKey: dayKey,
      });
    }
  }
  return Array.from(map.values());
}
