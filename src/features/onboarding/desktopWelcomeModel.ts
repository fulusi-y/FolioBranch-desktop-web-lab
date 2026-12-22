import { Keyboard, Layers, Sparkles } from 'lucide-react';
import type { AppIconName } from '../../registries/iconPacks';

export interface DesktopWelcomePageProps {
  isNewUser: boolean;
  onComplete: () => void;
  onOpenExtensionsSettings: () => void;
}

export interface DesktopInfo {
  version?: string;
  platform?: string;
  portable?: boolean;
  dataDir?: string;
  workspacesDir?: string;
  engine?: {
    kind?: string;
    ingressUrl?: string;
  };
}

export const DESKTOP_WELCOME_STEPS = [
  { id: 'data', label: '本地数据' },
  { id: 'shell', label: '工作台形态' },
  { id: 'look', label: '主题外观' },
  { id: 'icons', label: '图标体系' },
  { id: 'start', label: '开始使用' },
] as const;

export const DESKTOP_PREVIEW_ICONS: AppIconName[] = ['notes', 'today', 'memo', 'labels', 'timeline'];

export const DESKTOP_QUICK_START = [
  {
    icon: Keyboard,
    title: '随手记下',
    body: 'Ctrl/Cmd + Shift + Space 唤起速记，灵感先落地。',
  },
  {
    icon: Layers,
    title: '写长后升级',
    body: '小记一键升级为笔记，归入目录并保留提交历史。',
  },
  {
    icon: Sparkles,
    title: '提交并回看',
    body: '⌘S / Ctrl+S 提交快照，在时间线查看行级 Diff。',
  },
];
