import type { ReactNode } from 'react';
import type { MainNavView } from '../../../hooks/usePrefs';
import type { AppIconName } from '../../../registries/iconPacks';

export interface ActivityRailProps {
  activeTab: string;
  sidebarCollapsed: boolean;
  openDocCount: number;
  memoCount: number;
  labelCount: number;
  trashCount: number;
  onEnterNotesWorkspace: () => void;
  onSelectSpace: (view: MainNavView) => void;
  onOpenQuickCapture: () => void;
  onOpenCommandPalette: () => void;
  onOpenSettings?: () => void;
  onOpenAccountSettings: () => void;
  workspaceSwitcher: ReactNode;
}

export interface RailItemDef {
  id: MainNavView;
  label: string;
  tooltip: string;
  icon: AppIconName;
  activeColor?: string;
  count?: number;
}

export function buildRailSpaceItems({
  memoCount,
  labelCount,
}: {
  memoCount: number;
  labelCount: number;
}): RailItemDef[] {
  return [
    {
      id: 'today',
      label: '今日',
      tooltip: '今日脉搏与快速捕捉',
      icon: 'today',
      activeColor: 'text-[var(--color-info)]',
    },
    {
      id: 'memo',
      label: '小记',
      tooltip: memoCount > 0 ? `小记灵感墙 (${memoCount})` : '小记灵感墙',
      icon: 'memo',
      activeColor: 'text-[var(--color-highlight)]',
      count: memoCount,
    },
    {
      id: 'labels',
      label: '标签',
      tooltip: labelCount > 0 ? `标签管理 (${labelCount})` : '标签管理与清理',
      icon: 'labels',
      activeColor: 'text-[var(--color-info)]',
      count: labelCount,
    },
    {
      id: 'timeline',
      label: '时间线',
      tooltip: '全局时间线与版本对比',
      icon: 'timeline',
      activeColor: 'text-[var(--color-accent)]',
    },
  ];
}
