import React from 'react';
import { Info } from 'lucide-react';
import { PageHeader } from '../../../components/ui/PageHeader';
import { useRuntimeMode } from '../../../lib/runtimeEngine';
import type { WorkspaceDTO } from '../../../lib/gitkeep';
import { DataBackupPanel } from './DataBackupPanel';
import { WorkspaceSettingsPanel } from './WorkspaceSettingsPanel';

interface GeneralSettingsSectionProps {
  activeWorkspace: WorkspaceDTO | null;
  workspaces: WorkspaceDTO[];
  onSwitchWorkspace: (workspaceId: string) => Promise<void>;
  onCreateWorkspace: (name: string, slug?: string) => Promise<boolean>;
  onResetDemo: () => Promise<boolean>;
  openCreatorRequest?: number;
  onCreatorRequestHandled?: () => void;
}

export const GeneralSettingsSection: React.FC<GeneralSettingsSectionProps> = ({
  activeWorkspace,
  workspaces,
  onSwitchWorkspace,
  onCreateWorkspace,
  onResetDemo,
  openCreatorRequest = 0,
  onCreatorRequestHandled,
}) => {
  const { isSandbox } = useRuntimeMode();

  return (
    <section className="space-y-8">
      <PageHeader
        title="通用与数据"
        description={
          isSandbox
            ? '管理演示工作区切换、只读示例与界面偏好重置。'
            : '管理工作区、整库 SQLite 备份、Markdown 导出与界面偏好。'
        }
      />

      {isSandbox ? (
        <div
          role="note"
          className="flex items-start gap-3 rounded-xl border border-[color-mix(in_srgb,var(--color-border)_65%,transparent)] bg-[var(--color-surface-subtle)] px-4 py-3 text-xs leading-relaxed text-[var(--color-text-secondary)]"
        >
          <Info className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-info)]" />
          <p>
            <span className="font-medium text-[var(--color-text)]">Web 演示模式：</span>
            数据仅保存在当前浏览器 localStorage；创建自定义工作区与文件导出需使用桌面版，其余笔记、分支与主题偏好均可完整试用。
          </p>
        </div>
      ) : null}

      <WorkspaceSettingsPanel
        activeWorkspace={activeWorkspace}
        workspaces={workspaces}
        onSwitchWorkspace={onSwitchWorkspace}
        onCreateWorkspace={onCreateWorkspace}
        openCreatorRequest={openCreatorRequest}
        onCreatorRequestHandled={onCreatorRequestHandled}
      />

      <DataBackupPanel
        activeWorkspaceId={activeWorkspace?.id ?? null}
        activeWorkspaceName={activeWorkspace?.name ?? null}
        sampleReadOnly={activeWorkspace?.kind === 'sample'}
        onResetDemo={onResetDemo}
      />
    </section>
  );
};
