import {
  ArrowUpRight,
  FolderInput,
  FolderPlus,
  History,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import {
  type TimelineActionCategory,
  type TimelineEntryDTO,
} from '../../../lib/gitkeep';

export interface TimelinePageProps {
  entries: TimelineEntryDTO[];
  onOpenNote: (noteId: string, openTimeline?: boolean) => void;
  onOpenMemoById: (noteId: string) => void;
}

export type ActionFilter = 'all' | TimelineActionCategory;
export type ScopeFilter = 'all' | 'note' | 'memo' | 'event';
export type TimeRangeFilter = 'all' | 'today' | '7d' | '30d';

export type { TimelineDayGroup, TimelineMonthGroup } from './timelineGrouping';
export { groupTimelineByDay, groupTimelineByMonth } from './timelineGrouping';

export function eventIcon(kind?: string) {
  switch (kind) {
    case 'folder_created':
    case 'folder_renamed':
      return FolderPlus;
    case 'folder_moved':
    case 'note_moved':
      return FolderInput;
    case 'note_deleted':
    case 'folder_deleted':
    case 'label_deleted':
    case 'labels_cleaned':
      return Trash2;
    case 'note_restored':
    case 'folder_restored':
      return RotateCcw;
    case 'note_promoted':
    case 'note_demoted':
      return ArrowUpRight;
    default:
      return History;
  }
}

export function resolveActionCategory(entry: TimelineEntryDTO): TimelineActionCategory {
  if (entry.actionCategory) return entry.actionCategory;
  if (entry.entryType === 'event') {
    const k = entry.kind ?? '';
    if (k === 'folder_created') return 'create';
    if (k.includes('deleted') || k.includes('restored') || k === 'labels_cleaned') return 'delete';
    return 'organize';
  }
  if (entry.isInitial) return 'create';
  const msg = (entry.message || '').trim();
  if (msg.startsWith('[新增]')) return 'create';
  if (msg.startsWith('[整理]')) return 'organize';
  if (msg.startsWith('恢复到')) return 'delete';
  return 'edit';
}

export function resolveActionLabel(entry: TimelineEntryDTO): string {
  if (entry.actionLabel) return entry.actionLabel;
  const cat = resolveActionCategory(entry);
  if (cat === 'create') return '新增';
  if (cat === 'organize') return '整理';
  if (cat === 'delete') return entry.kind?.includes('restored') ? '恢复' : '删除';
  return '修改';
}

export function actionToneClass(category: TimelineActionCategory, label: string): string {
  if (label === '恢复') return 'text-[var(--color-info)]';
  if (label === '完善') return 'text-[var(--color-info)]';
  if (label === '重构') return 'text-[var(--color-info)]';
  if (label === '修正') return 'text-[var(--color-danger-strong)]';
  switch (category) {
    case 'create':
      return 'text-[var(--color-accent-strong)]';
    case 'edit':
      return 'text-[var(--color-info)]';
    case 'organize':
      return 'text-[var(--color-highlight-strong)]';
    case 'delete':
      return 'text-[var(--color-danger-strong)]';
  }
}

export function withinTimeRange(iso: string, range: TimeRangeFilter): boolean {
  if (range === 'all') return true;
  const d = new Date(iso);
  const now = new Date();
  if (range === 'today') {
    return (
      d.getFullYear() === now.getFullYear() &&
      d.getMonth() === now.getMonth() &&
      d.getDate() === now.getDate()
    );
  }
  const days = range === '7d' ? 7 : 30;
  return now.getTime() - d.getTime() <= days * 24 * 60 * 60 * 1000;
}

interface TimelineBaseFilterInput {
  query: string;
  scopeFilter: ScopeFilter;
  timeRange: TimeRangeFilter;
}

export function filterTimelineBaseEntries(
  entries: TimelineEntryDTO[],
  { query, scopeFilter, timeRange }: TimelineBaseFilterInput,
): TimelineEntryDTO[] {
  const q = query.trim().toLowerCase();
  return entries.filter((item) => {
    if (!withinTimeRange(item.createdAt, timeRange)) return false;

    if (scopeFilter === 'event') {
      if (item.entryType !== 'event') return false;
    } else if (scopeFilter === 'note') {
      if (item.entryType !== 'commit' || item.noteType !== 'note') return false;
    } else if (scopeFilter === 'memo') {
      if (item.entryType !== 'commit' || item.noteType !== 'memo') return false;
    }

    if (q) {
      const haystack = [
        item.noteTitle,
        item.message,
        item.hash,
        item.folderPath,
        item.folderName,
        item.contentPreview,
        item.branchName,
        ...(item.noteLabels ?? []).map((l) => `#${l}`),
        resolveActionLabel(item),
      ]
        .filter(Boolean)
        .join(' ')
        .toLowerCase();
      if (!haystack.includes(q)) return false;
    }

    return true;
  });
}

export function countTimelineCategories(
  entries: TimelineEntryDTO[],
): Record<ActionFilter, number> {
  const counts: Record<ActionFilter, number> = {
    all: entries.length,
    create: 0,
    edit: 0,
    organize: 0,
    delete: 0,
  };
  for (const item of entries) {
    counts[resolveActionCategory(item)] += 1;
  }
  return counts;
}

export function filterTimelineByCategory(
  entries: TimelineEntryDTO[],
  actionFilter: ActionFilter,
): TimelineEntryDTO[] {
  if (actionFilter === 'all') return entries;
  return entries.filter((item) => resolveActionCategory(item) === actionFilter);
}

export function summarizeTimelineEntries(entries: TimelineEntryDTO[]) {
  let added = 0;
  let removed = 0;
  for (const item of entries) {
    if (item.entryType === 'commit') {
      added += item.addedLines ?? 0;
      removed += item.removedLines ?? 0;
    }
  }
  return { count: entries.length, added, removed };
}
