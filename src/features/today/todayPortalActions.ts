import type { ComponentType } from 'react';
import { Clock, FileText, Plus, StickyNote } from 'lucide-react';
import type { MainNavView } from '../../hooks/usePrefs';

export interface TodayPortalAction {
  key: string;
  title: string;
  desc: string;
  meta: string;
  icon: ComponentType<{ className?: string }>;
  tone: string;
  iconBg: string;
  hoverBorder: string;
  onClick: () => void;
}

interface TodayPortalActionInput {
  memoCount: number;
  noteCount: number;
  timelineLength: number;
  onCreateDraftNote: () => void;
  onOpenSpace: (space: MainNavView) => void;
}

export function buildTodayPortalActions({
  memoCount,
  noteCount,
  timelineLength,
  onCreateDraftNote,
  onOpenSpace,
}: TodayPortalActionInput): TodayPortalAction[] {
  return [
    {
      key: 'new-note',
      title: '新建笔记',
      desc: '随时起草，按 ⌘S 保存提交至时间线',
      meta: '开始',
      icon: Plus,
      tone: 'text-[var(--color-accent)]',
      iconBg: 'bg-[color-mix(in_srgb,var(--color-accent)_10%,transparent)]',
      hoverBorder: 'hover:border-[color-mix(in_srgb,var(--color-accent)_40%,transparent)]',
      onClick: onCreateDraftNote,
    },
    {
      key: 'memo',
      title: '小记灵感墙',
      desc: '快进快出，标签过滤；写长了升级为笔记',
      meta: `${memoCount} 项`,
      icon: StickyNote,
      tone: 'text-[var(--color-highlight)]',
      iconBg: 'bg-[color-mix(in_srgb,var(--color-highlight)_12%,transparent)]',
      hoverBorder: 'hover:border-[color-mix(in_srgb,var(--color-highlight)_40%,transparent)]',
      onClick: () => onOpenSpace('memo'),
    },
    {
      key: 'notes',
      title: '笔记与文件夹',
      desc: '文件夹归档，编辑器里认真写',
      meta: `${noteCount} 项`,
      icon: FileText,
      tone: 'text-[var(--color-accent)]',
      iconBg: 'bg-[color-mix(in_srgb,var(--color-accent)_10%,transparent)]',
      hoverBorder: 'hover:border-[color-mix(in_srgb,var(--color-accent)_40%,transparent)]',
      onClick: () => onOpenSpace('notes'),
    },
    {
      key: 'timeline',
      title: '时间线',
      desc: '提交快照与整理动作合流',
      meta: `${timelineLength} 项`,
      icon: Clock,
      tone: 'text-[var(--color-info)]',
      iconBg: 'bg-[color-mix(in_srgb,var(--color-info)_10%,transparent)]',
      hoverBorder: 'hover:border-[color-mix(in_srgb,var(--color-info)_40%,transparent)]',
      onClick: () => onOpenSpace('timeline'),
    },
  ];
}
