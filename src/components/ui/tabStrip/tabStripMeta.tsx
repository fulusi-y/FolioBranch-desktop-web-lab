import React from 'react';
import type { ClosableSpaceView } from '../../../hooks/usePrefs';
import { AppIcon, type AppIconName } from '../../../registries/iconPacks';

const packIcon =
  (name: AppIconName): React.FC<{ className?: string }> =>
  ({ className }) => <AppIcon name={name} className={className} />;

export const SPACE_TAB_META: Record<
  ClosableSpaceView,
  {
    label: string;
    icon: React.ComponentType<{ className?: string }>;
    iconClass: string;
  }
> = {
  memo: {
    label: '小记',
    icon: packIcon('memo'),
    iconClass: 'text-[var(--color-highlight)]',
  },
  notes: {
    label: '笔记',
    icon: packIcon('notes'),
    iconClass: 'text-[var(--color-accent)]',
  },
  labels: {
    label: '标签',
    icon: packIcon('labels'),
    iconClass: 'text-[var(--color-info)]',
  },
  timeline: {
    label: '时间线',
    icon: packIcon('timeline'),
    iconClass: 'text-[var(--color-info)]',
  },
  trash: {
    label: '回收站',
    icon: packIcon('trash'),
    iconClass: 'text-[var(--color-danger)]',
  },
  settings: {
    label: '设置',
    icon: packIcon('settings'),
    iconClass: 'text-[var(--color-text-muted)]',
  },
};
