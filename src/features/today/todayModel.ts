import type { MainNavView } from '../../hooks/usePrefs';
import {
  dayGroupKey,
  dayGroupLabel,
  isToday,
  type LabelDTO,
  type NoteDetailDTO,
  type NoteListItemDTO,
  type TimelineEntryDTO,
} from '../../lib/gitkeep';

export interface TodayPageProps {
  isLaunchpad: boolean;
  notes: NoteListItemDTO[];
  labels: LabelDTO[];
  timeline: TimelineEntryDTO[];
  memoCount: number;
  noteCount: number;
  onOpenMemo: (note: NoteListItemDTO) => void;
  onOpenNote: (noteId: string, openTimeline?: boolean) => void;
  onCreateDraftNote: () => void;
  onPromotedNote: (note: NoteDetailDTO) => void;
  onOpenSpace: (space: MainNavView) => void;
  onOpenLabel?: (label: LabelDTO) => void;
  readOnly?: boolean;
}

export interface TodayActivityGroup {
  key: string;
  label: string;
  items: TimelineEntryDTO[];
  added: number;
  removed: number;
}

export type TodayActivityLens = 'all' | 'note' | 'memo' | 'event';
export type TodayActivityKind = Exclude<TodayActivityLens, 'all'>;

export interface TodayActivityLensCounts {
  all: number;
  note: number;
  memo: number;
  event: number;
}

export const TODAY_ACTIVITY_LENS_ORDER: TodayActivityLens[] = ['all', 'note', 'memo', 'event'];

export const TODAY_ACTIVITY_LENS_LABEL: Record<TodayActivityLens, string> = {
  all: '全部',
  note: '笔记',
  memo: '小记',
  event: '结构',
};

export const TODAY_ACTIVITY_LENS_HINT: Record<TodayActivityLens, string> = {
  all: '显示全部今日提交与结构动态',
  note: '仅显示笔记的版本提交',
  memo: '仅显示小记的版本提交',
  event: '仅显示文件夹、标签与移动等结构动态',
};

export function todayActivityKind(entry: TimelineEntryDTO): TodayActivityKind {
  if (entry.entryType === 'event') return 'event';
  return entry.noteType === 'memo' ? 'memo' : 'note';
}

export function countTodayActivityLenses(
  groups: TodayActivityGroup[],
): TodayActivityLensCounts {
  const counts: TodayActivityLensCounts = { all: 0, note: 0, memo: 0, event: 0 };
  for (const group of groups) {
    for (const item of group.items) {
      counts.all += 1;
      counts[todayActivityKind(item)] += 1;
    }
  }
  return counts;
}

export function filterTodayActivityGroups(
  groups: TodayActivityGroup[],
  lens: TodayActivityLens,
): TodayActivityGroup[] {
  if (lens === 'all') return groups;
  const filtered: TodayActivityGroup[] = [];
  for (const group of groups) {
    const items = group.items.filter((item) => todayActivityKind(item) === lens);
    if (items.length === 0) continue;
    let added = 0;
    let removed = 0;
    for (const item of items) {
      if (item.entryType === 'commit') {
        added += item.addedLines ?? 0;
        removed += item.removedLines ?? 0;
      }
    }
    filtered.push({ ...group, items, added, removed });
  }
  return filtered;
}

export function greetingOfHour(hour: number): string {
  if (hour < 6) return '夜深了。';
  if (hour < 11) return '早安。';
  if (hour < 14) return '午安。';
  if (hour < 18) return '下午好。';
  return '晚上好。';
}

export function todayDateHeader(now: Date): string {
  const weekdays = ['周日', '周一', '周二', '周三', '周四', '周五', '周六'];
  return `${now.getMonth() + 1}月${now.getDate()}日 · ${weekdays[now.getDay()]}`;
}

export function buildTodayActivityGroups(
  timeline: TimelineEntryDTO[],
): TodayActivityGroup[] {
  const todayEntries = timeline.filter((item) => isToday(item.createdAt));
  const source = todayEntries.length > 0 ? todayEntries : timeline.slice(0, 12);
  const map = new Map<string, TodayActivityGroup>();
  for (const entry of source) {
    const k = dayGroupKey(entry.createdAt);
    const grp = map.get(k) ?? {
      key: k,
      label: dayGroupLabel(entry.createdAt),
      items: [],
      added: 0,
      removed: 0,
    };
    grp.items.push(entry);
    if (entry.entryType === 'commit') {
      grp.added += entry.addedLines ?? 0;
      grp.removed += entry.removedLines ?? 0;
    }
    map.set(k, grp);
  }
  return Array.from(map.values());
}

export function selectRecentMemos(notes: NoteListItemDTO[]): NoteListItemDTO[] {
  return notes.filter((n) => n.type === 'memo').slice(0, 5);
}

export function selectRecentNotes(notes: NoteListItemDTO[]): NoteListItemDTO[] {
  return notes.filter((n) => n.type === 'note').slice(0, 5);
}
