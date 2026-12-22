import { dispatchOpenSettings, dispatchOpenSpace } from '../../../hooks/usePrefs';
import type { ExtensionType } from '../../contracts/common';
import type { ExtensionManifest } from '../../contracts/manifest';
import {
  PERMISSION_DESCRIPTIONS,
  type ExtensionPermission,
} from '../../contracts/permissions';
import type { ExtensionAuditAction } from '../../host/audit';
import type { ExtensionRecord } from '../../host/types';

export const TYPE_ORDER: ExtensionType[] = ['appearance', 'content', 'view', 'ai'];

export type Filter = 'all' | ExtensionType;

export type Panel = 'installed' | 'catalog' | 'guide';

export interface PendingInstall {
  text: string;
  fileName: string;
  manifest: ExtensionManifest;
  source: 'local' | 'marketplace';
}

export const AUDIT_LABELS: Record<ExtensionAuditAction, string> = {
  install: '安装',
  update: '更新',
  enable: '启用',
  disable: '停用',
  grant: '授权',
  revoke: '撤销权限',
  uninstall: '卸载',
  rollback: '回滚',
  migrate: '迁移',
  'ai-propose': 'AI 提案',
  'ai-apply': 'AI 应用',
  'ai-reject': 'AI 拒绝',
  'ai-undo': 'AI 撤销',
};

export function permissionLabel(permission: ExtensionPermission): string {
  return PERMISSION_DESCRIPTIONS[permission] ?? permission;
}

export function isBuiltinDimensionPack(record: ExtensionRecord): boolean {
  if (
    record.source !== 'builtin' ||
    record.manifest.type !== 'appearance' ||
    !record.manifest.id.startsWith('com.foliobranch.appearance.')
  ) {
    return false;
  }
  const values = (record.manifest as { values?: Record<string, string> }).values;
  return Object.keys(values ?? {}).length === 1;
}

export const USAGE: Record<ExtensionType, { hint: string; action: string }> = {
  appearance: {
    hint: '设置 → 外观，调整视觉主题与界面微调',
    action: '去外观',
  },
  content: {
    hint: '编辑器输入 /，选择模板或 directive',
    action: '去笔记使用',
  },
  view: {
    hint: '笔记页顶部选择扩展视图',
    action: '去笔记使用',
  },
  ai: {
    hint: '打开已保存笔记，点右上角 AI 写作动作',
    action: '去笔记使用',
  },
};

export function openUsage(type: ExtensionType): void {
  if (type === 'appearance') {
    dispatchOpenSettings('appearance');
    return;
  }
  dispatchOpenSpace('notes');
}

export function sortExtensionRecords(records: ExtensionRecord[]): ExtensionRecord[] {
  return [...records].sort((left, right) => {
    const rank = (source: string) => (source === 'builtin' ? 1 : 0);
    return (
      rank(left.source) - rank(right.source) ||
      (left.manifest.preview.label ?? left.manifest.name).localeCompare(
        right.manifest.preview.label ?? right.manifest.name,
        'zh-CN',
      )
    );
  });
}

export function computeTypeCounts(
  mainRecords: ExtensionRecord[],
  dimensionPackCount: number,
): Record<ExtensionType, number> {
  const next: Record<ExtensionType, number> = {
    appearance: 0,
    content: 0,
    view: 0,
    ai: 0,
  };
  for (const record of mainRecords) next[record.manifest.type] += 1;
  if (dimensionPackCount > 0) next.appearance += 1;
  return next;
}
