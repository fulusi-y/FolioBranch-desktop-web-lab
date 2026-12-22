import type { AppIconName } from '../../../registries/iconPacks';

export interface WorkbenchCustomizerProps {
  id?: string;
  className?: string;
}

export const WORKBENCH_PREVIEW_ICONS: AppIconName[] = ['notes', 'today', 'memo', 'labels', 'timeline'];

export const WORKBENCH_RAIL_DEMO_ITEMS: { icon: AppIconName; label: string; active?: boolean }[] = [
  { icon: 'notes', label: '笔记', active: true },
  { icon: 'today', label: '今日' },
  { icon: 'memo', label: '小记' },
  { icon: 'labels', label: '标签' },
  { icon: 'timeline', label: '时间线' },
];
